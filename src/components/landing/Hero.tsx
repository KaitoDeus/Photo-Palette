import React, { useEffect, useState } from "react";
import { Play } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Button from "../common/Button";
import { useAdmin } from "../../features/admin/context/AdminContext";
import { useI18n } from "../../i18n/I18nContext";
import img1 from "../../assets/landing/hero_1.webp";
import img2 from "../../assets/landing/hero_2.webp";
import img3 from "../../assets/landing/hero_3.webp";
import img4 from "../../assets/landing/hero_4.webp";
import img5 from "../../assets/landing/hero_5.webp";

const HERO_IMAGES = [img1, img2, img3, img4, img5];

const Hero: React.FC = () => {
  const navigate = useNavigate();
  const { branches } = useAdmin();
  const { t } = useI18n();
  const [activeLayer, setActiveLayer] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveLayer((prev) => (prev + 1) % HERO_IMAGES.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="relative bg-transparent border-b border-rule pt-12 pb-16 lg:pt-20 lg:pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left editorial text column */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <h1 className="text-5xl sm:text-6xl lg:text-[4.75rem] font-semibold text-ink tracking-[-0.03em] leading-[1.02]">
              <span className="font-script text-accent font-semibold block text-[1.12em] leading-[0.95] mb-1">
                Photo Palette
              </span>
              {t("hero.subtitle")}
            </h1>

            <p className="text-base text-muted leading-relaxed max-w-[46ch]">
              {t("hero.desc", { count: branches.length })}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button
                size="lg"
                withIcon
                onClick={() =>
                  document
                    .getElementById("photobooth")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
              >
                {t("hero.ctaPrimary")}
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() => {
                  navigate("/gallery");
                  window.scrollTo(0, 0);
                }}
              >
                <Play size={14} strokeWidth={1.8} />
                <span>{t("hero.ctaSecondary")}</span>
              </Button>
            </div>
          </div>

          {/* Right gallery-matted slideshow */}
          <div className="lg:col-span-6">
            <div className="bg-surface border border-rule rounded-2xl p-3 sm:p-4 max-w-[500px] mx-auto lg:ml-auto">
              <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-subtle">
                {HERO_IMAGES.map((src, index) => (
                  <img
                    key={index}
                    src={src}
                    alt={`Ảnh studio Photo Palette ${index + 1}`}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding={index === 0 ? "sync" : "async"}
                    fetchPriority={index === 0 ? "high" : "low"}
                    className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                      activeLayer === index ? "opacity-100" : "opacity-0"
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-center pt-3">
                <div className="flex items-center gap-1.5">
                  {HERO_IMAGES.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveLayer(idx)}
                      aria-label={`Xem ảnh ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-colors cursor-pointer ${
                        activeLayer === idx
                          ? "w-5 bg-accent"
                          : "w-1.5 bg-rule hover:bg-meta"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;
