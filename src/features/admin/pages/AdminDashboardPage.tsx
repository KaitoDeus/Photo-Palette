import React, { useMemo } from "react";
import { ArrowUpRight, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";

export const AdminDashboardPage: React.FC = () => {
  const { frames, branches, concepts, campaigns, bookings, stats, updateBookingStatus } =
    useAdmin();

  const categoryStats = useMemo(() => {
    const counts: Record<string, number> = {};
    frames.forEach((f) => {
      const cat = f.category || "GENERAL";
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [frames]);

  const recentBookings = bookings.slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Header row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-rule pb-6">
        <div>
          <span className="font-mono-meta text-xs text-accent">
            (overview) · season 2
          </span>
          <h2 className="text-2xl font-semibold text-ink tracking-tight mt-0.5">
            Tổng quan vận hành
          </h2>
          <p className="text-sm text-muted mt-1">
            {branches.length} chi nhánh ({stats.totalSelfboothBranches || 0}{" "}
            Selfbooth, {stats.totalPlusBranches || 0} Photo Palette+) ·{" "}
            {concepts.length} concept · {campaigns.filter((c) => c.isActive).length}{" "}
            chiến dịch đang bật.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/admin/frames"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent hover:bg-accent-hover text-white text-xs font-medium transition-colors"
          >
            <Plus size={14} /> Thêm khung
          </Link>
          <Link
            to="/admin/campaigns"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-surface hover:bg-subtle border border-rule text-ink text-xs font-medium transition-colors"
          >
            <Plus size={14} /> Thêm chiến dịch
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Khung ảnh", value: stats.totalFrames, meta: `chủ đề hot: ${stats.popularCategory}`, to: "/admin/frames" },
          { label: "Chi nhánh", value: stats.totalBranches, meta: `${stats.totalSelfboothBranches || 0} Selfbooth · ${stats.totalPlusBranches || 0} Plus`, to: "/admin/branches" },
          { label: "Lịch đặt chụp", value: stats.totalBookings, meta: `${stats.todayBookings} lịch hôm nay`, to: "/admin/bookings" },
          { label: "Doanh thu ước tính", value: `${stats.estimatedRevenue.toLocaleString("vi-VN")} đ`, meta: "CONFIRMED + COMPLETED", to: "/admin/bookings" },
        ].map((kpi) => (
          <Link
            key={kpi.label}
            to={kpi.to}
            className="bg-surface border border-rule hover:border-accent/40 rounded-xl p-5 space-y-2 transition-colors"
          >
            <div className="flex items-center justify-between text-xs text-muted">
              <span>{kpi.label}</span>
              <ArrowUpRight size={14} className="text-meta" />
            </div>
            <div className="font-mono-meta text-2xl font-semibold text-ink">
              {kpi.value}
            </div>
            <div className="font-mono-meta text-[11px] text-meta truncate">
              {kpi.meta}
            </div>
          </Link>
        ))}
      </div>

      {/* Split panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Category distribution */}
        <div className="lg:col-span-4 bg-surface border border-rule rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">Phân bổ chủ đề khung</h3>
            <span className="font-mono-meta text-xs text-meta">
              {categoryStats.length} nhóm
            </span>
          </div>
          <div className="space-y-3">
            {categoryStats.map((cat) => {
              const pct = frames.length
                ? Math.round((cat.count / frames.length) * 100)
                : 0;
              return (
                <div key={cat.name} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-ink font-medium">{cat.name}</span>
                    <span className="font-mono-meta text-meta">
                      {cat.count} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full bg-subtle rounded-full overflow-hidden">
                    <div
                      className="h-full bg-accent rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent bookings */}
        <div className="lg:col-span-8 bg-surface border border-rule rounded-2xl p-5 space-y-4 overflow-hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-ink">Lịch đặt gần đây</h3>
            <Link
              to="/admin/bookings"
              className="text-xs font-medium text-accent hover:underline"
            >
              Xem tất cả →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-rule text-meta font-mono-meta">
                  <th className="pb-2.5 pr-3 font-medium">Mã</th>
                  <th className="pb-2.5 pr-3 font-medium">Khách hàng</th>
                  <th className="pb-2.5 pr-3 font-medium">Chi nhánh</th>
                  <th className="pb-2.5 pr-3 font-medium">Dịch vụ</th>
                  <th className="pb-2.5 pr-3 font-medium">Trạng thái</th>
                  <th className="pb-2.5 text-right font-medium">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {recentBookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3 pr-3 font-mono-meta font-medium text-ink whitespace-nowrap">
                      {b.code}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="font-medium text-ink">{b.customerName}</div>
                      <div className="font-mono-meta text-[11px] text-meta">
                        {b.customerPhone}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-muted">
                      {b.branchName.replace("Photo Palette - ", "")}
                    </td>
                    <td className="py-3 pr-3 font-mono-meta text-[11px]">
                      <span
                        className={`px-1.5 py-0.5 rounded whitespace-nowrap ${
                          b.serviceType === "SELFBOOTH"
                            ? "bg-frost text-frost-ink"
                            : "bg-subtle text-muted"
                        }`}
                      >
                        {b.serviceType || "PHOTOBOOTH"}
                      </span>
                    </td>
                    <td className="py-3 pr-3 whitespace-nowrap font-mono-meta text-[11px] text-ink">
                      {b.status}
                    </td>
                    <td className="py-3 text-right whitespace-nowrap">
                      {b.status === "PENDING" ? (
                        <button
                          type="button"
                          onClick={() => updateBookingStatus(b.id, "CONFIRMED")}
                          className="text-xs font-medium text-accent hover:underline cursor-pointer"
                        >
                          Xác nhận
                        </button>
                      ) : (
                        <span className="text-meta">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
