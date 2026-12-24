import React, { useState } from "react";
import { Download, Info, RotateCcw, ShieldAlert, Upload } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import Button from "../../../components/common/Button";

export const AdminSettingsPage: React.FC = () => {
  const {
    exportAllData,
    importAllData,
    resetAllData,
    frames,
    branches,
    concepts,
    campaigns,
    bookings,
    isServerConnected,
  } = useAdmin();

  const [importJsonText, setImportJsonText] = useState("");
  const [notice, setNotice] = useState<{ type: "ok" | "err"; text: string } | null>(
    null,
  );

  const handleExport = () => {
    const dataString = exportAllData();
    const blob = new Blob([dataString], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `photo-palette-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setNotice({ type: "ok", text: "Đã xuất tệp sao lưu JSON v2.0." });
  };

  const handleImport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importJsonText.trim()) return;
    const ok = importAllData(importJsonText);
    if (ok) {
      setNotice({
        type: "ok",
        text: "Đã nạp dữ liệu JSON vào trạng thái hiện tại.",
      });
      setImportJsonText("");
    } else {
      setNotice({ type: "err", text: "Cú pháp JSON không hợp lệ." });
    }
  };

  const handleFileImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (typeof event.target?.result === "string") {
        setImportJsonText(event.target.result);
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    if (
      window.confirm(
        `Khôi phục bộ nhớ local về dữ liệu mặc định Season 2 (${branches.length} chi nhánh, ${frames.length} khung, ${concepts.length} concept)?`,
      )
    ) {
      resetAllData();
      setNotice({
        type: "ok",
        text: "Đã đặt lại bộ nhớ local về dữ liệu mặc định Season 2.",
      });
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="bg-surface border border-rule rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-ink">
          Cài đặt &amp; Sao lưu dữ liệu
        </h2>
        <p className="text-xs text-muted mt-1">
          Hiện đang quản lý{" "}
          <span className="font-mono-meta text-ink">{frames.length}</span> khung,{" "}
          <span className="font-mono-meta text-ink">{branches.length}</span> chi
          nhánh,{" "}
          <span className="font-mono-meta text-ink">{concepts.length}</span>{" "}
          concept,{" "}
          <span className="font-mono-meta text-ink">{campaigns.length}</span>{" "}
          chiến dịch và{" "}
          <span className="font-mono-meta text-ink">{bookings.length}</span> lịch
          đặt.
        </p>
      </div>

      {notice && (
        <div
          className={`p-3.5 rounded-xl border text-xs font-medium ${
            notice.type === "ok"
              ? "bg-pine-soft border-pine/20 text-pine"
              : "bg-red-50 border-red-200 text-red-700"
          }`}
        >
          {notice.text}
        </div>
      )}

      <div className="bg-surface border border-rule rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-semibold text-ink">Xuất sao lưu JSON v2.0</h3>
        <p className="text-xs text-muted leading-relaxed">
          Tải về bản sao lưu toàn bộ danh mục khung ảnh, chi nhánh, concept phòng
          chụp, chiến dịch và lịch đặt.
        </p>
        <Button size="sm" onClick={handleExport}>
          <Download size={15} />
          <span>Tải file backup (.json)</span>
        </Button>
      </div>

      <div className="bg-surface border border-rule rounded-2xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-ink">Nhập sao lưu JSON</h3>
          <label className="text-xs font-medium text-accent hover:underline cursor-pointer">
            Chọn file .json
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={handleFileImport}
            />
          </label>
        </div>
        <form onSubmit={handleImport} className="space-y-3">
          <textarea
            rows={4}
            value={importJsonText}
            onChange={(e) => setImportJsonText(e.target.value)}
            placeholder='{"version": "2.0", "branches": [...], "frames": [...]}'
            className="w-full p-3 rounded-lg border border-rule bg-paper text-xs font-mono-meta"
          />
          <Button
            type="submit"
            variant="secondary"
            size="sm"
            disabled={!importJsonText.trim()}
          >
            <Upload size={14} />
            <span>Nạp dữ liệu JSON</span>
          </Button>
        </form>
      </div>

      <div className="bg-surface border border-red-200 rounded-2xl p-6 space-y-3">
        <div className="flex items-center gap-2 text-red-700">
          <ShieldAlert size={16} />
          <h3 className="text-sm font-semibold">Vùng nguy hiểm</h3>
        </div>
        <p className="text-xs text-muted">
          Đặt lại bộ nhớ cục bộ về dữ liệu mặc định Season 2 (không ghi đè cơ sở
          dữ liệu server trừ khi bạn chạy seed).
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-medium cursor-pointer"
        >
          <RotateCcw size={14} />
          <span>Khôi phục dữ liệu mặc định</span>
        </button>
      </div>

      <div className="bg-paper border border-rule rounded-2xl p-5 flex items-start gap-3 text-xs text-muted leading-relaxed">
        <Info size={16} className="text-meta shrink-0 mt-0.5" />
        <p>
          <strong className="text-ink font-medium">Kiến trúc hiện tại:</strong>{" "}
          {isServerConnected
            ? "Đang kết nối trực tiếp tới Express 4 REST API + Prisma 6 (SQLite), xác thực phiên quản trị bằng JWT trong cookie httpOnly và lưu trữ QR Share bền vững ở server/uploads/shares/ (TTL 24 giờ)."
            : "Đang chạy ở chế độ fallback localStorage vì không kết nối được máy chủ API."}
        </p>
      </div>
    </div>
  );
};
