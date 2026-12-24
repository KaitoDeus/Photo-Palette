import React from "react";
import { Check } from "lucide-react";

const Pricing: React.FC = () => {
  const packages = [
    {
      name: "Size Nhỏ",
      price: "70.000",
      unit: "VND",
      features: ["2 kiểu khung 1x4", "2 ảnh in giống nhau", "QR tải ảnh & video recap"],
      accent: false,
    },
    {
      name: "Size Lớn",
      price: "100.000",
      unit: "VND",
      features: ["5 kiểu khung (có 6-cut)", "2 ảnh in giống nhau", "QR tải ảnh & video recap"],
      accent: false,
    },
    {
      name: "Selfbooth",
      price: "Từ 120.000",
      unit: "VND",
      features: [
        "Q1, Q7, Q10 và Cầu Giấy",
        "Concept riêng theo phòng",
        "Khung Selfbooth Retro",
      ],
      accent: true,
    },
  ];

  return (
    <section id="pricing" className="py-16 lg:py-20 bg-surface/75 backdrop-blur-[2px] border-b border-rule">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight mb-8">
          Bảng giá
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {packages.map((pkg) => (
            <div
              key={pkg.name}
              className={`rounded-2xl p-6 border flex flex-col ${
                pkg.accent
                  ? "bg-frost/90 border-frost-border"
                  : "bg-paper border-rule"
              }`}
            >
              <h3 className="text-base font-medium text-muted">{pkg.name}</h3>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="font-mono-meta text-3xl font-semibold text-ink">
                  {pkg.price}
                </span>
                <span className="font-mono-meta text-xs text-meta">
                  {pkg.unit}
                </span>
              </div>

              <ul className="mt-6 pt-5 border-t border-rule space-y-2.5 text-sm text-ink">
                {pkg.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5">
                    <Check
                      size={16}
                      strokeWidth={1.8}
                      className={
                        pkg.accent
                          ? "text-frost-ink shrink-0 mt-0.5"
                          : "text-accent shrink-0 mt-0.5"
                      }
                    />
                    <span className="text-[13px] text-muted">{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Pricing;
