import { Branch } from "../data/branches";
import { Frame } from "../features/photobooth/types";
import {
  AdminStats,
  AdminUser,
  Booking,
  BookingStatus,
} from "../features/admin/types";
import { Campaign, RoomConcept } from "../types/season2";

const RAW_BASE = (import.meta.env.VITE_API_URL || "").trim().replace(/\/+$/, "");
export const API_BASE_URL = RAW_BASE ? `${RAW_BASE}/api` : "/api";

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  count?: number;
  message?: string;
  shareId?: string;
  status?: number;
}

async function request<T>(
  endpoint: string,
  options?: RequestInit,
): Promise<ApiResponse<T>> {
  try {
    const res = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...options?.headers,
      },
      ...options,
    });

    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      return {
        success: false,
        status: res.status,
        message: body.message || `HTTP error ${res.status}`,
      };
    }

    return { ...body, status: res.status };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Network error";
    return { success: false, message };
  }
}

export type BranchPayload = Omit<Branch, "id" | "concepts"> & {
  conceptIds?: string[];
};

export type ConceptPayload = Omit<RoomConcept, "branches">;

export const api = {
  // --- AUTH ---
  auth: {
    login: async (username: string, password: string) =>
      request<AdminUser>("/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
      }),
    logout: async () =>
      request<{ message: string }>("/auth/logout", {
        method: "POST",
      }),
    me: async () => request<AdminUser>("/auth/me"),
  },

  // --- BRANCHES ---
  branches: {
    getAll: async (params?: {
      city?: string;
      area?: string;
      search?: string;
      serviceType?: string;
      tier?: string;
      concept?: string;
    }) => {
      const query = new URLSearchParams();
      if (params?.city && params.city !== "ALL") query.append("city", params.city);
      if (params?.area && params.area !== "ALL") query.append("area", params.area);
      if (params?.search) query.append("search", params.search);
      if (params?.serviceType && params.serviceType !== "ALL")
        query.append("serviceType", params.serviceType);
      if (params?.tier && params.tier !== "ALL") query.append("tier", params.tier);
      if (params?.concept && params.concept !== "ALL")
        query.append("concept", params.concept);
      const q = query.toString() ? `?${query.toString()}` : "";
      return request<Branch[]>(`/branches${q}`);
    },
    getById: async (id: number) => request<Branch>(`/branches/${id}`),
    create: async (branch: BranchPayload) =>
      request<Branch>("/branches", {
        method: "POST",
        body: JSON.stringify(branch),
      }),
    update: async (id: number, branch: Partial<BranchPayload>) =>
      request<Branch>(`/branches/${id}`, {
        method: "PUT",
        body: JSON.stringify(branch),
      }),
    delete: async (id: number) =>
      request<{ message: string }>(`/branches/${id}`, { method: "DELETE" }),
  },

  // --- ROOM CONCEPTS ---
  concepts: {
    getAll: async (params?: {
      serviceType?: string;
      season?: string;
      branchId?: number | string;
      search?: string;
    }) => {
      const query = new URLSearchParams();
      if (params?.serviceType && params.serviceType !== "ALL")
        query.append("serviceType", params.serviceType);
      if (params?.season && params.season !== "ALL")
        query.append("season", params.season);
      if (params?.branchId && params.branchId !== "ALL")
        query.append("branchId", String(params.branchId));
      if (params?.search) query.append("search", params.search);
      const q = query.toString() ? `?${query.toString()}` : "";
      return request<RoomConcept[]>(`/concepts${q}`);
    },
    create: async (concept: ConceptPayload) =>
      request<RoomConcept>("/concepts", {
        method: "POST",
        body: JSON.stringify(concept),
      }),
    update: async (id: string, concept: Partial<ConceptPayload>) =>
      request<RoomConcept>(`/concepts/${id}`, {
        method: "PUT",
        body: JSON.stringify(concept),
      }),
    delete: async (id: string) =>
      request<{ message: string }>(`/concepts/${id}`, { method: "DELETE" }),
  },

  // --- CAMPAIGNS ---
  campaigns: {
    getAll: async (params?: {
      type?: string;
      featured?: boolean;
      includeInactive?: boolean;
    }) => {
      const query = new URLSearchParams();
      if (params?.type && params.type !== "ALL") query.append("type", params.type);
      if (params?.featured) query.append("featured", "true");
      if (params?.includeInactive) query.append("includeInactive", "true");
      const q = query.toString() ? `?${query.toString()}` : "";
      return request<Campaign[]>(`/campaigns${q}`);
    },
    create: async (campaign: Campaign) =>
      request<Campaign>("/campaigns", {
        method: "POST",
        body: JSON.stringify(campaign),
      }),
    update: async (id: string, campaign: Partial<Campaign>) =>
      request<Campaign>(`/campaigns/${id}`, {
        method: "PUT",
        body: JSON.stringify(campaign),
      }),
    delete: async (id: string) =>
      request<{ message: string }>(`/campaigns/${id}`, { method: "DELETE" }),
  },

  // --- FRAMES ---
  frames: {
    getAll: async (params?: {
      category?: string;
      layout?: string;
      serviceType?: string;
      edition?: string;
      search?: string;
    }) => {
      const query = new URLSearchParams();
      if (params?.category && params.category !== "ALL")
        query.append("category", params.category);
      if (params?.layout && params.layout !== "ALL")
        query.append("layout", params.layout);
      if (params?.serviceType && params.serviceType !== "ALL")
        query.append("serviceType", params.serviceType);
      if (params?.edition && params.edition !== "ALL")
        query.append("edition", params.edition);
      if (params?.search) query.append("search", params.search);
      const q = query.toString() ? `?${query.toString()}` : "";
      return request<Frame[]>(`/frames${q}`);
    },
    getById: async (id: string) => request<Frame>(`/frames/${id}`),
    create: async (frame: Frame) =>
      request<Frame>("/frames", {
        method: "POST",
        body: JSON.stringify(frame),
      }),
    update: async (id: string, frame: Partial<Frame>) =>
      request<Frame>(`/frames/${id}`, {
        method: "PUT",
        body: JSON.stringify(frame),
      }),
    delete: async (id: string) =>
      request<{ message: string }>(`/frames/${id}`, { method: "DELETE" }),
  },

  // --- BOOKINGS ---
  bookings: {
    availability: async (branchId: number, date: string) =>
      request<{
        branchId: number;
        date: string;
        capacity: number;
        bookedBySlot: Record<string, number>;
      }>(`/bookings/availability?branchId=${branchId}&date=${encodeURIComponent(date)}`),
    getAll: async (params?: {
      branchId?: number | string;
      status?: string;
      serviceType?: string;
      date?: string;
      search?: string;
    }) => {
      const query = new URLSearchParams();
      if (params?.branchId && params.branchId !== "ALL")
        query.append("branchId", String(params.branchId));
      if (params?.status && params.status !== "ALL")
        query.append("status", params.status);
      if (params?.serviceType && params.serviceType !== "ALL")
        query.append("serviceType", params.serviceType);
      if (params?.date) query.append("date", params.date);
      if (params?.search) query.append("search", params.search);
      const q = query.toString() ? `?${query.toString()}` : "";
      return request<Booking[]>(`/bookings${q}`);
    },
    getById: async (id: string) => request<Booking>(`/bookings/${id}`),
    create: async (booking: Omit<Booking, "id" | "code" | "createdAt">) =>
      request<Booking>("/bookings", {
        method: "POST",
        body: JSON.stringify(booking),
      }),
    updateStatus: async (id: string, status: BookingStatus) =>
      request<Booking>(`/bookings/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }),
    delete: async (id: string) =>
      request<{ message: string }>(`/bookings/${id}`, { method: "DELETE" }),
  },

  // --- STATS ---
  stats: {
    get: async () => request<AdminStats>("/stats"),
  },

  // --- SYSTEM ---
  system: {
    checkHealth: async () =>
      request<{ status: string; service: string; season?: string }>("/health"),
    seed: async () => request<{ message: string }>("/seed", { method: "POST" }),
  },

  // --- SHARES ---
  shares: {
    create: async (data: {
      photoData: string;
      videoData?: string | null;
      frameName?: string;
      layout?: string;
    }) =>
      request<{ shareId: string; expiresAt?: string }>("/share", {
        method: "POST",
        body: JSON.stringify(data),
      }),
    get: async (id: string) =>
      request<{
        id: string;
        photoData: string;
        videoData?: string | null;
        frameName?: string;
        layout?: string;
        expiresAt?: string;
        createdAt: string;
      }>(`/share/${id}`),
  },
};
