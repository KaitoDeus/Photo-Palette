import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

import img1 from "../assets/examples/1.webp";
import img2 from "../assets/examples/2.webp";
import img3 from "../assets/examples/3.webp";
import img4 from "../assets/examples/4.webp";
import img5 from "../assets/examples/5.webp";
import img6 from "../assets/examples/6.webp";
import img7 from "../assets/examples/7.webp";
import img8 from "../assets/examples/8.webp";
import img9 from "../assets/examples/9.webp";
import img10 from "../assets/examples/10.webp";
import img11 from "../assets/examples/11.webp";
import img12 from "../assets/examples/12.webp";
import img13 from "../assets/examples/13.webp";
import img14 from "../assets/examples/14.webp";
import img15 from "../assets/examples/15.webp";
import img16 from "../assets/examples/16.webp";
import img17 from "../assets/examples/17.webp";
import img18 from "../assets/examples/18.webp";
import img19 from "../assets/examples/19.webp";
import img20 from "../assets/examples/20.webp";
import img21 from "../assets/examples/21.webp";
import img22 from "../assets/examples/22.webp";
import img23 from "../assets/examples/23.webp";
import img24 from "../assets/examples/24.webp";

const MOMENTS = [
  img1, img2, img3, img4, img5, img6, img7, img8,
  img9, img10, img11, img12, img13, img14, img15, img16,
  img17, img18, img19, img20, img21, img22, img23, img24,
].map((url, idx) => ({ id: idx + 1, url }));

const GalleryPage: React.FC = () => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev !== null ? (prev + 1) % MOMENTS.length : null,
    );
  }, []);

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev !== null ? (prev - 1 + MOMENTS.length) % MOMENTS.length : null,
    );
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (selectedIndex === null) return;
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "Escape") setSelectedIndex(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, handleNext, handlePrev]);

  return (
    <div className="bg-paper min-h-screen py-12 lg:py-16">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 space-y-10">
        <div className="border-b border-rule pb-6">
          <h1 className="text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
            Bộ sưu tập ({MOMENTS.length})
          </h1>
        </div>

        <div className="columns-2 md:columns-4 lg:columns-6 gap-4 space-y-4">
          {MOMENTS.map((moment, index) => (
            <button
              key={moment.id}
              type="button"
              onClick={() => setSelectedIndex(index)}
              aria-label={`Mở ảnh mẫu ${moment.id}`}
              className="break-inside-avoid block w-full overflow-hidden rounded-xl border border-rule bg-surface cursor-pointer group"
            >
              <img
                src={moment.url}
                alt={`Ảnh mẫu Photo Palette ${moment.id}`}
                loading="lazy"
                decoding="async"
                className="w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </button>
          ))}
        </div>
      </div>

      {selectedIndex !== null && (
        <div
          className="fixed inset-0 z-[100] backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-bg"
          onClick={() => setSelectedIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Xem ảnh mẫu ${selectedIndex + 1}`}
        >
          <button
            type="button"
            aria-label="Đóng xem ảnh"
            onClick={() => setSelectedIndex(null)}
            className="absolute top-5 right-5 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors z-10 cursor-pointer"
          >
            <X size={22} />
          </button>

          <button
            type="button"
            aria-label="Ảnh trước"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-4 md:left-8 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-colors z-10 cursor-pointer"
          >
            <ChevronLeft size={26} />
          </button>

          <div
            className="relative max-w-full max-h-full flex flex-col items-center gap-2 animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={MOMENTS[selectedIndex].url}
              alt={`Ảnh mẫu Photo Palette ${selectedIndex + 1}`}
              loading="eager"
              decoding="async"
              className="max-h-[84vh] max-w-[90vw] object-contain rounded-lg select-none"
            />
            <span className="font-mono-meta text-xs text-white/85">
              {selectedIndex + 1} / {MOMENTS.length}
            </span>
          </div>

          <button
            type="button"
            aria-label="Ảnh tiếp theo"
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-4 md:right-8 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-colors z-10 cursor-pointer"
          >
            <ChevronRight size={26} />
          </button>
        </div>
      )}
    </div>
  );
};

export default GalleryPage;
