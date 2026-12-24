import React, { useMemo, useState } from "react";
import { Filter, Search, X } from "lucide-react";
import { Frame } from "../types";
import { LAYOUT_TO_FRAME } from "../constants";
import { LayoutType } from "../types";
import { useAdmin } from "../../admin/context/AdminContext";
import { FrameStrip } from "./FrameStrip";

interface FrameSelectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (frame: Frame) => void;
  selectedFrameId: string;
  selectedLayoutId: string;
}

const FrameSelectionModal: React.FC<FrameSelectionModalProps> = ({
  isOpen,
  onClose,
  onSelect,
  selectedFrameId,
  selectedLayoutId,
}) => {
  const { frames } = useAdmin();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedService, setSelectedService] = useState("ALL");

  const targetLayout =
    LAYOUT_TO_FRAME[selectedLayoutId as LayoutType] || selectedLayoutId;

  const categories = useMemo(() => {
    const set = new Set<string>();
    frames.forEach((f) => {
      if (f.layout === targetLayout) set.add(f.category || "GENERAL");
    });
    return ["ALL", ...Array.from(set).sort()];
  }, [frames, targetLayout]);

  const filteredFrames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return frames.filter((frame) => {
      if (frame.layout !== targetLayout) return false;
      if (
        selectedCategory !== "ALL" &&
        (frame.category || "GENERAL") !== selectedCategory
      ) {
        return false;
      }
      if (
        selectedService !== "ALL" &&
        (frame.serviceType || "PHOTOBOOTH") !== selectedService
      ) {
        return false;
      }
      if (q && !frame.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [frames, searchQuery, selectedCategory, selectedService, targetLayout]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Chọn khung ảnh"
    >
      <div
        className="relative bg-surface rounded-2xl w-[920px] max-w-[96vw] h-[640px] max-h-[88vh] flex flex-col border border-rule shadow-xl overflow-hidden animate-zoom-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-rule flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-ink">Chọn khung ảnh</h2>
            <p className="font-mono-meta text-[11px] text-meta">
              layout: {targetLayout} · {filteredFrames.length} mẫu
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng chọn khung"
            onClick={onClose}
            className="p-2 hover:bg-subtle rounded-lg text-muted hover:text-ink transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-rule bg-paper grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="relative sm:col-span-6">
            <Search
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-meta"
            />
            <input
              type="text"
              placeholder="Tìm tên khung..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-surface border border-rule rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <select
            aria-label="Lọc danh mục khung"
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="sm:col-span-3 px-3 py-2 bg-surface border border-rule rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat === "ALL" ? "Tất cả chủ đề" : cat}
              </option>
            ))}
          </select>

          <select
            aria-label="Lọc loại dịch vụ"
            value={selectedService}
            onChange={(e) => setSelectedService(e.target.value)}
            className="sm:col-span-3 px-3 py-2 bg-surface border border-rule rounded-lg text-sm text-ink focus:outline-none focus:border-accent"
          >
            <option value="ALL">Mọi dịch vụ</option>
            <option value="PHOTOBOOTH">Photobooth</option>
            <option value="SELFBOOTH">Selfbooth</option>
          </select>
        </div>

        <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
          {filteredFrames.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredFrames.map((frame) => {
                const selected = selectedFrameId === frame.id;
                return (
                  <button
                    key={frame.id}
                    type="button"
                    onClick={() => {
                      onSelect(frame);
                      onClose();
                    }}
                    className={`flex flex-col items-center justify-between rounded-xl border p-3 gap-3 text-left transition-colors cursor-pointer ${
                      selected
                        ? "border-accent bg-accent-soft"
                        : "border-rule bg-paper hover:border-ink/30"
                    }`}
                  >
                    <div className="h-36 w-full flex items-center justify-center overflow-hidden">
                      <FrameStrip
                        frame={frame}
                        filled={false}
                        size="sm"
                        disableHover
                      />
                    </div>
                    <div className="w-full space-y-0.5">
                      <div className="text-xs font-semibold text-ink truncate">
                        {frame.name}
                      </div>
                      <div className="font-mono-meta text-[10px] text-meta truncate">
                        {frame.layout} · {frame.category || "GENERAL"}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-meta gap-2 py-12">
              <Filter size={32} strokeWidth={1.5} />
              <p className="text-sm">Chưa có khung nào cho layout {targetLayout}.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FrameSelectionModal;
