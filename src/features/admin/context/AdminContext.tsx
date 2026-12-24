import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Frame } from "../../photobooth/types";
import { FRAMES } from "../../photobooth/data/frames";
import { Branch, BRANCHES } from "../../../data/branches";
import {
  DEFAULT_CAMPAIGNS,
  DEFAULT_CONCEPTS,
} from "../../../data/season2Defaults";
import { Campaign, RoomConcept } from "../../../types/season2";
import { AdminStats, Booking, BookingStatus } from "../types";
import { DEFAULT_BOOKINGS } from "../data/defaultBookings";
import { api, BranchPayload, ConceptPayload } from "../../../services/api";
import { useAuth } from "./AuthContext";

interface AdminContextType {
  // Backend Sync Status
  isServerConnected: boolean;
  refreshFromBackend: () => Promise<void>;

  // Frames
  frames: Frame[];
  addFrame: (frame: Frame) => Promise<{ ok: boolean; message?: string }>;
  updateFrame: (
    id: string,
    frame: Partial<Frame>,
  ) => Promise<{ ok: boolean; message?: string }>;
  deleteFrame: (id: string) => Promise<{ ok: boolean; message?: string }>;
  resetFrames: () => void;

  // Branches
  branches: Branch[];
  addBranch: (
    branch: BranchPayload,
  ) => Promise<{ ok: boolean; message?: string }>;
  updateBranch: (
    id: number,
    branch: Partial<BranchPayload>,
  ) => Promise<{ ok: boolean; message?: string }>;
  deleteBranch: (id: number) => Promise<{ ok: boolean; message?: string }>;
  resetBranches: () => void;

  // Room Concepts (Season 2)
  concepts: RoomConcept[];
  addConcept: (
    concept: ConceptPayload,
  ) => Promise<{ ok: boolean; message?: string }>;
  updateConcept: (
    id: string,
    concept: Partial<ConceptPayload>,
  ) => Promise<{ ok: boolean; message?: string }>;
  deleteConcept: (id: string) => Promise<{ ok: boolean; message?: string }>;

  // Campaigns (Season 2)
  campaigns: Campaign[];
  addCampaign: (
    campaign: Campaign,
  ) => Promise<{ ok: boolean; message?: string }>;
  updateCampaign: (
    id: string,
    campaign: Partial<Campaign>,
  ) => Promise<{ ok: boolean; message?: string }>;
  deleteCampaign: (id: string) => Promise<{ ok: boolean; message?: string }>;

  // Bookings
  bookings: Booking[];
  addBooking: (
    booking: Omit<Booking, "id" | "code" | "createdAt">,
  ) => Promise<{ ok: boolean; data?: Booking; message?: string }>;
  updateBookingStatus: (
    id: string,
    status: BookingStatus,
  ) => Promise<{ ok: boolean; message?: string }>;
  deleteBooking: (id: string) => Promise<{ ok: boolean; message?: string }>;
  resetBookings: () => void;

  // System Stats & Backup
  stats: AdminStats;
  exportAllData: () => string;
  importAllData: (jsonData: string) => boolean;
  resetAllData: () => void;
}

const STORAGE_KEY_FRAMES = "photo_palette_admin_frames_v2";
const STORAGE_KEY_BRANCHES = "photo_palette_admin_branches_v2";
const STORAGE_KEY_CONCEPTS = "photo_palette_admin_concepts_v2";
const STORAGE_KEY_CAMPAIGNS = "photo_palette_admin_campaigns_v2";
const STORAGE_KEY_BOOKINGS = "photo_palette_admin_bookings_v2";

const FRAME_ALIAS_MAP: Record<string, string> = {
  "starlight-glow": "hidden-in-starlight",
  "starlight-glow-grid": "hidden-in-starlight-grid",
  "hoa-xuan": "hoaxuan",
  "hoa-xuan-grid": "hoaxuan-grid",
};

function hydrateServerFrames(serverFrames: Frame[]): Frame[] {
  const localMap = new Map<string, Frame>();
  FRAMES.forEach((f) => localMap.set(f.id, f));

  const seen = new Set<string>();
  const hydrated: Frame[] = [];

  serverFrames.forEach((serverFrame) => {
    const resolvedId = FRAME_ALIAS_MAP[serverFrame.id] || serverFrame.id;
    if (seen.has(resolvedId)) return;
    seen.add(resolvedId);

    const local = localMap.get(resolvedId);
    hydrated.push({
      ...serverFrame,
      id: resolvedId,
      category: serverFrame.category || local?.category || "GENERAL",
      overlayImage: serverFrame.overlayImage || local?.overlayImage,
      customMetrics: serverFrame.customMetrics || local?.customMetrics,
    });
  });

  // Intentionally trust the server's list so deleted built-in frames stay deleted.
  return hydrated;
}

function readStorageArray<T>(key: string, fallback: T[]): T[] {
  try {
    const saved = localStorage.getItem(key);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed as T[];
    }
  } catch {
    // ignore corrupted storage
  }
  return fallback;
}

const AdminContext = createContext<AdminContextType | undefined>(undefined);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { isAuthenticated } = useAuth();
  const [isServerConnected, setIsServerConnected] = useState(false);

  const [frames, setFrames] = useState<Frame[]>(() => {
    const stored = readStorageArray<Frame>(STORAGE_KEY_FRAMES, []);
    return stored.length > 0 ? hydrateServerFrames(stored) : FRAMES;
  });

  const [branches, setBranches] = useState<Branch[]>(() =>
    readStorageArray<Branch>(STORAGE_KEY_BRANCHES, BRANCHES),
  );

  const [concepts, setConcepts] = useState<RoomConcept[]>(() =>
    readStorageArray<RoomConcept>(STORAGE_KEY_CONCEPTS, DEFAULT_CONCEPTS),
  );

  const [campaigns, setCampaigns] = useState<Campaign[]>(() =>
    readStorageArray<Campaign>(STORAGE_KEY_CAMPAIGNS, DEFAULT_CAMPAIGNS),
  );

  const [bookings, setBookings] = useState<Booking[]>(() =>
    readStorageArray<Booking>(STORAGE_KEY_BOOKINGS, DEFAULT_BOOKINGS),
  );

  // Persist non-sensitive catalogs safely
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_FRAMES, JSON.stringify(frames));
    } catch {
      // ignore quota
    }
  }, [frames]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BRANCHES, JSON.stringify(branches));
    } catch {
      // ignore quota
    }
  }, [branches]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CONCEPTS, JSON.stringify(concepts));
    } catch {
      // ignore quota
    }
  }, [concepts]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_CAMPAIGNS, JSON.stringify(campaigns));
    } catch {
      // ignore quota
    }
  }, [campaigns]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_BOOKINGS, JSON.stringify(bookings));
    } catch {
      // ignore quota
    }
  }, [bookings]);

  const refreshFromBackend = useCallback(async () => {
    try {
      const [branchRes, frameRes, conceptRes, campaignRes] = await Promise.all([
        api.branches.getAll(),
        api.frames.getAll(),
        api.concepts.getAll(),
        api.campaigns.getAll({ includeInactive: isAuthenticated }),
      ]);

      let connected = false;
      if (branchRes.success && Array.isArray(branchRes.data)) {
        setBranches(branchRes.data);
        connected = true;
      }
      if (frameRes.success && Array.isArray(frameRes.data)) {
        setFrames(hydrateServerFrames(frameRes.data));
        connected = true;
      }
      if (conceptRes.success && Array.isArray(conceptRes.data)) {
        setConcepts(conceptRes.data);
        connected = true;
      }
      if (campaignRes.success && Array.isArray(campaignRes.data)) {
        setCampaigns(campaignRes.data);
        connected = true;
      }

      if (isAuthenticated) {
        const bookingRes = await api.bookings.getAll();
        if (bookingRes.success && Array.isArray(bookingRes.data)) {
          setBookings(bookingRes.data);
          connected = true;
        }
      }

      setIsServerConnected(connected);
    } catch {
      setIsServerConnected(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshFromBackend();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [refreshFromBackend]);

  // --- Frame CRUD ---
  const addFrame = async (frame: Frame) => {
    const res = await api.frames.create(frame);
    if (res.success && res.data) {
      const hydrated = hydrateServerFrames([res.data])[0];
      setFrames((prev) => [hydrated, ...prev]);
      return { ok: true };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: res.message };
    }
    setFrames((prev) => [frame, ...prev]);
    return { ok: true, message: "Đã lưu tạm local (API offline)." };
  };

  const updateFrame = async (id: string, updatedFields: Partial<Frame>) => {
    const res = await api.frames.update(id, updatedFields);
    if (res.success && res.data) {
      const hydrated = hydrateServerFrames([res.data])[0];
      setFrames((prev) => prev.map((f) => (f.id === id ? hydrated : f)));
      return { ok: true };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: res.message };
    }
    setFrames((prev) =>
      prev.map((f) => (f.id === id ? { ...f, ...updatedFields } : f)),
    );
    return { ok: true, message: "Đã cập nhật tạm local (API offline)." };
  };

  const deleteFrame = async (id: string) => {
    const res = await api.frames.delete(id);
    if (res.success) {
      setFrames((prev) => prev.filter((f) => f.id !== id));
      return { ok: true };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: res.message };
    }
    setFrames((prev) => prev.filter((f) => f.id !== id));
    return { ok: true };
  };

  const resetFrames = () => setFrames(FRAMES);

  // --- Branch CRUD ---
  const addBranch = async (branchData: BranchPayload) => {
    const res = await api.branches.create(branchData);
    if (res.success && res.data) {
      setBranches((prev) => [...prev, res.data!]);
      return { ok: true };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: res.message };
    }
    const maxId = branches.length > 0 ? Math.max(...branches.map((b) => b.id)) : 0;
    setBranches((prev) => [...prev, { ...branchData, id: maxId + 1 }]);
    return { ok: true, message: "Đã lưu tạm local (API offline)." };
  };

  const updateBranch = async (
    id: number,
    updatedFields: Partial<BranchPayload>,
  ) => {
    const res = await api.branches.update(id, updatedFields);
    if (res.success && res.data) {
      setBranches((prev) => prev.map((b) => (b.id === id ? res.data! : b)));
      return { ok: true };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: res.message };
    }
    setBranches((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updatedFields } : b)),
    );
    return { ok: true };
  };

  const deleteBranch = async (id: number) => {
    const res = await api.branches.delete(id);
    if (res.success) {
      setBranches((prev) => prev.filter((b) => b.id !== id));
      return { ok: true };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: res.message };
    }
    setBranches((prev) => prev.filter((b) => b.id !== id));
    return { ok: true };
  };

  const resetBranches = () => setBranches(BRANCHES);

  // --- Room Concept CRUD ---
  const addConcept = async (conceptData: ConceptPayload) => {
    const res = await api.concepts.create(conceptData);
    if (res.success && res.data) {
      setConcepts((prev) => [...prev, res.data!]);
      await refreshFromBackend();
      return { ok: true };
    }
    return { ok: false, message: res.message };
  };

  const updateConcept = async (
    id: string,
    updatedFields: Partial<ConceptPayload>,
  ) => {
    const res = await api.concepts.update(id, updatedFields);
    if (res.success && res.data) {
      setConcepts((prev) => prev.map((c) => (c.id === id ? res.data! : c)));
      await refreshFromBackend();
      return { ok: true };
    }
    return { ok: false, message: res.message };
  };

  const deleteConcept = async (id: string) => {
    const res = await api.concepts.delete(id);
    if (res.success) {
      setConcepts((prev) => prev.filter((c) => c.id !== id));
      await refreshFromBackend();
      return { ok: true };
    }
    return { ok: false, message: res.message };
  };

  // --- Campaign CRUD ---
  const addCampaign = async (campaign: Campaign) => {
    const res = await api.campaigns.create(campaign);
    if (res.success && res.data) {
      setCampaigns((prev) => [res.data!, ...prev]);
      return { ok: true };
    }
    return { ok: false, message: res.message };
  };

  const updateCampaign = async (
    id: string,
    updatedFields: Partial<Campaign>,
  ) => {
    const res = await api.campaigns.update(id, updatedFields);
    if (res.success && res.data) {
      setCampaigns((prev) => prev.map((c) => (c.id === id ? res.data! : c)));
      return { ok: true };
    }
    return { ok: false, message: res.message };
  };

  const deleteCampaign = async (id: string) => {
    const res = await api.campaigns.delete(id);
    if (res.success) {
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
      return { ok: true };
    }
    return { ok: false, message: res.message };
  };

  // --- Booking CRUD (returns real server code PAL-XXXX) ---
  const addBooking = async (
    bookingData: Omit<Booking, "id" | "code" | "createdAt">,
  ) => {
    const res = await api.bookings.create(bookingData);
    if (res.success && res.data) {
      setBookings((prev) => [res.data!, ...prev]);
      return { ok: true, data: res.data };
    }
    if (res.status && res.status >= 400 && res.status < 500) {
      return { ok: false, message: res.message };
    }
    const fallbackBooking: Booking = {
      ...bookingData,
      id: `bk-${Date.now()}`,
      code: `LOCAL-${Date.now().toString().slice(-4)}`,
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => [fallbackBooking, ...prev]);
    return {
      ok: true,
      data: fallbackBooking,
      message: "Đã lưu tạm trên trình duyệt (API chưa kết nối).",
    };
  };

  const updateBookingStatus = async (id: string, status: BookingStatus) => {
    const res = await api.bookings.updateStatus(id, status);
    if (res.success && res.data) {
      setBookings((prev) => prev.map((b) => (b.id === id ? res.data! : b)));
      return { ok: true };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: res.message };
    }
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b)),
    );
    return { ok: true };
  };

  const deleteBooking = async (id: string) => {
    const res = await api.bookings.delete(id);
    if (res.success) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
      return { ok: true };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, message: res.message };
    }
    setBookings((prev) => prev.filter((b) => b.id !== id));
    return { ok: true };
  };

  const resetBookings = () => setBookings(DEFAULT_BOOKINGS);

  // --- Statistics ---
  const stats: AdminStats = useMemo(() => {
    const today = new Date().toISOString().split("T")[0];
    const todayCount = bookings.filter((b) => b.bookingDate === today).length;
    const revenue = bookings
      .filter((b) => b.status === "COMPLETED" || b.status === "CONFIRMED")
      .reduce((sum, b) => sum + b.totalAmount, 0);

    const categoryCount: Record<string, number> = {};
    frames.forEach((f) => {
      const cat = f.category || "GENERAL";
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;
    });
    let topCat = "GENERAL";
    let max = 0;
    Object.entries(categoryCount).forEach(([cat, count]) => {
      if (count > max) {
        max = count;
        topCat = cat;
      }
    });

    return {
      totalFrames: frames.length,
      totalBranches: branches.length,
      totalSelfboothBranches: branches.filter((b) =>
        b.serviceTypes?.includes("SELFBOOTH"),
      ).length,
      totalPlusBranches: branches.filter((b) => b.tier === "PLUS").length,
      totalRoomConcepts: concepts.length,
      activeCampaigns: campaigns.filter((c) => c.isActive).length,
      totalBookings: bookings.length,
      todayBookings: todayCount,
      estimatedRevenue: revenue,
      popularCategory: topCat,
    };
  }, [frames, branches, concepts, campaigns, bookings]);

  const exportAllData = () =>
    JSON.stringify(
      {
        version: "2.0",
        season: "Season 2",
        exportedAt: new Date().toISOString(),
        frames,
        branches,
        concepts,
        campaigns,
        bookings,
      },
      null,
      2,
    );

  const importAllData = (jsonData: string): boolean => {
    try {
      const parsed = JSON.parse(jsonData);
      if (Array.isArray(parsed.frames)) setFrames(parsed.frames);
      if (Array.isArray(parsed.branches)) setBranches(parsed.branches);
      if (Array.isArray(parsed.concepts)) setConcepts(parsed.concepts);
      if (Array.isArray(parsed.campaigns)) setCampaigns(parsed.campaigns);
      if (Array.isArray(parsed.bookings)) setBookings(parsed.bookings);
      return true;
    } catch {
      return false;
    }
  };

  const resetAllData = () => {
    resetFrames();
    resetBranches();
    setConcepts(DEFAULT_CONCEPTS);
    setCampaigns(DEFAULT_CAMPAIGNS);
    resetBookings();
  };

  return (
    <AdminContext.Provider
      value={{
        isServerConnected,
        refreshFromBackend,
        frames,
        addFrame,
        updateFrame,
        deleteFrame,
        resetFrames,
        branches,
        addBranch,
        updateBranch,
        deleteBranch,
        resetBranches,
        concepts,
        addConcept,
        updateConcept,
        deleteConcept,
        campaigns,
        addCampaign,
        updateCampaign,
        deleteCampaign,
        bookings,
        addBooking,
        updateBookingStatus,
        deleteBooking,
        resetBookings,
        stats,
        exportAllData,
        importAllData,
        resetAllData,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => {
  const ctx = useContext(AdminContext);
  if (!ctx) {
    throw new Error("useAdmin must be used within an AdminProvider");
  }
  return ctx;
};
