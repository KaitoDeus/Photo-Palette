import React, { useEffect, useState } from "react";
import { Info, Scale, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

const DisclaimerModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isChecked, setIsChecked] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const hasSeen = localStorage.getItem("has_seen_disclaimer");
    const isReadingPolicy = location.pathname === "/privacy";
    const isAtHome = location.pathname === "/";

    const timer = window.setTimeout(() => {
      if (!hasSeen) {
        if (isReadingPolicy) {
          setIsOpen(false);
        } else if (!isAtHome) {
          navigate("/", { replace: true });
          setIsOpen(true);
        } else {
          setIsOpen(true);
        }
      } else {
        setIsOpen(false);
      }
    }, 0);

    return () => window.clearTimeout(timer);
  }, [location.pathname, navigate]);

  const handleClose = () => {
    localStorage.setItem("has_seen_disclaimer", "true");
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs">
      <div
        className="bg-surface rounded-2xl shadow-xl w-full max-w-lg overflow-hidden border border-rule flex flex-col max-h-[90vh] animate-slide-up"
        role="dialog"
        aria-modal="true"
        aria-labelledby="disclaimer-title"
      >
        <div className="px-6 py-4 border-b border-rule flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-accent-soft text-accent flex items-center justify-center shrink-0">
            <Scale size={18} strokeWidth={1.6} />
          </div>
          <div>
            <h2
              id="disclaimer-title"
              className="text-base font-semibold text-ink"
            >
              Thông báo pháp lý
            </h2>
            <p className="text-xs text-meta">
              Photo Palette · Season 2
            </p>
          </div>
        </div>

        <div className="overflow-y-auto flex-1 min-h-0 custom-scrollbar px-6 py-5 space-y-4 text-sm text-muted leading-relaxed">
          <p>
            Chào mừng bạn đến với <strong className="text-ink">Photo Palette</strong>.
            Đây là dự án cá nhân được phát triển với mục đích{" "}
            <strong className="text-ink">học tập và nghiên cứu</strong>, hoạt động phi lợi nhuận.
          </p>

          <div className="bg-frost border border-frost-border text-frost-ink p-4 rounded-xl flex gap-3 text-[13px]">
            <Info size={16} strokeWidth={1.7} className="shrink-0 mt-0.5" />
            <p>
              Ảnh chụp trực tuyến được xử lý trực tiếp trên trình duyệt. Dữ liệu chỉ
              tải tạm lên máy chủ khi bạn chủ động bấm{" "}
              <strong>Tạo mã QR chia sẻ</strong> và sẽ tự động xóa sau{" "}
              <strong>24 giờ</strong>.
            </p>
          </div>

          <p className="text-xs text-meta">
            Mọi hình ảnh mẫu trên website chỉ mang tính minh họa giao diện.
          </p>

          <label className="flex items-center gap-3 cursor-pointer p-3 bg-paper border border-rule rounded-xl hover:border-accent/40 transition-colors">
            <input
              type="checkbox"
              className="w-4 h-4 accent-[#8B1E28] rounded cursor-pointer shrink-0"
              checked={isChecked}
              onChange={(e) => setIsChecked(e.target.checked)}
            />
            <span className="text-[13px] font-medium text-ink select-none">
              Tôi đã đọc và đồng ý với nội dung trên
            </span>
          </label>
        </div>

        <div className="px-6 py-4 bg-paper border-t border-rule flex flex-col sm:flex-row gap-3 justify-between items-center">
          <Link
            to="/privacy?mode=read"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-medium text-accent hover:underline whitespace-nowrap"
          >
            Xem chính sách chi tiết →
          </Link>
          <button
            type="button"
            onClick={handleClose}
            disabled={!isChecked}
            className="w-full sm:w-auto px-5 py-2.5 rounded-lg text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors bg-accent hover:bg-accent-hover text-white disabled:bg-rule disabled:text-meta disabled:cursor-not-allowed cursor-pointer"
          >
            <ShieldCheck size={16} strokeWidth={1.7} />
            <span>Đồng ý và tiếp tục</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DisclaimerModal;
