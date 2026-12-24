import React, { useState } from "react";
import {
  Calendar,
  Download,
  LayoutGrid,
  QrCode,
  RefreshCw,
} from "lucide-react";
import Button from "../../../components/common/Button";
import { BoothSignature, FilterPresetId, Frame, LayoutType } from "../types";
import { getFilterPreset } from "../filters";
import {
  exportFinalImage,
  SIGNATURE_COLORS,
  STAMP_PRESETS,
} from "../utils/imageExport";
import { FrameStrip } from "./FrameStrip";
import FrameSelectionModal from "./FrameSelectionModal";
import { QRCodeModal } from "./QRCodeModal";

interface ResultStepProps {
  photos: string[];
  selectedLayout: LayoutType;
  selectedFrame: Frame;
  selectedFilter: FilterPresetId;
  recapVideoUrl?: string | null;
  onRetake: () => void;
  onRetakeShot: (index: number) => void;
  onBooking: () => void;
  onSelectFrame: (frame: Frame) => void;
}

const ResultStep: React.FC<ResultStepProps> = ({
  photos,
  selectedLayout,
  selectedFrame,
  selectedFilter,
  recapVideoUrl,
  onRetake,
  onRetakeShot,
  onBooking,
  onSelectFrame,
}) => {
  const [isQROpen, setIsQROpen] = useState(false);
  const [isFrameModalOpen, setIsFrameModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [signature, setSignature] = useState<BoothSignature>({
    text: "",
    color: "#1C1917",
    stamp: "none",
  });
  const filterPreset = getFilterPreset(selectedFilter);

  const handleDirectDownload = async () => {
    setIsExporting(true);
    try {
      const dataUrl = await exportFinalImage(
        selectedFrame,
        photos,
        filterPreset.cssFilter,
        signature,
      );
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `photo-palette-${selectedFrame.id}-${Date.now()}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadShot = (dataUrl: string, idx: number) => {
    const link = document.createElement("a");
    link.href = dataUrl;
    link.download = `photo-palette-shot-${idx + 1}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 flex flex-col items-center gap-5">
        <div className="bg-surface border border-rule rounded-2xl p-4">
          <FrameStrip
            frame={selectedFrame}
            filled={true}
            photos={photos}
            size="xl"
            filterCss={filterPreset.cssFilter}
            signature={signature}
            disableHover
          />
        </div>

        {/* Individual shots: download raw or retake a single frame */}
        {photos.length > 0 && (
          <div className="w-full max-w-lg space-y-2">
            <div className="text-xs font-medium text-muted">
              Ảnh gốc ({photos.length})
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
              {photos.map((photo, idx) => (
                <div
                  key={idx}
                  className="bg-paper border border-rule rounded-xl p-1.5 space-y-1.5"
                >
                  <div className="aspect-[4/3] rounded-lg overflow-hidden bg-subtle">
                    <img
                      src={photo}
                      alt={`Ảnh gốc ${idx + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-1 px-0.5">
                    <span className="font-mono-meta text-[10px] text-meta">
                      #{idx + 1}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => handleDownloadShot(photo, idx)}
                        aria-label={`Tải ảnh gốc ${idx + 1}`}
                        title="Tải ảnh gốc"
                        className="p-1 rounded hover:bg-surface text-muted hover:text-ink cursor-pointer"
                      >
                        <Download size={12} />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRetakeShot(idx)}
                        aria-label={`Chụp lại ảnh ${idx + 1}`}
                        title="Chụp lại tấm này"
                        className="p-1 rounded hover:bg-surface text-muted hover:text-accent cursor-pointer"
                      >
                        <RefreshCw size={12} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div className="space-y-1.5">
          <h3 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
            Bản chụp của bạn đã xong
          </h3>
          <p className="text-sm text-muted leading-relaxed">
            Thêm chữ ký/sticker hoặc tải ảnh trực tiếp trên máy; mã QR lưu tạm 24 giờ trên server.
          </p>
        </div>

        {/* Post-production: Signature & Stamp */}
        <div className="bg-paper border border-rule rounded-xl p-4 space-y-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">
              Chữ ký / ghi chú ngắn
            </span>
            <input
              type="text"
              maxLength={28}
              value={signature.text}
              onChange={(e) =>
                setSignature((prev) => ({ ...prev, text: e.target.value }))
              }
              placeholder="Ví dụ: Noel 2026"
              className="w-full px-3 py-2 rounded-lg border border-rule bg-surface text-sm text-ink focus:outline-none focus:border-accent"
            />
          </label>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {STAMP_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() =>
                    setSignature((prev) => ({ ...prev, stamp: preset.id }))
                  }
                  className={`px-2.5 py-1 rounded-md text-xs font-medium border transition-colors cursor-pointer ${
                    signature.stamp === preset.id
                      ? "bg-accent text-white border-accent"
                      : "bg-surface text-muted border-rule hover:border-ink/30"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              {SIGNATURE_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Chọn màu mực ${hex}`}
                  onClick={() =>
                    setSignature((prev) => ({ ...prev, color: hex }))
                  }
                  className={`w-5 h-5 rounded-full border cursor-pointer ${
                    signature.color === hex
                      ? "ring-2 ring-offset-1 ring-accent border-accent"
                      : "border-ink/25"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <Button
            size="lg"
            fullWidth
            onClick={handleDirectDownload}
            disabled={isExporting}
          >
            <Download size={17} />
            <span>{isExporting ? "Đang xuất ảnh..." : "Tải ảnh JPG về máy"}</span>
          </Button>

          <Button
            variant="frost"
            size="lg"
            fullWidth
            onClick={() => setIsQROpen(true)}
          >
            <QrCode size={17} />
            <span>Tạo mã QR nhận ảnh &amp; video</span>
          </Button>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => setIsFrameModalOpen(true)}
          >
            <LayoutGrid size={16} />
            <span>Đổi khung ảnh</span>
          </Button>

          <Button variant="outline" fullWidth onClick={onBooking}>
            <Calendar size={16} />
            <span>Đặt lịch chụp tại studio</span>
          </Button>

          <Button variant="ghost" fullWidth onClick={onRetake}>
            <RefreshCw size={15} />
            <span>Chụp lại toàn bộ</span>
          </Button>
        </div>
      </div>

      <QRCodeModal
        isOpen={isQROpen}
        onClose={() => setIsQROpen(false)}
        frame={selectedFrame}
        photos={photos}
        filterCss={filterPreset.cssFilter}
        signature={signature}
        recapVideoUrl={recapVideoUrl}
      />

      <FrameSelectionModal
        isOpen={isFrameModalOpen}
        onClose={() => setIsFrameModalOpen(false)}
        onSelect={onSelectFrame}
        selectedFrameId={selectedFrame.id}
        selectedLayoutId={selectedLayout}
      />
    </div>
  );
};

export default ResultStep;
