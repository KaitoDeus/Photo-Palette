import React from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { useAdmin } from "../../features/admin/context/AdminContext";
import { getCampaignImage } from "../../data/campaignMedia";
import { useI18n } from "../../i18n/I18nContext";

const Season2Spotlight: React.FC = () => {
  const { campaigns, concepts } = useAdmin();
  const { t } = useI18n();
  const featuredCampaigns = campaigns
    .filter((c) => c.isActive && c.isFeatured)
    .slice(0, 4);
  const featuredConcepts = concepts.slice(0, 8);

  return (
    <section className="py-16 lg:py-20 bg-transparent border-b border-rule">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-16">
        {/* Campaigns */}
        <div>
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
              {t("spotlight.campaigns")}
            </h2>
            <Link
              to="/campaigns"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline shrink-0"
            >
              <span>{t("spotlight.viewAll")}</span>
              <ArrowRight size={15} strokeWidth={1.7} />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {featuredCampaigns.map((camp) => (
              <Link
                key={camp.id}
                to="/campaigns"
                className="group bg-surface border border-rule hover:border-accent/40 rounded-xl overflow-hidden flex flex-col sm:flex-row transition-colors"
              >
                <div className="sm:w-36 aspect-[4/5] bg-subtle shrink-0 overflow-hidden">
                  <img
                    src={getCampaignImage(camp)}
                    alt={camp.title}
                    loading="lazy"
                    className="w-full h-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="p-5 flex flex-col justify-center space-y-1.5 min-w-0">
                  {camp.startDate && camp.endDate && (
                    <div className="font-mono-meta text-[11px] text-meta">
                      {camp.startDate.slice(5)} – {camp.endDate.slice(5)}
                    </div>
                  )}
                  <h3 className="text-base font-semibold text-ink group-hover:text-accent transition-colors">
                    {camp.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed line-clamp-2">
                    {camp.summary}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Room Concepts */}
        <div>
          <div className="flex items-end justify-between gap-4 mb-6">
            <h2 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
              {t("spotlight.concepts")}
            </h2>
            <Link
              to="/about#locator"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-accent hover:underline shrink-0"
            >
              <span>{t("spotlight.filterBranches")}</span>
              <ArrowRight size={15} strokeWidth={1.7} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {featuredConcepts.map((concept) => (
              <Link
                key={concept.id}
                to={`/about?concept=${encodeURIComponent(concept.slug)}#locator`}
                className={`border hover:border-ink/30 rounded-xl p-4 transition-colors flex items-center gap-3 ${
                  concept.serviceType === "SELFBOOTH"
                    ? "bg-frost/50 border-frost-border"
                    : "bg-surface border-rule"
                }`}
              >
                <span
                  className="w-7 h-7 rounded-md border border-rule shrink-0"
                  style={{ backgroundColor: concept.paletteHex || "#FAF8F5" }}
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <div className="text-sm font-medium text-ink truncate">
                    {concept.name}
                  </div>
                  <div className="font-mono-meta text-[11px] text-meta">
                    {concept.branchIds?.length || 0} {t("spotlight.stores")}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default Season2Spotlight;
