import React, { useMemo, useState } from "react";
import { Plus, Search, Trash2, X } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import { Booking, BookingPackageType, BookingStatus } from "../types";
import Button from "../../../components/common/Button";

export const AdminBookingsPage: React.FC = () => {
  const { bookings, branches, addBooking, updateBookingStatus, deleteBooking } =
    useAdmin();

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [error, setError] = useState("");

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState<number>(
    branches[0]?.id || 1,
  );
  const [packageType, setPackageType] =
    useState<BookingPackageType>("LARGE_100K");
  const [bookingDate, setBookingDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [timeSlot, setTimeSlot] = useState("14:00 - 15:00");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bookings.filter((b) => {
      if (statusFilter !== "ALL" && b.status !== statusFilter) return false;
      if (
        q &&
        !`${b.customerName} ${b.customerPhone} ${b.code}`
          .toLowerCase()
          .includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [bookings, searchTerm, statusFilter]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const branch = branches.find((b) => b.id === Number(selectedBranchId));
    const serviceType =
      packageType === "SELFBOOTH_120K" ? "SELFBOOTH" : "PHOTOBOOTH";
    const totalAmount =
      packageType === "SELFBOOTH_120K"
        ? 120000
        : packageType === "LARGE_100K"
          ? 100000
          : 70000;

    const res = await addBooking({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: `${customerPhone.trim().replace(/\s+/g, "")}@customer.palette.vn`,
      branchId: Number(selectedBranchId),
      branchName: branch?.name || "Photo Palette Studio",
      serviceType,
      packageType,
      bookingDate,
      timeSlot,
      status: "CONFIRMED",
      totalAmount,
      notes: notes.trim() || undefined,
    });

    if (!res.ok) {
      setError(res.message || "Không thể tạo lịch đặt.");
      return;
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (b: Booking) => {
    if (window.confirm(`Xóa lịch đặt [${b.code}] của ${b.customerName}?`)) {
      const res = await deleteBooking(b.id);
      if (!res.ok) window.alert(res.message || "Không thể xóa.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-rule rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink">
            Quản lý lịch đặt ({bookings.length})
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Theo dõi cả lịch Photobooth (70k/100k) và Selfbooth (từ 120k).
          </p>
        </div>
        <Button
          size="sm"
          onClick={() => {
            setCustomerName("");
            setCustomerPhone("");
            setNotes("");
            setError("");
            setIsModalOpen(true);
          }}
        >
          <Plus size={15} />
          <span>Tạo lịch tại quầy</span>
        </Button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ["ALL", "Tất cả", bookings.length],
          ["PENDING", "Chờ duyệt", bookings.filter((b) => b.status === "PENDING").length],
          ["CONFIRMED", "Đã xác nhận", bookings.filter((b) => b.status === "CONFIRMED").length],
          ["COMPLETED", "Hoàn thành", bookings.filter((b) => b.status === "COMPLETED").length],
          ["CANCELLED", "Đã hủy", bookings.filter((b) => b.status === "CANCELLED").length],
        ].map(([key, label, count]) => (
          <button
            key={key as string}
            type="button"
            onClick={() => setStatusFilter(key as string)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
              statusFilter === key
                ? "bg-accent text-white border-accent"
                : "bg-surface text-muted border-rule hover:border-accent/40"
            }`}
          >
            {label} <span className="font-mono-meta opacity-80">{count}</span>
          </button>
        ))}
      </div>

      <div className="bg-surface border border-rule rounded-2xl p-4">
        <div className="relative">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-meta"
          />
          <input
            type="text"
            placeholder="Tìm tên khách hàng, số điện thoại hoặc mã PAL-XXXX..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-rule bg-paper text-sm"
          />
        </div>
      </div>

      <div className="bg-surface border border-rule rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-paper border-b border-rule text-meta font-mono-meta">
                <th className="py-3 px-4 font-medium">Mã</th>
                <th className="py-3 px-4 font-medium">Khách hàng</th>
                <th className="py-3 px-4 font-medium">Chi nhánh</th>
                <th className="py-3 px-4 font-medium">Ngày &amp; giờ</th>
                <th className="py-3 px-4 font-medium">Gói</th>
                <th className="py-3 px-4 font-medium">Trạng thái</th>
                <th className="py-3 px-4 text-right font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-paper/60">
                  <td className="py-3 px-4 font-mono-meta font-medium text-ink whitespace-nowrap">
                    {b.code}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-medium text-ink">{b.customerName}</div>
                    <div className="font-mono-meta text-[11px] text-meta">
                      {b.customerPhone}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-muted whitespace-nowrap">
                    {b.branchName.replace("Photo Palette - ", "")}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-mono-meta text-ink">{b.bookingDate}</div>
                    <div className="font-mono-meta text-[11px] text-meta">
                      {b.timeSlot}
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="font-medium text-ink">
                      {b.packageType === "SELFBOOTH_120K"
                        ? "Selfbooth"
                        : b.packageType === "LARGE_100K"
                          ? "Size Lớn"
                          : "Size Nhỏ"}
                    </div>
                    <div className="font-mono-meta text-[11px] text-accent">
                      {b.totalAmount.toLocaleString("vi-VN")} đ
                    </div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <select
                      aria-label={`Trạng thái ${b.code}`}
                      value={b.status}
                      onChange={(e) =>
                        updateBookingStatus(b.id, e.target.value as BookingStatus)
                      }
                      className="px-2.5 py-1 rounded-md border border-rule bg-paper font-mono-meta text-[11px] text-ink whitespace-nowrap cursor-pointer"
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="CONFIRMED">CONFIRMED</option>
                      <option value="COMPLETED">COMPLETED</option>
                      <option value="CANCELLED">CANCELLED</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      aria-label={`Xóa ${b.code}`}
                      onClick={() => handleDelete(b)}
                      className="p-1.5 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-surface border border-rule rounded-2xl max-w-lg w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-rule flex items-center justify-between">
              <h3 className="font-semibold text-base text-ink">
                Tạo lịch tại quầy (Walk-in)
              </h3>
              <button
                type="button"
                aria-label="Đóng"
                onClick={() => setIsModalOpen(false)}
                className="p-1 text-muted hover:text-ink cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Tên khách hàng *</span>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Số điện thoại *</span>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Chi nhánh</span>
                <select
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-surface"
                >
                  {branches.map((br) => (
                    <option key={br.id} value={br.id}>
                      {br.name} ({br.city})
                    </option>
                  ))}
                </select>
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Ngày</span>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Khung giờ</span>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-surface"
                  >
                    <option value="09:30 - 10:30">09:30 - 10:30</option>
                    <option value="14:00 - 15:00">14:00 - 15:00</option>
                    <option value="15:30 - 16:30">15:30 - 16:30</option>
                    <option value="17:00 - 18:00">17:00 - 18:00</option>
                    <option value="19:00 - 20:00">19:00 - 20:00</option>
                  </select>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Gói dịch vụ</span>
                <select
                  value={packageType}
                  onChange={(e) =>
                    setPackageType(e.target.value as BookingPackageType)
                  }
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-surface"
                >
                  <option value="SMALL_70K">Photobooth Size Nhỏ (70.000 đ)</option>
                  <option value="LARGE_100K">Photobooth Size Lớn (100.000 đ)</option>
                  <option value="SELFBOOTH_120K">Selfbooth (từ 120.000 đ)</option>
                </select>
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Ghi chú</span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                />
              </label>

              <div className="flex justify-end gap-2 pt-3 border-t border-rule">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setIsModalOpen(false)}
                >
                  Hủy
                </Button>
                <Button type="submit" size="sm">
                  Tạo lịch đặt
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
