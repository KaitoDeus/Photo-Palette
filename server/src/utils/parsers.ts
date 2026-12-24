export const PACKAGE_PRICES: Record<string, { amount: number; serviceType: string }> = {
  SMALL_70K: { amount: 70000, serviceType: "PHOTOBOOTH" },
  LARGE_100K: { amount: 100000, serviceType: "PHOTOBOOTH" },
  NINE_CUT_150K: { amount: 150000, serviceType: "PHOTOBOOTH" },
};

export function safeJsonParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function formatBranch<
  T extends {
    serviceTypes: string;
    specialHours: string | null;
    concepts?: Array<{
      note?: string | null;
      concept: {
        id: string;
        name: string;
        slug: string;
        serviceType: string;
        season: string | null;
        paletteHex: string | null;
        description: string;
        coverImage: string | null;
      };
    }>;
  },
>(branch: T) {
  const { concepts, ...rest } = branch;
  return {
    ...rest,
    serviceTypes: safeJsonParse<string[]>(branch.serviceTypes, ["PHOTOBOOTH"]),
    specialHours: safeJsonParse<{
      label: string;
      dateRange: string;
      closeTime: string;
    } | null>(branch.specialHours, null),
    concepts: concepts
      ? concepts.map((bc) => ({
          ...bc.concept,
          note: bc.note ?? undefined,
        }))
      : [],
  };
}

export function formatFrame<T extends { customMetrics: string | null }>(frame: T) {
  return {
    ...frame,
    customMetrics: safeJsonParse<Record<string, unknown> | undefined>(
      frame.customMetrics,
      undefined,
    ),
  };
}

export function formatCampaign<T extends { branchRule: string | null }>(campaign: T) {
  return {
    ...campaign,
    branchRule: safeJsonParse<{
      scope: "ALL" | "INCLUDE" | "EXCLUDE" | "PLUS_ONLY";
      branchIds?: number[];
      excludeIds?: number[];
      note?: string;
    } | null>(campaign.branchRule, null),
  };
}
