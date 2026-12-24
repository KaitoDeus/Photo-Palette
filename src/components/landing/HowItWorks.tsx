import React from "react";
import { Calendar, Camera, Image as ImageIcon } from "lucide-react";

const HowItWorks: React.FC = () => {
  const steps = [
    {
      num: "01",
      icon: <Calendar size={20} strokeWidth={1.6} />,
      title: "Chọn studio & dịch vụ",
      text: "Lọc chi nhánh, concept phòng hoặc dịch vụ Selfbooth.",
    },
    {
      num: "02",
      icon: <Camera size={20} strokeWidth={1.6} />,
      title: "Tạo dáng tự do",
      text: "Miễn phí phụ kiện và máy làm tóc tại phòng chụp.",
    },
    {
      num: "03",
      icon: <ImageIcon size={20} strokeWidth={1.6} />,
      title: "In ảnh & quét QR",
      text: "Nhận bản in ngay và tải video recap qua mã QR.",
    },
  ];

  return (
    <section className="py-16 lg:py-20 bg-transparent border-b border-rule">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl sm:text-3xl font-semibold text-ink tracking-tight mb-8">
          Quy trình trải nghiệm
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-rule divide-y md:divide-y-0 md:divide-x divide-rule">
          {steps.map((step) => (
            <div key={step.num} className="py-8 md:px-6 first:md:pl-0 last:md:pr-0 space-y-3">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-lg bg-surface border border-rule text-accent flex items-center justify-center">
                  {step.icon}
                </div>
                <span className="font-mono-meta text-xs text-meta">
                  {step.num}
                </span>
              </div>
              <h3 className="text-base font-semibold text-ink">{step.title}</h3>
              <p className="text-sm text-muted leading-relaxed">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;
