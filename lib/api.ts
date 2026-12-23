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
  const base =
    typeof window === "undefined"
      ? (process.env.API_SERVER_URL ?? "http://localhost:5000").replace(
          /\/$/,
          ""
        )
      : "";
  const res = await fetch(`${base}${url}`, {
    credentials: "include",
    cache: "no-store",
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
  const params = new URLSearchParams();
  if (query.search?.trim()) params.set("search", query.search.trim());
  if (query.sport && query.sport !== "ALL") params.set("sport", query.sport);
  if (query.area?.trim()) params.set("area", query.area.trim());
  if (query.minPrice !== undefined)
    params.set("minPrice", String(query.minPrice));
  if (query.maxPrice !== undefined)
    params.set("maxPrice", String(query.maxPrice));
  if (query.sort) params.set("sort", query.sort);
  if (query.page) params.set("page", String(query.page));
  if (query.pageSize) params.set("pageSize", String(query.pageSize));

  const qs = params.toString();
  return requestJson<PaginatedResult<Turf>>(
    `/api/turfs${qs ? `?${qs}` : ""}`
  );
}

export async function getFeaturedTurfs(): Promise<Turf[]> {
  try {
    const data = await requestJson<PaginatedResult<Turf>>(
      "/api/turfs?featured=true&pageSize=4"
    );
    return data.items;
  } catch {
    return [];
  }
}

export async function getTurfById(id: string): Promise<Turf | null> {
  try {
    const data = await requestJson<{ turf: Turf }>(
      `/api/turfs/${encodeURIComponent(id)}`
    );
    return data.turf;
  } catch {
    return null;
  }
}

export async function getTurfSlots(
  turfId: string,
  date: string
): Promise<TimeSlot[]> {
  const data = await requestJson<{ items: TimeSlot[] }>(
    `/api/turfs/${encodeURIComponent(turfId)}/slots?date=${encodeURIComponent(date)}`
  );
  return data.items;
}

export async function getOwnerTurfs(_ownerId?: string): Promise<Turf[]> {
  void _ownerId;
  const data = await requestJson<{ items: Turf[] }>("/api/owner/turfs");
  return data.items;
}

export async function createTurf(input: CreateTurfInput): Promise<Turf> {
  const data = await requestJson<{ turf: Turf }>("/api/turfs", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.turf;
}

export async function updateTurf(
  id: string,
  input: UpdateTurfInput
): Promise<Turf> {
  const data = await requestJson<{ turf: Turf }>(
    `/api/turfs/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  );
  return data.turf;
}

export async function deleteTurf(id: string): Promise<void> {
  await requestJson<{ message: string }>(
    `/api/turfs/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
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
  const data = await requestJson<{ items: Review[] }>(
    `/api/reviews?turfId=${encodeURIComponent(turfId)}`
  );
  return data.items;
}

export async function createReview(input: CreateReviewInput): Promise<Review> {
  const data = await requestJson<{ review: Review }>("/api/reviews", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.review;
}

export async function updateReview(
  id: string,
  rating: number,
  comment: string
): Promise<Review> {
  const data = await requestJson<{ review: Review }>(
    `/api/reviews/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify({ rating, comment }),
    }
  );
  return data.review;
}

export async function deleteReview(id: string): Promise<void> {
  await requestJson<{ message: string }>(
    `/api/reviews/${encodeURIComponent(id)}`,
    {
      method: "DELETE",
    }
  );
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
