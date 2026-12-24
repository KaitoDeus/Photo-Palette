import React, { useEffect, useMemo, useState } from "react";
import { CheckCircle2, MapPin, X } from "lucide-react";
import Button from "../../../components/common/Button";
import { useAdmin } from "../../admin/context/AdminContext";
import { BookingPackageType } from "../../admin/types";
import { api } from "../../../services/api";

const TIME_SLOTS = [
  "09:30 - 10:30",
  "10:30 - 11:30",
  "13:00 - 14:00",
  "14:00 - 15:00",
  "15:30 - 16:30",
  "17:00 - 18:00",
  "19:00 - 20:00",
  "20:30 - 21:30",
];

interface CustomerBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultBranchId?: number;
}

export const CustomerBookingModal: React.FC<CustomerBookingModalProps> = ({
  isOpen,
  onClose,
  defaultBranchId,
}) => {
  const { branches, addBooking } = useAdmin();

  const [step, setStep] = useState<"FORM" | "SUCCESS">("FORM");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState<number>(
    defaultBranchId || branches[0]?.id || 1,
  );
  const [packageType, setPackageType] =
    useState<BookingPackageType>("LARGE_100K");
  const [bookingDate, setBookingDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split("T")[0];
  });
  const [timeSlot, setTimeSlot] = useState("14:00 - 15:00");
  const [notes, setNotes] = useState("");
  const [createdCode, setCreatedCode] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [slotCapacity, setSlotCapacity] = useState(3);
  const [bookedBySlot, setBookedBySlot] = useState<Record<string, number>>({});

  useEffect(() => {
    if (!isOpen || !selectedBranchId || !bookingDate) return;
    let cancelled = false;
    api.bookings.availability(Number(selectedBranchId), bookingDate).then((res) => {
      if (cancelled) return;
      if (res.success && res.data) {
        setSlotCapacity(res.data.capacity);
        setBookedBySlot(res.data.bookedBySlot || {});
      }
    });
    return () => {
      cancelled = true;
    };
  }, [isOpen, selectedBranchId, bookingDate]);

  const [prevDefaultBranchId, setPrevDefaultBranchId] = useState(defaultBranchId);
  if (defaultBranchId !== prevDefaultBranchId) {
    setPrevDefaultBranchId(defaultBranchId);
    if (defaultBranchId) {
      setSelectedBranchId(defaultBranchId);
    }
  }

  const selectedBranch = useMemo(
    () => branches.find((b) => b.id === Number(selectedBranchId)),
    [branches, selectedBranchId],
  );

  const effectivePackageType: BookingPackageType = packageType;

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!customerName.trim() || !customerPhone.trim()) {
      setError("Vui lòng nhập họ tên và số điện thoại.");
      return;
    }

    setIsSubmitting(true);
    const serviceType = "PHOTOBOOTH";
    const totalAmount =
      effectivePackageType === "NINE_CUT_150K"
        ? 150000
        : effectivePackageType === "LARGE_100K"
          ? 100000
          : 70000;

    const result = await addBooking({
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: `${customerPhone.trim().replace(/\s+/g, "")}@customer.palette.vn`,
      branchId: Number(selectedBranchId),
      branchName: selectedBranch?.name || "Photo Palette Studio",
      serviceType,
      packageType: effectivePackageType,
      bookingDate,
      timeSlot,
      status: "PENDING",
      totalAmount,
      notes: notes.trim() || undefined,
    });

    setIsSubmitting(false);
    if (!result.ok || !result.data) {
      setError(result.message || "Không thể tạo lịch đặt. Vui lòng thử lại.");
      return;
    }

    setCreatedCode(result.data.code);
    setStep("SUCCESS");
  };

  const handleClose = () => {
    setStep("FORM");
    setError("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-ink/60 backdrop-blur-xs"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Đặt lịch chụp tại studio"
    >
      <div
        className="bg-surface border border-rule rounded-2xl shadow-xl max-w-lg w-full overflow-hidden flex flex-col max-h-[90vh] animate-zoom-in"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-rule flex items-center justify-between">
          <div>
            <h3 className="text-base font-semibold text-ink">
              Đặt lịch chụp studio
            </h3>
            <p className="font-mono-meta text-[11px] text-meta">
              {branches.length} chi nhánh · photobooth &amp; selfbooth
            </p>
          </div>
          <button
            type="button"
            aria-label="Đóng đặt lịch"
            onClick={handleClose}
            className="p-1.5 rounded-lg text-muted hover:bg-subtle hover:text-ink cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="overflow-y-auto flex-1 p-6 custom-scrollbar">
          {step === "FORM" ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-muted mb-1.5">
                  Chi nhánh studio ({branches.length} cơ sở)
                </label>
                <select
                  value={selectedBranchId}
                  onChange={(e) => setSelectedBranchId(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-lg border border-rule text-sm text-ink bg-surface focus:outline-none focus:border-accent"
                >
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                      {b.tier === "PLUS" ? " (+)" : ""}
                      {b.serviceTypes?.includes("SELFBOOTH")
                        ? " [Selfbooth]"
                        : ""}{" "}
                      — {b.city}
                    </option>
                  ))}
                </select>
                {selectedBranch && (
                  <p className="text-xs text-meta mt-1.5 flex items-center gap-1">
                    <MapPin size={12} className="text-accent shrink-0" />
                    <span className="truncate">{selectedBranch.address}</span>
                  </p>
                )}
              </div>

              <div>
                <div className="text-xs font-medium text-muted mb-2">
                  Gói dịch vụ
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPackageType("SMALL_70K")}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      effectivePackageType === "SMALL_70K"
                        ? "border-accent bg-accent-soft"
                        : "border-rule bg-paper hover:border-ink/25"
                    }`}
                  >
                    <div className="text-xs font-semibold text-ink">
                      Size Nhỏ
                    </div>
                    <div className="font-mono-meta text-xs text-accent mt-0.5">
                      70.000 đ
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPackageType("LARGE_100K")}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      effectivePackageType === "LARGE_100K"
                        ? "border-accent bg-accent-soft"
                        : "border-rule bg-paper hover:border-ink/25"
                    }`}
                  >
                    <div className="text-xs font-semibold text-ink">
                      Size Lớn
                    </div>
                    <div className="font-mono-meta text-xs text-accent mt-0.5">
                      100.000 đ
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setPackageType("NINE_CUT_150K")}
                    className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                      effectivePackageType === "NINE_CUT_150K"
                        ? "border-frost-ink bg-frost"
                        : "border-rule bg-paper hover:border-frost-ink/40"
                    }`}
                  >
                    <div className="text-xs font-semibold text-ink">
                      9-cut
                    </div>
                    <div className="font-mono-meta text-xs text-frost-ink mt-0.5">
                      150.000 đ
                    </div>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-muted">Ngày chụp</span>
                  <input
                    type="date"
                    required
                    value={bookingDate}
                    onChange={(e) => setBookingDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-rule text-sm text-ink focus:outline-none focus:border-accent"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-muted">Khung giờ</span>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-rule text-sm text-ink bg-surface focus:outline-none focus:border-accent"
                  >
                    {TIME_SLOTS.map((slot) => {
                      const used = bookedBySlot[slot] || 0;
                      const remain = Math.max(0, slotCapacity - used);
                      const full = remain === 0;
                      return (
                        <option key={slot} value={slot} disabled={full}>
                          {slot} {full ? "(Hết chỗ)" : `(${remain}/${slotCapacity})`}
                        </option>
                      );
                    })}
                  </select>
                </label>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-muted">Họ tên</span>
                  <input
                    type="text"
                    required
                    placeholder="Nguyễn Thị Mai"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-rule text-sm text-ink focus:outline-none focus:border-accent"
                  />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-muted">
                    Số điện thoại
                  </span>
                  <input
                    type="tel"
                    required
                    placeholder="0988123456"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-lg border border-rule text-sm text-ink focus:outline-none focus:border-accent"
                  />
                </label>
              </div>

              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-muted">Ghi chú</span>
                <input
                  type="text"
                  placeholder="Concept mong muốn, số người..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg border border-rule text-sm text-ink focus:outline-none focus:border-accent"
                />
              </label>

              <Button type="submit" fullWidth size="lg" disabled={isSubmitting}>
                {isSubmitting ? "Đang gửi lịch đặt..." : "Xác nhận đặt lịch"}
              </Button>
              <p className="text-[11px] text-meta text-center">
                Thanh toán trực tiếp tại quầy khi đến chụp.
              </p>
            </form>
          ) : (
            <div className="text-center py-4 space-y-4">
              <div className="w-12 h-12 rounded-full bg-pine-soft text-pine mx-auto flex items-center justify-center">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <h4 className="text-lg font-semibold text-ink">
                  Đặt lịch thành công
                </h4>
                <p className="text-xs text-muted mt-1">
                  Lưu lại mã lịch hẹn để check-in tại quầy.
                </p>
              </div>

              <div className="bg-paper border border-rule rounded-xl p-4 text-left space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-muted">Mã lịch hẹn</span>
                  <span className="font-mono-meta font-semibold text-accent">
                    {createdCode}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Khách hàng</span>
                  <span className="font-medium text-ink">{customerName}</span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-muted shrink-0">Chi nhánh</span>
                  <span className="font-medium text-ink text-right">
                    {selectedBranch?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Thời gian</span>
                  <span className="font-mono-meta text-ink">
                    {bookingDate} · {timeSlot}
                  </span>
                </div>
              </div>

              <Button fullWidth onClick={handleClose}>
                Đóng
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
