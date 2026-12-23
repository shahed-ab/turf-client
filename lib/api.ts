import {
  mockBookings,
  mockPayments,
  mockReviews,
  mockTurfs,
  mockUsers,
} from "./mock-data";
import type {
  AdminStats,
  Booking,
  BookingStatus,
  CreateBookingInput,
  CreateReviewInput,
  CreateTurfInput,
  LoginInput,
  OwnerStats,
  PaginatedResult,
  Payment,
  PlayerStats,
  RegisterInput,
  Review,
  TimeSlot,
  Turf,
  TurfQuery,
  UpdateTurfInput,
  User,
} from "./types";

let users: User[] = [...mockUsers];
let turfs: Turf[] = [...mockTurfs];
let bookings: Booking[] = [...mockBookings];
let payments: Payment[] = [...mockPayments];
let reviews: Review[] = [...mockReviews];
let currentUser: User | null = mockUsers[0];

const wait = (ms = 80): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function requestJson<T>(
  url: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(url, {
    credentials: "include",
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  const data = (await res.json().catch(() => ({}))) as T & {
    message?: string;
  };
  if (!res.ok) {
    throw new Error(data.message || "Request failed.");
  }
  return data;
}

export function formatHour(hour: number): string {
  const normalized = hour % 24;
  const suffix = normalized >= 12 ? "PM" : "AM";
  const display = normalized % 12 === 0 ? 12 : normalized % 12;
  return `${display}:00 ${suffix}`;
}

export function formatSlotLabel(startHour: number): string {
  return `${formatHour(startHour)} – ${formatHour(startHour + 1)}`;
}

// Auth
export async function login(input: LoginInput): Promise<User> {
  const data = await requestJson<{ user: User }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  currentUser = data.user;
  return data.user;
}

export async function register(input: RegisterInput): Promise<User> {
  const data = await requestJson<{ user: User }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  currentUser = data.user;
  return data.user;
}

export async function logout(): Promise<void> {
  await requestJson<{ message: string }>("/api/auth/logout", {
    method: "POST",
  });
  currentUser = null;
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const data = await requestJson<{ user: User }>("/api/auth/me");
    currentUser = data.user;
    return data.user;
  } catch {
    currentUser = null;
    return null;
  }
}

// Turfs
export async function getTurfs(
  query: TurfQuery = {}
): Promise<PaginatedResult<Turf>> {
  await wait();
  const search = query.search?.trim().toLowerCase() ?? "";
  const area = query.area?.trim().toLowerCase() ?? "";
  const sport = query.sport ?? "ALL";
  const page = Math.max(1, query.page ?? 1);
  const pageSize = Math.max(1, query.pageSize ?? 6);

  let filtered = turfs.filter((turf) => turf.isActive);

  if (search) {
    filtered = filtered.filter(
      (turf) =>
        turf.name.toLowerCase().includes(search) ||
        turf.area.toLowerCase().includes(search) ||
        turf.address.toLowerCase().includes(search)
    );
  }
  if (sport !== "ALL") {
    filtered = filtered.filter((turf) => turf.sport === sport);
  }
  if (area) {
    filtered = filtered.filter((turf) =>
      turf.area.toLowerCase().includes(area)
    );
  }
  if (query.minPrice !== undefined) {
    filtered = filtered.filter((turf) => turf.pricePerHour >= query.minPrice!);
  }
  if (query.maxPrice !== undefined) {
    filtered = filtered.filter((turf) => turf.pricePerHour <= query.maxPrice!);
  }

  switch (query.sort) {
    case "price_asc":
      filtered = [...filtered].sort((a, b) => a.pricePerHour - b.pricePerHour);
      break;
    case "price_desc":
      filtered = [...filtered].sort((a, b) => b.pricePerHour - a.pricePerHour);
      break;
    case "rating_desc":
      filtered = [...filtered].sort((a, b) => b.rating - a.rating);
      break;
    default:
      filtered = [...filtered].sort(
        (a, b) => Number(b.isFeatured) - Number(a.isFeatured) || b.rating - a.rating
      );
      break;
  }

  const total = filtered.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    items: filtered.slice(start, start + pageSize),
    total,
    page: safePage,
    pageSize,
    totalPages,
  };
}

export async function getFeaturedTurfs(): Promise<Turf[]> {
  await wait();
  return turfs.filter((turf) => turf.isActive && turf.isFeatured).slice(0, 4);
}

export async function getTurfById(id: string): Promise<Turf | null> {
  await wait();
  return turfs.find((turf) => turf.id === id && turf.isActive) ?? null;
}

export async function getTurfSlots(
  turfId: string,
  date: string
): Promise<TimeSlot[]> {
  await wait();
  const turf = turfs.find((item) => item.id === turfId && item.isActive);
  if (!turf) {
    return [];
  }

  const now = new Date();
  const bdNow = new Date(
    now.toLocaleString("en-US", { timeZone: "Asia/Dhaka" })
  );
  const todayStr = bdNow.toISOString().slice(0, 10);
  const currentHour = bdNow.getHours();

  const takenHours = new Set(
    bookings
      .filter(
        (booking) =>
          booking.turfId === turfId &&
          booking.date === date &&
          booking.status !== "CANCELLED"
      )
      .map((booking) => booking.startHour)
  );

  const slots: TimeSlot[] = [];
  for (let hour = turf.openHour; hour < turf.closeHour; hour += 1) {
    const isPast =
      date < todayStr || (date === todayStr && hour <= currentHour);
    const isBooked = takenHours.has(hour);

    slots.push({
      hour,
      label: formatSlotLabel(hour),
      availability: isPast ? "PAST" : isBooked ? "BOOKED" : "AVAILABLE",
      price: turf.pricePerHour,
    });
  }

  return slots;
}

export async function getOwnerTurfs(ownerId?: string): Promise<Turf[]> {
  await wait();
  const targetOwnerId = ownerId ?? currentUser?.id ?? "user-owner-1";
  return turfs.filter(
    (turf) => turf.ownerId === targetOwnerId && turf.isActive
  );
}

export async function createTurf(input: CreateTurfInput): Promise<Turf> {
  await wait();
  const owner = currentUser?.role === "OWNER" ? currentUser : mockUsers[3];
  const newTurf: Turf = {
    id: `turf-${Date.now()}`,
    ownerId: owner.id,
    ownerName: owner.name,
    name: input.name.trim(),
    sport: input.sport,
    area: input.area.trim(),
    address: input.address.trim(),
    city: input.city?.trim() || "Dhaka",
    pricePerHour: input.pricePerHour,
    rating: 0,
    reviewCount: 0,
    description: input.description.trim(),
    amenities: input.amenities,
    imageUrl: input.imageUrl.trim(),
    openHour: input.openHour,
    closeHour: input.closeHour,
    isActive: true,
    isFeatured: false,
    createdAt: new Date().toISOString(),
  };
  turfs = [newTurf, ...turfs];
  return newTurf;
}

export async function updateTurf(
  id: string,
  input: UpdateTurfInput
): Promise<Turf> {
  await wait();
  const index = turfs.findIndex((turf) => turf.id === id);
  if (index === -1) {
    throw new Error("Turf not found.");
  }
  const updated: Turf = { ...turfs[index], ...input };
  turfs = turfs.map((turf, idx) => (idx === index ? updated : turf));
  return updated;
}

export async function deleteTurf(id: string): Promise<void> {
  await wait();
  turfs = turfs.map((turf) =>
    turf.id === id ? { ...turf, isActive: false } : turf
  );
}

// Bookings
export async function getBookings(filter?: {
  playerId?: string;
  ownerId?: string;
  status?: BookingStatus | "ALL";
}): Promise<Booking[]> {
  await wait();
  let result = [...bookings];

  if (filter?.playerId) {
    result = result.filter((item) => item.playerId === filter.playerId);
  }
  if (filter?.ownerId) {
    const ownedTurfIds = new Set(
      turfs
        .filter((turf) => turf.ownerId === filter.ownerId)
        .map((turf) => turf.id)
    );
    result = result.filter((item) => ownedTurfIds.has(item.turfId));
  }
  if (filter?.status && filter.status !== "ALL") {
    result = result.filter((item) => item.status === filter.status);
  }

  return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createBooking(
  input: CreateBookingInput
): Promise<Booking> {
  await wait();
  const turf = turfs.find((item) => item.id === input.turfId && item.isActive);
  if (!turf) {
    throw new Error("Turf not found.");
  }

  const conflict = bookings.some(
    (item) =>
      item.turfId === input.turfId &&
      item.date === input.date &&
      item.startHour === input.startHour &&
      item.status !== "CANCELLED"
  );
  if (conflict) {
    throw new Error("This slot is already booked.");
  }

  const player = currentUser ?? mockUsers[0];
  const newBooking: Booking = {
    id: `booking-${Date.now()}`,
    turfId: turf.id,
    turfName: turf.name,
    turfArea: turf.area,
    turfImageUrl: turf.imageUrl,
    playerId: player.id,
    playerName: player.name,
    playerEmail: player.email,
    date: input.date,
    startHour: input.startHour,
    endHour: input.startHour + 1,
    slotLabel: formatSlotLabel(input.startHour),
    totalAmount: turf.pricePerHour,
    status: "PENDING",
    paymentStatus: "PENDING",
    expiresAt: new Date(Date.now() + 10 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  };

  bookings = [newBooking, ...bookings];
  return newBooking;
}

export async function payBooking(id: string): Promise<Booking> {
  await wait();
  const booking = bookings.find((item) => item.id === id);
  if (!booking) {
    throw new Error("Booking not found.");
  }
  const updated: Booking = {
    ...booking,
    status: "PAID",
    paymentStatus: "PAID",
    expiresAt: null,
  };
  bookings = bookings.map((item) => (item.id === id ? updated : item));

  const newPayment: Payment = {
    id: `pay-${Date.now()}`,
    bookingId: updated.id,
    userId: updated.playerId,
    userName: updated.playerName,
    turfName: updated.turfName,
    transactionId: `TXN-TB-${Date.now()}`,
    amount: updated.totalAmount,
    method: "bKash",
    status: "PAID",
    paidAt: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  };
  payments = [newPayment, ...payments];

  return updated;
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus
): Promise<Booking> {
  await wait();
  const booking = bookings.find((item) => item.id === id);
  if (!booking) {
    throw new Error("Booking not found.");
  }

  const paymentStatus =
    status === "CANCELLED" && booking.paymentStatus === "PAID"
      ? "REFUND_DUE"
      : booking.paymentStatus;

  const updated: Booking = {
    ...booking,
    status,
    paymentStatus,
    expiresAt: status === "CANCELLED" ? null : booking.expiresAt,
  };

  bookings = bookings.map((item) => (item.id === id ? updated : item));

  if (paymentStatus === "REFUND_DUE") {
    payments = payments.map((payment) =>
      payment.bookingId === id
        ? { ...payment, status: "REFUND_DUE" }
        : payment
    );
  }

  return updated;
}

export async function deleteBooking(id: string): Promise<void> {
  await wait();
  const booking = bookings.find((item) => item.id === id);
  if (!booking) {
    throw new Error("Booking not found.");
  }
  if (booking.status !== "CANCELLED" || booking.paymentStatus === "PAID") {
    throw new Error("Only unpaid cancelled bookings can be deleted.");
  }
  bookings = bookings.filter((item) => item.id !== id);
}

// Reviews
export async function getReviews(turfId: string): Promise<Review[]> {
  await wait();
  return reviews
    .filter((item) => item.turfId === turfId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function createReview(input: CreateReviewInput): Promise<Review> {
  await wait();
  const player = currentUser ?? mockUsers[0];
  const existing = reviews.find(
    (item) => item.turfId === input.turfId && item.userId === player.id
  );
  if (existing) {
    throw new Error("You have already reviewed this turf.");
  }

  const newReview: Review = {
    id: `rev-${Date.now()}`,
    turfId: input.turfId,
    userId: player.id,
    userName: player.name,
    rating: input.rating,
    comment: input.comment.trim(),
    createdAt: new Date().toISOString(),
  };
  reviews = [newReview, ...reviews];
  return newReview;
}

export async function updateReview(
  id: string,
  rating: number,
  comment: string
): Promise<Review> {
  await wait();
  const existing = reviews.find((item) => item.id === id);
  if (!existing) {
    throw new Error("Review not found.");
  }
  const updated: Review = { ...existing, rating, comment: comment.trim() };
  reviews = reviews.map((item) => (item.id === id ? updated : item));
  return updated;
}

export async function deleteReview(id: string): Promise<void> {
  await wait();
  reviews = reviews.filter((item) => item.id !== id);
}

// Stats
export async function getPlayerStats(playerId?: string): Promise<PlayerStats> {
  await wait();
  const targetId = playerId ?? currentUser?.id ?? "user-player-1";
  const mine = bookings.filter((item) => item.playerId === targetId);
  return {
    totalBookings: mine.length,
    upcomingBookings: mine.filter(
      (item) => item.status === "PAID" || item.status === "APPROVED"
    ).length,
    completedBookings: mine.filter((item) => item.status === "COMPLETED")
      .length,
    totalSpent: mine
      .filter((item) => item.paymentStatus === "PAID")
      .reduce((sum, item) => sum + item.totalAmount, 0),
  };
}

export async function getOwnerStats(ownerId?: string): Promise<OwnerStats> {
  await wait();
  const targetId = ownerId ?? currentUser?.id ?? "user-owner-1";
  const ownedTurfs = turfs.filter(
    (turf) => turf.ownerId === targetId && turf.isActive
  );
  const ownedIds = new Set(ownedTurfs.map((turf) => turf.id));
  const ownerBookings = bookings.filter((item) => ownedIds.has(item.turfId));

  return {
    totalTurfs: ownedTurfs.length,
    pendingRequests: ownerBookings.filter((item) => item.status === "PAID")
      .length,
    confirmedBookings: ownerBookings.filter(
      (item) => item.status === "APPROVED" || item.status === "COMPLETED"
    ).length,
    totalRevenue: ownerBookings
      .filter((item) => item.paymentStatus === "PAID")
      .reduce((sum, item) => sum + item.totalAmount, 0),
  };
}

export async function getAdminStats(): Promise<AdminStats> {
  await wait();
  return {
    totalUsers: users.length,
    totalTurfs: turfs.filter((turf) => turf.isActive).length,
    totalBookings: bookings.length,
    totalRevenue: payments
      .filter((payment) => payment.status === "PAID")
      .reduce((sum, payment) => sum + payment.amount, 0),
    refundDueAmount: payments
      .filter((payment) => payment.status === "REFUND_DUE")
      .reduce((sum, payment) => sum + payment.amount, 0),
  };
}

// Admin
export async function getAdminUsers(): Promise<User[]> {
  await wait();
  return [...users].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function toggleUserBlock(
  id: string,
  isBlocked: boolean
): Promise<User> {
  await wait();
  const existing = users.find((user) => user.id === id);
  if (!existing) {
    throw new Error("User not found.");
  }
  const updated: User = { ...existing, isBlocked };
  users = users.map((user) => (user.id === id ? updated : user));
  return updated;
}

export async function getAdminPayments(): Promise<Payment[]> {
  await wait();
  return [...payments].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
