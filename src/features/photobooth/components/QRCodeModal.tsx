import React, { useEffect, useState } from "react";
import QRCode from "qrcode";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  ShieldCheck,
  Video,
  X,
} from "lucide-react";
import { Frame, BoothSignature } from "../types";
import { exportFinalImage } from "../utils/imageExport";
import { api } from "../../../services/api";

interface QRCodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  frame: Frame;
  photos: string[];
  filterCss?: string;
  signature?: BoothSignature;
  recapVideoUrl?: string | null;
}

export const QRCodeModal: React.FC<QRCodeModalProps> = ({
  isOpen,
  onClose,
  frame,
  photos,
  filterCss,
  signature,
  recapVideoUrl,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState("");
  const [shareUrl, setShareUrl] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [exportedImage, setExportedImage] = useState<string | null>(null);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);

  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setIsLoading(true);
      setError("");
      setQrDataUrl("");
    }
  }

  const publicOrigin = (
    import.meta.env.VITE_PUBLIC_SHARE_URL || window.location.origin
  )
    .trim()
    .replace(/\/+$/, "");
  const isLocalHostUrl = /\/\/(localhost|127\.0\.0\.1)(:|\/|$)/i.test(publicOrigin);

  useEffect(() => {
    if (!isOpen) return;

    let cancelled = false;

    const createShare = async () => {
      try {
        const photoData = await exportFinalImage(
          frame,
          photos,
          filterCss,
          signature,
        );
        if (cancelled) return;
        setExportedImage(photoData);

        let videoData: string | null = null;
        if (recapVideoUrl) {
          try {
            const blob = await (await fetch(recapVideoUrl)).blob();
            if (blob.size < 18 * 1024 * 1024) {
              videoData = await new Promise<string>((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => resolve(String(reader.result));
                reader.onerror = reject;
                reader.readAsDataURL(blob);
              });
            }
          } catch {
            // Skip recap video upload if conversion fails
          }
        }

        const res = await api.shares.create({
          photoData,
          videoData,
          frameName: frame.name,
          layout: frame.layout,
        });

        if (cancelled) return;

        const sid = res.shareId || res.data?.shareId;
        if (!res.success || !sid) {
          setError(
            res.message ||
              "Không thể tạo mã QR chia sẻ (vui lòng kiểm tra máy chủ API).",
          );
          setIsLoading(false);
          return;
        }

        const fullShareUrl = `${publicOrigin}/share/${sid}`;
        setShareUrl(fullShareUrl);

        const dataUrl = await QRCode.toDataURL(fullShareUrl, {
          width: 260,
          margin: 2,
          color: { dark: "#8B1E28", light: "#FFFFFF" },
          errorCorrectionLevel: "M",
        });

        if (!cancelled) {
          setQrDataUrl(dataUrl);
          setIsLoading(false);
        }
      } catch {
        if (!cancelled) {
          setError("Có lỗi xảy ra khi xuất ảnh hoặc tạo mã QR.");
          setIsLoading(false);
        }
      }
    };

    createShare();
    return () => {
      cancelled = true;
    };
  }, [isOpen, frame, photos, filterCss, signature, recapVideoUrl, publicOrigin]);

  const handleCopy = async () => {
    if (!shareUrl) return;
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = (href: string, filename: string) => {
    const a = document.createElement("a");
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-ink/70 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Mã QR tải ảnh và video"
    >
      <div
        className="relative bg-surface border border-rule rounded-2xl p-6 max-w-md w-full shadow-xl space-y-4 animate-zoom-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <span className="font-mono-meta text-[11px] text-accent">
              /qr share · ttl 24h/
            </span>
            <h3 className="text-lg font-semibold text-ink mt-0.5">
              Lưu ảnh &amp; video về điện thoại
            </h3>
          </div>
          <button
            type="button"
            aria-label="Đóng mã QR"
            onClick={onClose}
            className="p-1.5 rounded-lg text-muted hover:bg-subtle hover:text-ink cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {isLocalHostUrl && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex gap-2 leading-relaxed">
            <AlertCircle size={15} className="shrink-0 mt-0.5" />
            <span>
              Đang dùng URL <code>localhost</code>. Để quét từ điện thoại, hãy
              cấu hình <code>VITE_PUBLIC_SHARE_URL</code> sang IP LAN hoặc tên
              miền public.
            </span>
          </div>
        )}

        <div className="bg-paper border border-rule rounded-xl p-5 flex flex-col items-center justify-center min-h-[250px]">
          {isLoading ? (
            <div className="flex flex-col items-center gap-2 text-muted text-xs">
              <Loader2 size={24} className="text-accent animate-spin" />
              <span>Đang tải tệp tạm lên server và sinh mã QR...</span>
            </div>
          ) : error ? (
            <div className="text-center space-y-2 text-xs text-red-700">
              <AlertCircle size={24} className="mx-auto" />
              <p>{error}</p>
            </div>
          ) : (
            <div className="bg-white p-3 rounded-xl border border-rule">
              <img
                src={qrDataUrl}
                alt="Mã QR tải ảnh Photo Palette"
                className="w-[200px] h-[200px] block"
              />
            </div>
          )}
        </div>

        <div className="flex items-center justify-center gap-1.5 text-[11px] text-meta">
          <ShieldCheck size={14} className="text-pine" />
          <span>Tự động xóa khỏi máy chủ sau 24 giờ</span>
        </div>

        <div className="space-y-2">
          {shareUrl && !error && (
            <>
              <button
                type="button"
                onClick={handleCopy}
                className="w-full py-2.5 px-4 rounded-lg border border-rule bg-paper hover:bg-subtle text-ink text-xs font-medium inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? <Check size={15} className="text-pine" /> : <Copy size={15} />}
                <span>{copied ? "Đã sao chép liên kết" : "Sao chép link chia sẻ"}</span>
              </button>
              <a
                href={shareUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium inline-flex items-center justify-center gap-2"
              >
                <ExternalLink size={14} />
                <span>Mở trang tải ảnh</span>
              </a>
            </>
          )}

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-rule">
            <button
              type="button"
              disabled={!exportedImage}
              onClick={() =>
                exportedImage &&
                handleDownload(exportedImage, `photo-palette-${Date.now()}.jpg`)
              }
              className="py-2 px-3 rounded-lg bg-paper border border-rule hover:bg-subtle text-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-40 cursor-pointer"
            >
              <Download size={14} />
              <span>Tải JPG</span>
            </button>
            <button
              type="button"
              disabled={!recapVideoUrl}
              onClick={() =>
                recapVideoUrl &&
                handleDownload(recapVideoUrl, `photo-palette-recap-${Date.now()}.webm`)
              }
              className="py-2 px-3 rounded-lg bg-frost border border-frost-border text-frost-ink text-xs font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <Video size={14} />
              <span>Tải Video</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
