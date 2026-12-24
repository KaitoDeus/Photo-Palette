import React from "react";
import { useAdmin } from "../../features/admin/context/AdminContext";

const Stats: React.FC = () => {
  const { branches, frames, concepts, stats } = useAdmin();

  const items = [
    { value: String(branches.length), label: "Chi nhánh" },
    { value: String(stats.totalSelfboothBranches || 0), label: "Selfbooth" },
    { value: String(concepts.length), label: "Concept nền" },
    { value: String(frames.length), label: "Mẫu khung" },
  ];

  return (
    <section className="bg-surface/85 backdrop-blur-[2px] border-b border-rule">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-rule">
          {items.map((item, idx) => (
            <div
              key={item.label}
              className={`py-7 px-4 sm:px-6 ${idx % 2 === 1 ? "border-l border-rule lg:border-l-0" : ""}`}
            >
              <div className="font-mono-meta text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
                {item.value}
              </div>
              <div className="text-sm text-muted mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Stats;
