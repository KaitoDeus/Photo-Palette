import type { Campaign, CampaignType } from "../types/season2";
import christmasSleeve from "../assets/campaigns/christmas-sleeve.jpg";
import lateNight from "../assets/campaigns/late-night.jpg";
import birthdayDec from "../assets/campaigns/birthday-dec.jpg";
import selfboothCg from "../assets/campaigns/selfbooth-cg.jpg";
import christmasFrames from "../assets/campaigns/christmas-frames.jpg";

const MEDIA_BY_ID: Record<string, string> = {
  CHRISTMAS_SLEEVE_2026: christmasSleeve,
  CHRISTMAS_LATE_NIGHT_2026: lateNight,
  BIRTHDAY_DEC_2026: birthdayDec,
  SELFBOOTH_GRAND_OPENING_CG: selfboothCg,
  CHRISTMAS_FRAMES_2026: christmasFrames,
};

const MEDIA_BY_TYPE: Record<CampaignType, string> = {
  LIMITED_SLEEVE: christmasSleeve,
  HOURS: lateNight,
  PROMO: birthdayDec,
  OPENING: selfboothCg,
  FRAME_DROP: christmasFrames,
};

const POST_URL_BY_ID: Record<string, string> = {
  CHRISTMAS_SLEEVE_2026: "https://www.instagram.com/p/DhNUcu7SjEK/",
  CHRISTMAS_LATE_NIGHT_2026: "https://www.instagram.com/p/DhSeOdhyzm0/",
  BIRTHDAY_DEC_2026: "https://www.instagram.com/p/DgZy5i0kl2T/",
  SELFBOOTH_GRAND_OPENING_CG: "https://www.instagram.com/p/DhITUB6GkE6/",
  CHRISTMAS_FRAMES_2026: "https://www.instagram.com/p/DgukyxQGnOI/",
};

export function getCampaignImage(campaign: Pick<Campaign, "id" | "type">): string {
  return MEDIA_BY_ID[campaign.id] || MEDIA_BY_TYPE[campaign.type] || christmasSleeve;
}

export function getCampaignPostUrl(campaign: Pick<Campaign, "id">): string | null {
  return POST_URL_BY_ID[campaign.id] || null;
}
