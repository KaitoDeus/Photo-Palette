import React, { createContext, useCallback, useContext, useState } from "react";

export type AppLang = "vi" | "en";

const STORAGE_KEY = "pp_lang";

export const TRANSLATIONS = {
  vi: {
    // Nav
    "nav.home": "Trang chủ",
    "nav.branches": "Chi nhánh",
    "nav.frames": "Kho Frame",
    "nav.campaigns": "Ưu đãi",
    "nav.gallery": "Bộ sưu tập",
    "nav.contact": "Liên hệ",
    "nav.mobileStudio": "Studio",
    "nav.mobileFrame": "Frame",
    "nav.shootOnline": "Chụp online",
    // Hero
    "hero.subtitle": "Photobooth & Selfbooth",
    "hero.desc": "{count} studio trên toàn quốc, chụp thử khung 1x4, 2x2, 6-cut, 9-cut ngay trên trình duyệt.",
    "hero.ctaPrimary": "Chụp thử online",
    "hero.ctaSecondary": "Xem ảnh mẫu",
    // Stats
    "stats.branches": "Chi nhánh",
    "stats.selfbooth": "Selfbooth",
    "stats.concepts": "Concept nền",
    "stats.frames": "Mẫu khung",
    // Spotlight
    "spotlight.campaigns": "Chiến dịch nổi bật",
    "spotlight.viewAll": "Xem tất cả",
    "spotlight.concepts": "Concept phòng chụp",
    "spotlight.filterBranches": "Lọc chi nhánh",
    "spotlight.stores": "cơ sở",
    // Gallery
    "gallery.title": "Cập nhật từ Instagram",
    // HowItWorks
    "how.title": "Quy trình trải nghiệm",
    "how.step1Title": "Chọn studio & dịch vụ",
    "how.step1Text": "Lọc chi nhánh, concept phòng hoặc dịch vụ Selfbooth.",
    "how.step2Title": "Tạo dáng tự do",
    "how.step2Text": "Miễn phí phụ kiện và máy làm tóc tại phòng chụp.",
    "how.step3Title": "In ảnh & quét QR",
    "how.step3Text": "Nhận bản in ngay và tải video recap qua mã QR.",
    // Pricing
    "pricing.title": "Bảng giá",
    "pricing.small": "Size Nhỏ",
    "pricing.large": "Size Lớn",
    "pricing.nineCut": "9-cut",
    "pricing.fSmall1": "2 kiểu khung 1x4",
    "pricing.fSmall2": "2 ảnh in giống nhau",
    "pricing.fQr": "QR tải ảnh & video recap",
    "pricing.fLarge1": "5 kiểu khung (có 6-cut)",
    "pricing.fLarge2": "2 ảnh in giống nhau",
    "pricing.fNine1": "Bố cục 9 ô lưới (3×3)",
    "pricing.fNine2": "2 ảnh in giống nhau",
    // Testimonials
    "testimonials.title": "Khách hàng nói gì",
    // IntroStep
    "intro.title": "Chụp thử trên trình duyệt",
    "intro.desc": "Chọn layout, khung và filter màu trước khi bật camera.",
    "intro.cta": "Bắt đầu thiết lập",
    // Footer
    "footer.tagline": "Photobooth & Selfbooth phong cách Hàn Quốc.",
    "footer.explore": "Khám phá",
    "footer.system": "Hệ thống",
    "footer.connect": "Kết nối",
    "footer.branches": "chi nhánh",
    "footer.findStudio": "Tìm studio gần bạn →",
    "footer.privacy": "Chính sách & Quyền riêng tư",
    "footer.backToTop": "Lên đầu trang",
  },
  en: {
    // Nav
    "nav.home": "Home",
    "nav.branches": "Studios",
    "nav.frames": "Frames",
    "nav.campaigns": "Offers",
    "nav.gallery": "Gallery",
    "nav.contact": "Contact",
    "nav.mobileStudio": "Studios",
    "nav.mobileFrame": "Frames",
    "nav.shootOnline": "Try Booth",
    // Hero
    "hero.subtitle": "Photobooth & Selfbooth",
    "hero.desc": "{count} studios nationwide — preview 1x4, 2x2, 6-cut, and 9-cut frames right in your browser.",
    "hero.ctaPrimary": "Try online booth",
    "hero.ctaSecondary": "View gallery",
    // Stats
    "stats.branches": "Studios",
    "stats.selfbooth": "Selfbooth",
    "stats.concepts": "Room concepts",
    "stats.frames": "Frame designs",
    // Spotlight
    "spotlight.campaigns": "Featured campaigns",
    "spotlight.viewAll": "View all",
    "spotlight.concepts": "Room concepts",
    "spotlight.filterBranches": "Filter studios",
    "spotlight.stores": "studios",
    // Gallery
    "gallery.title": "From Instagram",
    // HowItWorks
    "how.title": "How it works",
    "how.step1Title": "Pick studio & service",
    "how.step1Text": "Filter by branch, room concept, or Selfbooth.",
    "how.step2Title": "Pose at your pace",
    "how.step2Text": "Free props and hair styling tools in studio.",
    "how.step3Title": "Print & scan QR",
    "how.step3Text": "Get instant prints and download your recap video.",
    // Pricing
    "pricing.title": "Pricing",
    "pricing.small": "Small Size",
    "pricing.large": "Large Size",
    "pricing.nineCut": "9-cut",
    "pricing.fSmall1": "2 frame styles (1x4)",
    "pricing.fSmall2": "2 identical photo prints",
    "pricing.fQr": "QR photo & video recap",
    "pricing.fLarge1": "5 frame styles (incl. 6-cut)",
    "pricing.fLarge2": "2 identical photo prints",
    "pricing.fNine1": "9-slot grid layout (3×3)",
    "pricing.fNine2": "2 identical photo prints",
    // Testimonials
    "testimonials.title": "Customer notes",
    // IntroStep
    "intro.title": "Try the online booth",
    "intro.desc": "Pick your layout, frame, and filter before turning on the camera.",
    "intro.cta": "Start setup",
    // Footer
    "footer.tagline": "Korean-style Photobooth & Selfbooth studios.",
    "footer.explore": "Explore",
    "footer.system": "Network",
    "footer.connect": "Connect",
    "footer.branches": "studios",
    "footer.findStudio": "Find a nearby studio →",
    "footer.privacy": "Privacy & Disclaimer",
    "footer.backToTop": "Back to top",
  },
} as const;

export type TranslationKey = keyof typeof TRANSLATIONS.vi;

interface I18nContextValue {
  lang: AppLang;
  setLang: (lang: AppLang) => void;
  toggleLang: () => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextValue | undefined>(undefined);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [lang, setLangState] = useState<AppLang>(() => {
    if (typeof window === "undefined") return "vi";
    const saved = window.localStorage.getItem(STORAGE_KEY);
    return saved === "en" ? "en" : "vi";
  });

  const setLang = useCallback((next: AppLang) => {
    setLangState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
      document.documentElement.lang = next;
    } catch {
      // ignore storage errors
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === "vi" ? "en" : "vi");
  }, [lang, setLang]);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) => {
      const template: string = TRANSLATIONS[lang][key] ?? TRANSLATIONS.vi[key];
      if (!vars) return template;
      return template.replace(/\{(\w+)\}/g, (_, k: string) =>
        vars[k] !== undefined ? String(vars[k]) : `{${k}}`,
      );
    },
    [lang],
  );

  return (
    <I18nContext.Provider value={{ lang, setLang, toggleLang, t }}>
      {children}
    </I18nContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return ctx;
}
