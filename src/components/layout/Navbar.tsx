import React, { useEffect, useState } from "react";
import {
  Camera,
  Grid2x2,
  Home,
  MapPin,
  Phone,
  Ticket,
} from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import Button from "../common/Button";
import { useI18n } from "../../i18n/I18nContext";

const Navbar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { lang, toggleLang, t } = useI18n();
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const current = window.scrollY;
      setIsVisible(!(current > lastScrollY && current > 64));
      setLastScrollY(current);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [lastScrollY]);

  const desktopLinks = [
    { name: t("nav.home"), path: "/" },
    { name: t("nav.branches"), path: "/about" },
    { name: t("nav.frames"), path: "/frames" },
    { name: t("nav.campaigns"), path: "/campaigns" },
    { name: t("nav.gallery"), path: "/gallery" },
    { name: t("nav.contact"), path: "/contact" },
  ];

  const mobileLinks = [
    { name: t("nav.home"), path: "/", icon: <Home size={20} strokeWidth={1.6} /> },
    { name: t("nav.mobileStudio"), path: "/about", icon: <MapPin size={20} strokeWidth={1.6} /> },
    { name: t("nav.mobileFrame"), path: "/frames", icon: <Grid2x2 size={20} strokeWidth={1.6} /> },
    { name: t("nav.campaigns"), path: "/campaigns", icon: <Ticket size={20} strokeWidth={1.6} /> },
    { name: t("nav.contact"), path: "/contact", icon: <Phone size={20} strokeWidth={1.6} /> },
  ];

  const handleOpenBooth = () => {
    if (location.pathname === "/") {
      document
        .getElementById("photobooth")
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate("/#photobooth");
    }
  };

  return (
    <>
      {/* Desktop Top Editorial Navigation Bar (never overlaps content at 1015px+) */}
      <header className="hidden md:block fixed top-0 inset-x-0 z-50 h-16 bg-surface/95 backdrop-blur-sm border-b border-rule">
        <div className="max-w-7xl mx-auto h-full px-4 lg:px-6 flex items-center justify-between gap-3">
          <Link
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-2.5 shrink-0"
          >
            <img
              src="/logo.jpeg"
              alt="Photo Palette"
              className="w-8 h-8 rounded-md object-cover border border-rule"
            />
            <span className="flex items-baseline gap-2">
              <span className="font-semibold text-[15px] text-ink tracking-tight whitespace-nowrap">
                Photo Palette
              </span>
              <span className="hidden lg:inline text-xs font-medium text-accent whitespace-nowrap">
                Season 2
              </span>
            </span>
          </Link>

          <nav
            aria-label="Điều hướng chính"
            className="flex items-center gap-0.5 lg:gap-1.5"
          >
            {desktopLinks.map((link) => {
              const active = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => window.scrollTo(0, 0)}
                  className={`px-2 lg:px-3 py-1.5 rounded-lg text-[13px] font-medium whitespace-nowrap transition-[color,background-color] duration-150 ${
                    active
                      ? "bg-accent-soft text-accent"
                      : "text-muted hover:text-ink hover:bg-subtle"
                  }`}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              aria-label="Chuyển ngôn ngữ VI / EN"
              className="px-2 py-1.5 rounded-lg border border-rule bg-paper hover:bg-subtle font-mono-meta text-[11px] font-medium text-muted hover:text-ink transition-colors cursor-pointer whitespace-nowrap"
            >
              {lang === "vi" ? "EN" : "VI"}
            </button>
            <Button size="sm" onClick={handleOpenBooth}>
              <Camera size={15} strokeWidth={1.75} />
              <span className="whitespace-nowrap">{t("nav.shootOnline")}</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Điều hướng di động"
        className={`md:hidden fixed bottom-0 left-0 right-0 z-50 h-16 bg-surface/95 backdrop-blur-sm border-t border-rule flex justify-around items-center px-1 pb-[env(safe-area-inset-bottom)] transition-transform duration-200 ${
          isVisible ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {mobileLinks.map((link) => {
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => window.scrollTo(0, 0)}
              className={`flex flex-col items-center justify-center w-16 h-full gap-0.5 transition-colors ${
                isActive ? "text-accent" : "text-meta hover:text-ink"
              }`}
            >
              {link.icon}
              <span className="text-[11px] font-medium leading-none whitespace-nowrap">
                {link.name}
              </span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};

export default Navbar;
