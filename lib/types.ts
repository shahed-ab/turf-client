export type Role = "PLAYER" | "OWNER" | "ADMIN";

export type SportType =
  | "FOOTBALL_7V7"
  | "FUTSAL"
  | "BOX_CRICKET"
  | "BADMINTON";

export type BookingStatus =
  | "PENDING"
  | "PAID"
  | "APPROVED"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentStatus =
  | "PENDING"
  | "PAID"
  | "FAILED"
  | "CANCELLED"
  | "REFUND_DUE";

export type SlotAvailability = "AVAILABLE" | "BOOKED" | "PAST";

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: Role;
  isBlocked: boolean;
  avatarUrl: string | null;
  createdAt: string;
}

export interface Turf {
  id: string;
  ownerId: string;
  ownerName: string;
  name: string;
  sport: SportType;
  area: string;
  address: string;
  city: string;
  pricePerHour: number;
  rating: number;
  reviewCount: number;
  description: string;
  amenities: string[];
  imageUrl: string;
  openHour: number;
  closeHour: number;
  isActive: boolean;
  isFeatured: boolean;
  createdAt: string;
}

export interface TimeSlot {
  hour: number;
  label: string;
  availability: SlotAvailability;
  price: number;
}

export interface Booking {
  id: string;
  turfId: string;
  turfName: string;
  turfArea: string;
  turfImageUrl: string;
  playerId: string;
  playerName: string;
  playerEmail: string;
  date: string;
  startHour: number;
  endHour: number;
  slotLabel: string;
  totalAmount: number;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  expiresAt: string | null;
  createdAt: string;
}

export interface Payment {
  id: string;
  bookingId: string;
  userId: string;
  userName: string;
  turfName: string;
  transactionId: string;
  amount: number;
  method: string;
  status: PaymentStatus;
  paidAt: string | null;
  createdAt: string;
}

export interface Review {
  id: string;
  turfId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export type TurfSort = "featured" | "price_asc" | "price_desc" | "rating_desc";

export interface TurfQuery {
  search?: string;
  sport?: SportType | "ALL";
  area?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: TurfSort;
  page?: number;
  pageSize?: number;
}

export interface CreateTurfInput {
  name: string;
  sport: SportType;
  area: string;
  address: string;
  city?: string;
  pricePerHour: number;
  description: string;
  amenities: string[];
  imageUrl: string;
  openHour: number;
  closeHour: number;
}

export type UpdateTurfInput = Partial<CreateTurfInput>;

export interface CreateBookingInput {
  turfId: string;
  date: string;
  startHour: number;
}

export interface CreateReviewInput {
  turfId: string;
  rating: number;
  comment: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegisterInput {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "PLAYER" | "OWNER";
}

export interface PlayerStats {
  totalBookings: number;
  upcomingBookings: number;
  completedBookings: number;
  totalSpent: number;
}

export interface OwnerStats {
  totalTurfs: number;
  pendingRequests: number;
  confirmedBookings: number;
  totalRevenue: number;
}

export interface AdminStats {
  totalUsers: number;
  totalTurfs: number;
  totalBookings: number;
  totalRevenue: number;
  refundDueAmount: number;
}
