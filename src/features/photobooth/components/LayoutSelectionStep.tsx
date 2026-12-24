import React, { useState } from "react";
import {
  Aperture,
  ArrowLeft,
  Camera,
  FlipHorizontal2,
  LayoutGrid,
  RefreshCcw,
  Video,
  VideoOff,
} from "lucide-react";
import {
  CountdownDuration,
  FilterPresetId,
  Frame,
  LayoutType,
} from "../types";
import { getLayoutConfig, LAYOUTS } from "../constants";
import { FILTER_PRESETS, getFilterPreset } from "../filters";
import { FrameStrip } from "./FrameStrip";
import FrameSelectionModal from "./FrameSelectionModal";
import Button from "../../../components/common/Button";

interface LayoutSelectionStepProps {
  selectedLayout: LayoutType;
  selectedFrame: Frame;
  selectedFilter: FilterPresetId;
  countDownDuration: CountdownDuration;
  permissionDenied: boolean;
  isCameraActive: boolean;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isMirrored: boolean;
  isRecapEnabled: boolean;
  onSelectLayout: (layout: LayoutType) => void;
  onSelectFrame: (frame: Frame) => void;
  onSelectFilter: (filter: FilterPresetId) => void;
  onSelectCountDown: (duration: CountdownDuration) => void;
  onToggleMirror: () => void;
  onToggleRecap: () => void;
  onStartCamera: () => void;
  onStartCapture: () => void;
  onManualCapture: () => void;
  onAbortCapture: () => void;
  onBack: () => void;
  countDown: number | null;
  photos: string[];
  retakeIndex?: number | null;
  lastPhoto: string | null;
  isCapturing: boolean;
}

const LayoutSelectionStep: React.FC<LayoutSelectionStepProps> = ({
  selectedLayout,
  selectedFrame,
  selectedFilter,
  countDownDuration,
  permissionDenied,
  isCameraActive,
  videoRef,
  isMirrored,
  isRecapEnabled,
  onSelectLayout,
  onSelectFrame,
  onSelectFilter,
  onSelectCountDown,
  onToggleMirror,
  onToggleRecap,
  onStartCamera,
  onStartCapture,
  onManualCapture,
  onAbortCapture,
  onBack,
  countDown,
  photos,
  retakeIndex = null,
  lastPhoto,
  isCapturing,
}) => {
  const [isFrameModalOpen, setIsFrameModalOpen] = useState(false);
  const layoutConfig = getLayoutConfig(selectedLayout);
  const filterPreset = getFilterPreset(selectedFilter);
  const isSquare =
    selectedLayout === "PORTRAIT_2X2" ||
    selectedLayout === "PORTRAIT_1X1" ||
    selectedLayout === "GRID_3X3";

  return (
    <div className="w-full max-w-6xl mx-auto px-4 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          disabled={isCapturing}
          className="inline-flex items-center gap-2 text-sm text-muted hover:text-ink disabled:opacity-40 cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Quay lại</span>
        </button>

        <div className="font-mono-meta text-xs text-muted bg-surface border border-rule px-3 py-1.5 rounded-lg">
          {retakeIndex !== null
            ? `Chụp lại tấm #${retakeIndex + 1} · ${layoutConfig.frameLayout}`
            : `${photos.length}/${layoutConfig.count} ảnh · ${layoutConfig.frameLayout} · ${filterPreset.label}`}
        </div>
      </div>

      {/* Main Split Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Camera / Preview Canvas (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div
            className={`relative w-full mx-auto overflow-hidden rounded-2xl border border-rule bg-ink ${
              isSquare ? "aspect-square max-w-[560px]" : "aspect-[4/3]"
            }`}
          >
            {isCameraActive ? (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`w-full h-full object-cover ${isMirrored ? "-scale-x-100" : ""}`}
                style={{ filter: filterPreset.cssFilter }}
              />
            ) : (
              <div className="w-full h-full bg-paper flex flex-col items-center justify-center p-6 text-center gap-5">
                <FrameStrip
                  frame={selectedFrame}
                  filled={true}
                  size="sm"
                  filterCss={filterPreset.cssFilter}
                  disableHover
                />
                <div className="space-y-1.5 max-w-sm">
                  <p className="text-sm font-medium text-ink">
                    {permissionDenied
                      ? "Không thể truy cập camera trên thiết bị này"
                      : "Xem trước khung & filter trước khi chụp"}
                  </p>
                  <p className="text-xs text-muted leading-relaxed">
                    {permissionDenied
                      ? "Vui lòng cấp quyền camera trong cài đặt trình duyệt rồi thử lại. Bạn vẫn có thể chọn layout, khung và filter bình thường."
                      : "Chọn layout, khung và filter bên cạnh, sau đó bấm Bật camera để bắt đầu chụp."}
                  </p>
                </div>
                <Button size="sm" onClick={onStartCamera}>
                  <Camera size={15} />
                  <span>{permissionDenied ? "Thử lại camera" : "Bật camera"}</span>
                </Button>
              </div>
            )}

            {/* Countdown overlay */}
            {countDown !== null && (
              <div className="absolute top-5 left-1/2 -translate-x-1/2 z-30">
                <div className="w-14 h-14 rounded-full bg-surface/95 border-2 border-accent flex items-center justify-center">
                  <span className="font-mono-meta text-2xl font-semibold text-accent">
                    {countDown}
                  </span>
                </div>
              </div>
            )}

            {/* Mirror toggle */}
            {isCameraActive && !isCapturing && (
              <button
                type="button"
                aria-label="Lật gương camera"
                onClick={onToggleMirror}
                className="absolute top-3 right-3 p-2 rounded-lg bg-surface/90 border border-rule text-ink hover:bg-surface cursor-pointer"
              >
                <FlipHorizontal2 size={17} strokeWidth={1.6} />
              </button>
            )}

            {/* Latest captured thumbnail */}
            {lastPhoto && (
              <div className="absolute right-4 bottom-4 w-24 sm:w-28 bg-surface p-1.5 rounded-lg border border-rule z-20">
                <img
                  src={lastPhoto}
                  alt="Ảnh vừa chụp"
                  className="w-full aspect-[4/3] object-cover rounded"
                />
              </div>
            )}
          </div>

          {/* Shutter Controls */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Button
              variant="secondary"
              disabled={isCapturing}
              onClick={onManualCapture}
            >
              <Camera size={16} />
              <span>Chụp tay</span>
            </Button>

            <Button
              size="lg"
              disabled={isCapturing}
              onClick={onStartCapture}
              className="min-w-[168px]"
            >
              <Aperture size={18} />
              <span>{isCapturing ? "Đang chụp..." : "Chụp tự động"}</span>
            </Button>

            <Button
              variant="secondary"
              disabled={!isCapturing && photos.length === 0}
              onClick={onAbortCapture}
            >
              <RefreshCcw size={16} />
              <span>Chụp lại</span>
            </Button>
          </div>
        </div>

        {/* Configuration Rail (4 cols) */}
        <aside className="lg:col-span-4 bg-surface border border-rule rounded-2xl p-5 space-y-5">
          {/* 1. Layouts */}
          <div className="space-y-2">
            <div className="text-xs font-medium text-muted">Layout</div>
            <div className="grid grid-cols-2 gap-2">
              {LAYOUTS.map((layout) => {
                const active = selectedLayout === layout.id;
                return (
                  <button
                    key={layout.id}
                    type="button"
                    disabled={isCapturing}
                    onClick={() => onSelectLayout(layout.id)}
                    className={`flex items-center gap-2 p-2.5 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-50 ${
                      active
                        ? "border-accent bg-accent-soft text-accent"
                        : "border-rule bg-paper text-ink hover:border-ink/30"
                    }`}
                  >
                    <span className="shrink-0">{layout.icon}</span>
                    <span className="min-w-0">
                      <span className="block text-xs font-medium truncate">
                        {layout.name}
                      </span>
                      <span className="block font-mono-meta text-[10px] opacity-80">
                        {layout.description}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Frame */}
          <div className="space-y-2 pt-4 border-t border-rule">
            <div className="text-xs font-medium text-muted">Khung ảnh</div>
            <div className="flex items-center justify-between gap-3 p-3 rounded-xl bg-paper border border-rule">
              <div className="min-w-0">
                <div className="text-sm font-medium text-ink truncate">
                  {selectedFrame.name}
                </div>
                <div className="font-mono-meta text-[11px] text-meta">
                  {selectedFrame.layout} · {selectedFrame.category || "GENERAL"}
                </div>
              </div>
              <Button
                variant="secondary"
                size="sm"
                disabled={isCapturing}
                onClick={() => setIsFrameModalOpen(true)}
                className="shrink-0"
              >
                <LayoutGrid size={14} />
                <span>Đổi</span>
              </Button>
            </div>
          </div>

          {/* 3. Filter Presets */}
          <div className="space-y-2 pt-4 border-t border-rule">
            <div className="text-xs font-medium text-muted">Filter màu</div>
            <div className="grid grid-cols-5 gap-1.5">
              {FILTER_PRESETS.map((preset) => {
                const active = selectedFilter === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    disabled={isCapturing}
                    onClick={() => onSelectFilter(preset.id)}
                    title={preset.label}
                    className={`flex flex-col items-center gap-1 p-1.5 rounded-lg border transition-colors cursor-pointer disabled:opacity-50 ${
                      active
                        ? "border-accent bg-accent-soft"
                        : "border-rule bg-paper hover:border-ink/30"
                    }`}
                  >
                    <span
                      className="w-6 h-6 rounded-full border border-ink/15"
                      style={{ backgroundColor: preset.swatchHex }}
                    />
                    <span className="text-[10px] font-medium text-ink truncate w-full text-center">
                      {preset.label.split(" ")[0]}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Countdown & Recap */}
          <div className="space-y-3 pt-4 border-t border-rule">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-muted">Đếm ngược</span>
              <div className="flex gap-1">
                {([3, 5, 10] as CountdownDuration[]).map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    disabled={isCapturing}
                    onClick={() => onSelectCountDown(sec)}
                    className={`px-2.5 py-1 rounded-md font-mono-meta text-xs border transition-colors cursor-pointer disabled:opacity-50 ${
                      countDownDuration === sec
                        ? "bg-accent text-white border-accent"
                        : "bg-paper text-muted border-rule hover:border-ink/30"
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              disabled={isCapturing}
              onClick={onToggleRecap}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                isRecapEnabled
                  ? "bg-frost text-frost-ink border-frost-border"
                  : "bg-paper text-muted border-rule"
              }`}
            >
              <span className="inline-flex items-center gap-2">
                {isRecapEnabled ? <Video size={15} /> : <VideoOff size={15} />}
                Quay Video Recap
              </span>
              <span className="font-mono-meta text-[11px]">
                {isRecapEnabled ? "ON" : "OFF"}
              </span>
            </button>
          </div>
        </aside>
      </div>

      <FrameSelectionModal
        isOpen={isFrameModalOpen}
        onClose={() => setIsFrameModalOpen(false)}
        selectedFrameId={selectedFrame.id}
        selectedLayoutId={selectedLayout}
        onSelect={onSelectFrame}
      />
    </div>
  );
};

export default LayoutSelectionStep;
