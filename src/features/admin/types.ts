import type { ServiceType } from "../../types/season2";

export type BookingStatus = "PENDING" | "CONFIRMED" | "COMPLETED" | "CANCELLED";
export type BookingPackageType = "SMALL_70K" | "LARGE_100K" | "SELFBOOTH_120K";

export interface Booking {
  id: string;
  code: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  branchId: number;
  branchName: string;
  serviceType?: ServiceType;
  packageType: BookingPackageType;
  bookingDate: string;
  timeSlot: string;
  status: BookingStatus;
  totalAmount: number;
  notes?: string | null;
  createdAt: string;
}

export interface AdminUser {
  id: string;
  username: string;
  name: string;
  role: "SUPER_ADMIN" | "MANAGER" | string;
  avatar: string;
}

export interface AdminStats {
  totalFrames: number;
  totalBranches: number;
  totalSelfboothBranches?: number;
  totalPlusBranches?: number;
  totalRoomConcepts?: number;
  activeCampaigns?: number;
  totalBookings: number;
  todayBookings: number;
  completedBookings?: number;
  estimatedRevenue: number;
  popularCategory: string;
}
