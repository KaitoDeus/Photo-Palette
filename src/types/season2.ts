export type ServiceType = "PHOTOBOOTH" | "SELFBOOTH";
export type BranchTier = "STANDARD" | "PLUS";

export interface SpecialHours {
  label: string;
  dateRange: string;
  closeTime: string;
}

export interface RoomConceptSummary {
  id: string;
  name: string;
  slug: string;
  serviceType: ServiceType;
  season?: string | null;
  paletteHex?: string | null;
  description: string;
  coverImage?: string | null;
  note?: string;
}

export interface RoomConcept extends RoomConceptSummary {
  branchIds: number[];
  branches?: Array<{
    id: number;
    name: string;
    city: string;
    area: string;
    tier?: BranchTier;
  }>;
  isActive?: boolean;
}

export type CampaignType =
  | "PROMO"
  | "LIMITED_SLEEVE"
  | "HOURS"
  | "OPENING"
  | "FRAME_DROP";

export interface CampaignBranchRule {
  scope: "ALL" | "INCLUDE" | "EXCLUDE" | "PLUS_ONLY";
  branchIds?: number[];
  excludeIds?: number[];
  note?: string;
}

export interface Campaign {
  id: string;
  title: string;
  type: CampaignType;
  badge: string;
  summary: string;
  details?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  branchRule?: CampaignBranchRule | null;
  isFeatured: boolean;
  isActive: boolean;
}
