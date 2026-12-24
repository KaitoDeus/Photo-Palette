import React, { useState } from "react";
import { Star } from "lucide-react";
import { useI18n } from "../../i18n/I18nContext";

const ALL_REVIEWS = [
  {
    name: "Khanh Lưu Phát Anh",
    role: "Khách hàng",
    branch: "Quận 7, TP.HCM",
    text: "Màu ảnh rõ nét, phòng overhead ảnh form nhỏ giá hợp lý nên rất hay ghé lại.",
    rating: 5,
  },
  {
    name: "Khánh Đắc",
    role: "Khách hàng",
    branch: "Quận 7, TP.HCM",
    text: "Mùa lễ hay có ưu đãi và bao ảnh xinh, nhân viên hỗ trợ rất nhiệt tình.",
    rating: 5,
  },
  {
    name: "Nguyễn Xuân Quỳnh",
    role: "Sinh viên",
    branch: "Quận 7, TP.HCM",
    text: "Trải nghiệm chụp thoải mái, nhiều phụ kiện sạch sẽ và dễ phối đồ.",
    rating: 5,
  },
  {
    name: "Mira Harrison",
    role: "Du khách",
    branch: "Quận 10, TP.HCM",
    text: "Great picture quality and friendly staff. Easy recommendation for anyone visiting HCMC.",
    rating: 5,
  },
  {
    name: "Kim Hương",
    role: "Khách hàng",
    branch: "Tân Phú, TP.HCM",
    text: "Chi nhánh rộng, nhiều phòng chụp khác nhau, có gương và máy làm tóc đầy đủ.",
    rating: 5,
  },
  {
    name: "Minhhoi Nguyen",
    role: "Khách hàng",
    branch: "Cầu Giấy, Hà Nội",
    text: "Phòng chụp sáng đẹp, màu da lên tự nhiên và nhân viên hướng dẫn nhanh.",
    rating: 5,
  },
];

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

const Testimonials: React.FC = () => {
  const { t } = useI18n();
  const [displayedReviews] = useState(() => ALL_REVIEWS.slice(0, 3));

  return (
    <section id="testimonials" className="py-16 lg:py-20 bg-transparent border-b border-rule">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight mb-8">
          {t("testimonials.title")}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {displayedReviews.map((review) => (
            <div
              key={review.name}
              className="bg-surface p-6 rounded-2xl border border-rule flex flex-col justify-between gap-6"
            >
              <div className="space-y-4">
                <div className="flex gap-1" aria-label={`${review.rating} sao`}>
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star
                      key={i}
                      size={14}
                      className="text-accent fill-accent"
                    />
                  ))}
                </div>
                <p className="text-sm text-ink leading-relaxed">
                  &ldquo;{review.text}&rdquo;
                </p>
              </div>
              <div className="flex items-center gap-3 pt-4 border-t border-rule">
                <div
                  aria-hidden="true"
                  className="w-10 h-10 rounded-full bg-accent-soft text-accent border border-brand-200 flex items-center justify-center text-xs font-semibold"
                >
                  {getInitials(review.name)}
                </div>
                <div className="min-w-0">
                  <div className="font-medium text-ink text-sm truncate">
                    {review.name}
                  </div>
                  <div className="text-xs text-meta truncate">
                    {review.branch}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
