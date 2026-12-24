import React, { useEffect, useMemo, useState } from "react";
import { Calendar, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useAdmin } from "../features/admin/context/AdminContext";
import { getCampaignImage, getCampaignPostUrl } from "../data/campaignMedia";
import { CampaignType } from "../types/season2";

const TYPE_OPTIONS: Array<{ value: "ALL" | CampaignType; label: string }> = [
  { value: "ALL", label: "Tất cả" },
  { value: "LIMITED_SLEEVE", label: "Bao ảnh" },
  { value: "HOURS", label: "Giờ mở cửa" },
  { value: "PROMO", label: "Ưu đãi" },
  { value: "OPENING", label: "Khai trương" },
  { value: "FRAME_DROP", label: "Khung mới" },
];

const CampaignsPage: React.FC = () => {
  const { campaigns, branches } = useAdmin();
  const [activeType, setActiveType] = useState<"ALL" | CampaignType>("ALL");

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const branchNameMap = useMemo(() => {
    const map = new Map<number, string>();
    branches.forEach((b) => map.set(b.id, b.name.replace("Photo Palette - ", "")));
    return map;
  }, [branches]);

  const filtered = useMemo(() => {
    return campaigns.filter((c) => {
      if (!c.isActive) return false;
      if (activeType !== "ALL" && c.type !== activeType) return false;
      return true;
    });
  }, [campaigns, activeType]);

  return (
    <div className="bg-paper min-h-screen py-12 lg:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="space-y-4 border-b border-rule pb-6">
          <h1 className="text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
            Ưu đãi &amp; Lịch đặc biệt
          </h1>

          <div className="flex flex-wrap gap-2">
            {TYPE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setActiveType(opt.value)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  activeType === opt.value
                    ? "bg-accent text-white border-accent"
                    : "bg-surface text-muted border-rule hover:border-accent/40"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="bg-surface border border-rule rounded-2xl p-12 text-center text-sm text-muted">
              Chưa có chiến dịch nào trong nhóm này.
            </div>
          ) : (
            filtered.map((camp) => {
              const included = camp.branchRule?.branchIds
                ?.map((id) => branchNameMap.get(id))
                .filter(Boolean);
              const excluded = camp.branchRule?.excludeIds
                ?.map((id) => branchNameMap.get(id))
                .filter(Boolean);

              const postUrl = getCampaignPostUrl(camp);

              return (
                <article
                  key={camp.id}
                  className="bg-surface border border-rule rounded-2xl overflow-hidden grid grid-cols-1 md:grid-cols-12"
                >
                  <div className="md:col-span-4 aspect-[4/5] bg-subtle overflow-hidden">
                    <img
                      src={getCampaignImage(camp)}
                      alt={camp.title}
                      loading="lazy"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>

                  <div className="md:col-span-8 p-6 flex flex-col justify-between gap-4">
                    <div className="space-y-2.5">
                      {(camp.startDate || camp.endDate) && (
                        <div className="inline-flex items-center gap-1.5 font-mono-meta text-xs text-meta">
                          <Calendar size={13} strokeWidth={1.6} />
                          {camp.startDate || "..."} – {camp.endDate || "..."}
                        </div>
                      )}

                      <h2 className="text-xl font-semibold text-ink">
                        {camp.title}
                      </h2>
                      <p className="text-sm text-ink leading-relaxed">
                        {camp.summary}
                      </p>
                      {camp.details && (
                        <p className="text-sm text-muted leading-relaxed">
                          {camp.details}
                        </p>
                      )}
                    </div>

                    {(included?.length || excluded?.length || camp.branchRule?.note) && (
                      <div className="pt-4 border-t border-rule space-y-1.5 text-xs text-muted">
                        {included && included.length > 0 && (
                          <div className="flex items-start gap-2">
                            <MapPin size={14} className="text-accent shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-ink font-medium">
                                Áp dụng:
                              </strong>{" "}
                              {included.join(", ")}
                            </span>
                          </div>
                        )}
                        {excluded && excluded.length > 0 && (
                          <div>
                            <strong className="text-ink font-medium">
                              Ngoại trừ:
                            </strong>{" "}
                            {excluded.join(", ")}
                          </div>
                        )}
                        {camp.branchRule?.note && (
                          <div className="text-meta">{camp.branchRule.note}</div>
                        )}
                      </div>
                    )}

                    <div className="flex flex-wrap gap-4 text-xs font-medium">
                      <Link
                        to="/about#locator"
                        className="text-accent hover:underline"
                      >
                        Xem chi nhánh áp dụng →
                      </Link>
                      {camp.type === "FRAME_DROP" && (
                        <Link
                          to="/frames"
                          className="text-frost-ink hover:underline"
                        >
                          Mở Kho Frame →
                        </Link>
                      )}
                      {postUrl && (
                        <a
                          href={postUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-muted hover:text-ink hover:underline"
                        >
                          Bài đăng gốc →
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default CampaignsPage;
