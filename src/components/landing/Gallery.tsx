import React from "react";
import { ArrowUpRight } from "lucide-react";
import { useI18n } from "../../i18n/I18nContext";
import insta1 from "../../assets/landing/insta_1.jpg";
import insta2 from "../../assets/landing/insta_2.jpg";
import insta3 from "../../assets/landing/insta_3.jpg";
import insta4 from "../../assets/landing/insta_4.jpg";
import insta5 from "../../assets/landing/insta_5.jpg";
import insta6 from "../../assets/landing/insta_6.jpg";

const ITEMS = [
  { id: 1, src: insta1, link: "https://www.instagram.com/p/DWGwJ-QlVmW/" },
  { id: 2, src: insta2, link: "https://www.instagram.com/p/DWLZUyaDXn2/" },
  { id: 3, src: insta3, link: "https://www.instagram.com/p/DVTQKaTAjDE/" },
  { id: 4, src: insta4, link: "https://www.instagram.com/p/DWbYgJdEnoD/" },
  { id: 5, src: insta5, link: "https://www.instagram.com/p/DWWPVbOEjTl/" },
  { id: 6, src: insta6, link: "https://www.instagram.com/p/DWRDE--krxu/" },
];

const Gallery: React.FC = () => {
  const { t } = useI18n();
  return (
    <section id="gallery" className="py-16 lg:py-20 bg-surface/75 backdrop-blur-[2px] border-b border-rule">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
            {t("gallery.title")}
          </h2>
          <a
            href="https://www.instagram.com/photopalette_vn/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline shrink-0"
          >
            <span>@photopalette_vn</span>
            <ArrowUpRight size={15} strokeWidth={1.7} />
          </a>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {ITEMS.map((item) => (
            <a
              key={item.id}
              href={item.link}
              target="_blank"
              rel="noreferrer"
              className="group relative overflow-hidden rounded-xl aspect-[4/5] border border-rule bg-subtle block"
            >
              <img
                src={item.src}
                alt={`Bài đăng Instagram Photo Palette ${item.id}`}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Gallery;
