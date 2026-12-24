import React, { useState } from "react";
import {
  Calendar,
  Download,
  LayoutGrid,
  QrCode,
  RefreshCw,
} from "lucide-react";
import Button from "../../../components/common/Button";
import { FilterPresetId, Frame, LayoutType } from "../types";
import { getFilterPreset } from "../filters";
import { exportFinalImage } from "../utils/imageExport";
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
  onBooking,
  onSelectFrame,
}) => {
  const [isQROpen, setIsQROpen] = useState(false);
  const [isFrameModalOpen, setIsFrameModalOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const filterPreset = getFilterPreset(selectedFilter);

  const handleDirectDownload = async () => {
    setIsExporting(true);
    try {
      const dataUrl = await exportFinalImage(
        selectedFrame,
        photos,
        filterPreset.cssFilter,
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

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7 flex justify-center">
        <div className="bg-surface border border-rule rounded-2xl p-4">
          <FrameStrip
            frame={selectedFrame}
            filled={true}
            photos={photos}
            size="xl"
            filterCss={filterPreset.cssFilter}
            disableHover
          />
        </div>
      </div>

      <div className="lg:col-span-5 space-y-5">
        <div className="space-y-2">
          <span className="font-mono-meta text-xs text-accent">
            /session complete/ · {selectedFrame.layout} · {filterPreset.tag}
          </span>
          <h3 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight">
            Bản chụp của bạn đã xong
          </h3>
          <p className="text-sm text-muted leading-relaxed">
            Bạn có thể tải ảnh trực tiếp trên máy (không tải lên server), hoặc
            tạo mã QR tạm thời 24 giờ để lưu cả ảnh và video recap về điện
            thoại.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <Button size="lg" fullWidth onClick={handleDirectDownload} disabled={isExporting}>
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
            <span>Chụp lại</span>
          </Button>
        </div>
      </div>

      <QRCodeModal
        isOpen={isQROpen}
        onClose={() => setIsQROpen(false)}
        frame={selectedFrame}
        photos={photos}
        filterCss={filterPreset.cssFilter}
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
