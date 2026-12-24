import React from "react";
import { ArrowUp, Facebook, Instagram, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { useAdmin } from "../../features/admin/context/AdminContext";
import { useI18n } from "../../i18n/I18nContext";

const Footer: React.FC = () => {
  const { branches, stats } = useAdmin();
  const { lang, toggleLang, t } = useI18n();

  const footerLinks = [
    { name: t("nav.branches"), path: "/about" },
    { name: t("nav.frames"), path: "/frames" },
    { name: t("nav.campaigns"), path: "/campaigns" },
    { name: t("nav.gallery"), path: "/gallery" },
    { name: t("nav.contact"), path: "/contact" },
  ];

  return (
    <footer className="relative z-20 bg-surface border-t border-rule pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10">
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpeg"
                alt="Photo Palette Logo"
                className="w-9 h-9 rounded-lg object-cover border border-rule"
              />
              <div>
                <div className="font-semibold text-base text-ink">
                  Photo Palette
                </div>
                <div className="font-mono-meta text-[11px] text-meta">
                  09:30 – 23:00
                </div>
              </div>
            </div>
            <p className="text-muted text-sm leading-relaxed max-w-xs">
              {t("footer.tagline")}
            </p>
          </div>

          <div className="md:col-span-3">
            <h4 className="font-semibold text-ink text-sm mb-4">{t("footer.explore")}</h4>
            <ul className="space-y-2.5 text-sm text-muted">
              {footerLinks.map((link) => (
                <li key={link.path}>
                  <Link
                    to={link.path}
                    onClick={() => window.scrollTo(0, 0)}
                    className="hover:text-accent transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-semibold text-ink text-sm mb-4">{t("footer.system")}</h4>
            <div className="space-y-2 text-sm text-muted">
              <div className="flex items-start gap-2">
                <MapPin
                  size={15}
                  strokeWidth={1.6}
                  className="text-accent mt-0.5 shrink-0"
                />
                <span>
                  <span className="font-mono-meta font-medium text-ink">
                    {branches.length}
                  </span>{" "}
                  {t("footer.branches")}
                  {stats.totalSelfboothBranches
                    ? ` (${stats.totalSelfboothBranches} Selfbooth)`
                    : ""}
                </span>
              </div>
              <Link
                to="/about#locator"
                className="inline-block text-xs font-medium text-accent hover:underline"
              >
                {t("footer.findStudio")}
              </Link>
            </div>
          </div>

          <div className="md:col-span-2">
            <h4 className="font-semibold text-ink text-sm mb-4">{t("footer.connect")}</h4>
            <div className="flex gap-2">
              <a
                href="https://www.instagram.com/photopalette_vn/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram Photo Palette"
                className="w-9 h-9 rounded-lg bg-paper border border-rule flex items-center justify-center text-muted hover:text-accent hover:border-accent/40 transition-colors"
              >
                <Instagram size={16} strokeWidth={1.6} />
              </a>
              <a
                href="https://www.tiktok.com/@photopalette_vn"
                target="_blank"
                rel="noreferrer"
                aria-label="TikTok Photo Palette"
                className="w-9 h-9 rounded-lg bg-paper border border-rule flex items-center justify-center text-muted hover:text-accent hover:border-accent/40 transition-colors"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/photopalettevn"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook Photo Palette"
                className="w-9 h-9 rounded-lg bg-paper border border-rule flex items-center justify-center text-muted hover:text-accent hover:border-accent/40 transition-colors"
              >
                <Facebook size={16} strokeWidth={1.6} />
              </a>
            </div>
          </div>
        </div>

        <div className="border-t border-rule pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-meta">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>© 2026 Photo Palette</span>
            <span>·</span>
            <Link
              to="/privacy"
              onClick={() => window.scrollTo(0, 0)}
              className="hover:text-accent transition-colors"
            >
              {t("footer.privacy")}
            </Link>
            <span>·</span>
            <button
              type="button"
              onClick={toggleLang}
              className="font-mono-meta hover:text-accent transition-colors cursor-pointer"
            >
              {lang === "vi" ? "VI / EN" : "EN / VI"}
            </button>
          </div>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="inline-flex items-center gap-1.5 text-muted hover:text-accent transition-colors font-medium cursor-pointer"
          >
            <span>{t("footer.backToTop")}</span>
            <ArrowUp size={14} strokeWidth={1.6} />
          </button>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
