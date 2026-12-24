import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { Frame } from "../features/photobooth/types";
import { useAdmin } from "../features/admin/context/AdminContext";
import { FrameStrip } from "../features/photobooth/components/FrameStrip";

const FrameCard: React.FC<{
  frame: Frame;
  onClick: (filled: boolean) => void;
}> = ({ frame, onClick }) => (
  <div className="bg-surface rounded-2xl p-4 border border-rule hover:border-ink/25 transition-colors flex flex-col h-full">
    <div className="flex justify-center items-end gap-3 h-[176px] mb-4 bg-paper rounded-xl p-3 border border-rule/60">
      <button
        type="button"
        onClick={() => onClick(false)}
        aria-label={`Xem khung gốc ${frame.name}`}
        className="cursor-pointer transition-transform hover:scale-[1.03]"
      >
        <FrameStrip frame={frame} filled={false} size="sm" aspectMode="original" disableHover />
      </button>
      <button
        type="button"
        onClick={() => onClick(true)}
        aria-label={`Xem trước ${frame.name}`}
        className="cursor-pointer transition-transform hover:scale-[1.03]"
      >
        <FrameStrip
          frame={frame}
          filled={true}
          size="sm"
          aspectMode="original"
          imageFit="cover"
          disableHover
        />
      </button>
    </div>

    <div className="flex gap-2 mb-3">
      <button
        type="button"
        onClick={() => onClick(false)}
        className="flex-1 py-1.5 px-2 bg-paper hover:bg-subtle text-ink border border-rule text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
      >
        Khung gốc
      </button>
      <button
        type="button"
        onClick={() => onClick(true)}
        className="flex-1 py-1.5 px-2 bg-accent hover:bg-accent-hover text-white text-xs font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
      >
        Xem trước
      </button>
    </div>

    <div className="mt-auto space-y-1">
      <h3
        className="text-sm font-semibold text-ink leading-snug line-clamp-2"
        title={frame.name}
      >
        {frame.name}
      </h3>
      <div className="flex flex-wrap items-center gap-1.5 font-mono-meta text-[11px] text-meta">
        <span>{frame.layout}</span>
        <span>·</span>
        <span>{frame.category || "GENERAL"}</span>
        {frame.serviceType === "SELFBOOTH" && (
          <span className="px-1.5 py-0.5 rounded bg-frost text-frost-ink">
            selfbooth
          </span>
        )}
        {frame.edition && (
          <span className="px-1.5 py-0.5 rounded bg-accent-soft text-accent">
            {frame.edition.toLowerCase().replace(/_/g, " ")}
          </span>
        )}
      </div>
    </div>
  </div>
);

const FrameLibraryPage: React.FC = () => {
  const { frames } = useAdmin();
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [activeLayout, setActiveLayout] = useState("ALL");
  const [activeService, setActiveService] = useState("ALL");
  const [activeSort, setActiveSort] = useState<"NEW" | "OLD">("NEW");
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [previewFilled, setPreviewFilled] = useState<boolean>(true);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    (frames || []).forEach((f) => set.add(f?.category || "GENERAL"));
    return ["ALL", ...Array.from(set).sort()];
  }, [frames]);

  const sortedFrames = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = (frames || []).filter((frame) => {
      if (!frame) return false;
      const cat = frame.category || "GENERAL";
      if (activeCategory !== "ALL" && cat !== activeCategory) return false;
      if (activeLayout !== "ALL" && frame.layout !== activeLayout) return false;
      if (
        activeService !== "ALL" &&
        (frame.serviceType || "PHOTOBOOTH") !== activeService
      ) {
        return false;
      }
      if (q && !(frame.name || "").toLowerCase().includes(q)) return false;
      return true;
    });
    return activeSort === "NEW" ? [...filtered].reverse() : filtered;
  }, [frames, activeCategory, activeLayout, activeService, searchTerm, activeSort]);

  const handleNext = useCallback(() => {
    setSelectedIndex((prev) =>
      prev !== null && sortedFrames.length > 0
        ? (prev + 1) % sortedFrames.length
        : null,
    );
  }, [sortedFrames.length]);

  const handlePrev = useCallback(() => {
    setSelectedIndex((prev) =>
      prev !== null && sortedFrames.length > 0
        ? (prev - 1 + sortedFrames.length) % sortedFrames.length
        : null,
    );
  }, [sortedFrames.length]);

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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
        <div className="border-b border-rule pb-6">
          <h1 className="text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
            Kho Frame ({sortedFrames.length})
          </h1>
        </div>

        {/* Filter Bar — generous search input width at 1015px */}
        <div className="bg-surface border border-rule rounded-2xl p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
          <div className="relative lg:col-span-4">
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-meta"
            />
            <input
              type="text"
              placeholder="Tìm tên khung ảnh..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-rule bg-surface text-sm text-ink placeholder:text-meta focus:outline-none focus:border-accent"
            />
          </div>

          <select
            aria-label="Lọc theo dịch vụ"
            value={activeService}
            onChange={(e) => setActiveService(e.target.value)}
            className="lg:col-span-2 px-3 py-2.5 rounded-lg border border-rule bg-surface text-sm text-ink focus:outline-none focus:border-accent"
          >
            <option value="ALL">Mọi dịch vụ</option>
            <option value="PHOTOBOOTH">Photobooth</option>
            <option value="SELFBOOTH">Selfbooth</option>
          </select>

          <select
            aria-label="Lọc theo kích thước"
            value={activeLayout}
            onChange={(e) => setActiveLayout(e.target.value)}
            className="lg:col-span-2 px-3 py-2.5 rounded-lg border border-rule bg-surface text-sm text-ink focus:outline-none focus:border-accent"
          >
            <option value="ALL">Mọi layout</option>
            <option value="1x4">1x4 (Dải dọc)</option>
            <option value="2x2">2x2 (Lưới lớn)</option>
            <option value="6-cut">6-cut (Ngang)</option>
            <option value="9-cut">9-cut (Lưới 3x3)</option>
          </select>

          <select
            aria-label="Lọc theo chủ đề"
            value={activeCategory}
            onChange={(e) => setActiveCategory(e.target.value)}
            className="lg:col-span-2 px-3 py-2.5 rounded-lg border border-rule bg-surface text-sm text-ink focus:outline-none focus:border-accent"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "ALL" ? "Mọi chủ đề" : cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Sắp xếp"
            value={activeSort}
            onChange={(e) => setActiveSort(e.target.value as "NEW" | "OLD")}
            className="lg:col-span-2 px-3 py-2.5 rounded-lg border border-rule bg-surface text-sm text-ink focus:outline-none focus:border-accent"
          >
            <option value="NEW">Mới nhất</option>
            <option value="OLD">Cũ nhất</option>
          </select>
        </div>

        {/* Grid */}
        {sortedFrames.length === 0 ? (
          <div className="bg-surface border border-rule rounded-2xl p-12 text-center text-sm text-muted">
            Không tìm thấy khung nào phù hợp.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {sortedFrames.map((frame, index) => (
              <FrameCard
                key={frame.id}
                frame={frame}
                onClick={(filled) => {
                  setSelectedIndex(index);
                  setPreviewFilled(filled);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {selectedIndex !== null && sortedFrames[selectedIndex] && (
        <div
          className="fixed inset-0 z-[100] backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in-bg"
          onClick={() => setSelectedIndex(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Xem khung ${sortedFrames[selectedIndex].name}`}
        >
          <button
            type="button"
            aria-label="Đóng xem khung"
            onClick={() => setSelectedIndex(null)}
            className="absolute top-5 right-5 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full transition-colors z-10 cursor-pointer"
          >
            <X size={22} />
          </button>

          <button
            type="button"
            aria-label="Khung trước"
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-4 md:left-8 text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-colors z-10 cursor-pointer"
          >
            <ChevronLeft size={26} />
          </button>

          <div
            className="flex flex-col items-center gap-3 animate-zoom-in"
            onClick={(e) => e.stopPropagation()}
          >
            <FrameStrip
              frame={sortedFrames[selectedIndex]}
              filled={previewFilled}
              size="lg"
              aspectMode="original"
              imageFit="cover"
              disableHover
            />
            <span className="font-mono-meta text-xs text-white/90 bg-ink/70 px-3 py-1 rounded-md">
              {sortedFrames[selectedIndex].name} ·{" "}
              {sortedFrames[selectedIndex].layout}
            </span>
          </div>

          <button
            type="button"
            aria-label="Khung tiếp theo"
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

export default FrameLibraryPage;
