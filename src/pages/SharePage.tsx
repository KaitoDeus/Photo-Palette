import React, { useEffect, useState } from "react";
import {
  Camera,
  Check,
  Clock,
  Download,
  Info,
  MapPin,
  Share2,
  Video,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { API_BASE_URL, api } from "../services/api";

interface ShareData {
  id: string;
  photoData: string;
  videoData?: string | null;
  frameName?: string;
  layout?: string;
  expiresAt?: string;
  createdAt: string;
}

function resolveMediaUrl(url: string): string {
  if (/^(https?:|data:|blob:)/i.test(url)) return url;
  if (API_BASE_URL === "/api") return url;
  return API_BASE_URL.replace(/\/api$/, "") + url;
}

const SharePage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<ShareData | null>(null);
  const [isLoading, setIsLoading] = useState(Boolean(id));
  const [error, setError] = useState<string | null>(
    id ? null : "Không tìm thấy mã chia sẻ.",
  );
  const [copied, setCopied] = useState(false);
  const [isIOS] = useState(
    () =>
      typeof navigator !== "undefined" &&
      (/iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)),
  );

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!id) return;

    let cancelled = false;
    api.shares.get(id).then((res) => {
      if (cancelled) return;
      if (res.success && res.data) {
        setData({
          ...res.data,
          photoData: resolveMediaUrl(res.data.photoData),
          videoData: res.data.videoData
            ? resolveMediaUrl(res.data.videoData)
            : null,
        });
        setError(null);
      } else {
        setError(res.message || "Ảnh hoặc video đã hết hạn sau 24 giờ.");
      }
      setIsLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDownload = (url: string, filename: string) => {
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-paper flex flex-col items-center justify-center p-4 gap-3">
        <div className="w-10 h-10 border-2 border-rule border-t-accent rounded-full animate-spin" />
        <p className="text-sm text-muted">Đang tải ảnh chia sẻ...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-paper flex flex-col items-center justify-center p-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-accent-soft text-accent border border-brand-200 flex items-center justify-center mb-4">
          <Clock size={26} strokeWidth={1.6} />
        </div>
        <h1 className="text-2xl font-semibold text-ink mb-2">
          Liên kết đã hết hạn
        </h1>
        <p className="text-sm text-muted max-w-sm mb-6 leading-relaxed">
          {error || "Ảnh và video chia sẻ được tự động xóa sau 24 giờ."}
        </p>
        <Link
          to="/"
          className="px-5 py-2.5 rounded-lg bg-accent hover:bg-accent-hover text-white text-sm font-medium transition-colors"
        >
          Về trang chủ Photo Palette
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper py-10 px-4 flex flex-col items-center">
      <div className="max-w-md w-full space-y-6">
        <header className="text-center space-y-1.5">
          <h1 className="text-2xl font-semibold text-ink">
            Ảnh của bạn đã sẵn sàng
          </h1>
          <p className="text-xs text-muted font-mono-meta">
            {data.frameName} · {data.layout}
          </p>
        </header>

        {isIOS && (
          <div className="bg-frost border border-frost-border text-frost-ink p-3.5 rounded-xl flex items-start gap-2.5 text-xs leading-relaxed">
            <Info size={16} className="shrink-0 mt-0.5" />
            <p>
              Trên iPhone/iPad, bạn có thể nhấn giữ vào ảnh bên dưới rồi chọn{" "}
              <strong>Lưu vào Ảnh</strong>.
            </p>
          </div>
        )}

        <div className="bg-surface border border-rule rounded-2xl p-4 space-y-4">
          <div className="overflow-hidden rounded-xl bg-subtle">
            <img
              src={data.photoData}
              alt="Ảnh chụp Photo Palette"
              className="w-full h-auto object-contain mx-auto"
            />
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                handleDownload(data.photoData, `photo-palette-${id}.jpg`)
              }
              className="flex-1 py-2.5 px-4 bg-accent hover:bg-accent-hover text-white font-medium text-sm rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download size={16} />
              <span>Lưu ảnh về máy</span>
            </button>
            <button
              type="button"
              onClick={handleCopyLink}
              aria-label="Sao chép liên kết chia sẻ"
              className="py-2.5 px-3.5 bg-paper hover:bg-subtle border border-rule text-ink rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              {copied ? (
                <Check size={16} className="text-pine" />
              ) : (
                <Share2 size={16} />
              )}
            </button>
          </div>
        </div>

        {data.videoData && (
          <div className="bg-surface border border-rule rounded-2xl p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Video size={16} className="text-frost-ink" />
              <span>Video recap hậu trường</span>
            </div>
            <div className="rounded-xl overflow-hidden bg-ink aspect-[4/3]">
              <video
                src={data.videoData}
                controls
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain"
              />
            </div>
            <button
              type="button"
              onClick={() =>
                handleDownload(data.videoData!, `photo-palette-recap-${id}.webm`)
              }
              className="w-full py-2.5 px-4 bg-frost hover:bg-frost-border/60 text-frost-ink border border-frost-border font-medium text-sm rounded-lg inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Download size={16} />
              <span>Lưu video recap</span>
            </button>
          </div>
        )}

        <div className="space-y-2.5">
          <Link
            to="/#photobooth"
            className="w-full py-2.5 px-4 rounded-lg bg-surface border border-rule hover:border-accent/40 text-ink font-medium text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <Camera size={16} className="text-accent" />
            <span>Chụp thêm khung khác</span>
          </Link>
          <Link
            to="/about#locator"
            className="w-full py-2.5 px-4 rounded-lg bg-ink hover:bg-ink/90 text-white font-medium text-sm flex items-center justify-center gap-2 transition-colors"
          >
            <MapPin size={16} />
            <span>Tìm studio gần bạn</span>
          </Link>
        </div>

        <p className="font-mono-meta text-[11px] text-meta text-center">
          photo palette · tự động xóa sau 24 giờ
        </p>
      </div>
    </div>
  );
};

export default SharePage;
