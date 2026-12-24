import React, { useState } from "react";
import { Edit2, Plus, Trash2, X } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import { Campaign, CampaignType } from "../../../types/season2";
import Button from "../../../components/common/Button";

export const AdminCampaignsPage: React.FC = () => {
  const { campaigns, addCampaign, updateCampaign, deleteCampaign } = useAdmin();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Campaign | null>(null);
  const [error, setError] = useState("");

  const [title, setTitle] = useState("");
  const [type, setType] = useState<CampaignType>("PROMO");
  const [badge, setBadge] = useState("<season 2>");
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [scopeNote, setScopeNote] = useState("");
  const [isFeatured, setIsFeatured] = useState(true);
  const [isActive, setIsActive] = useState(true);

  const openCreate = () => {
    setEditing(null);
    setTitle("");
    setType("PROMO");
    setBadge("<season 2>");
    setSummary("");
    setDetails("");
    setStartDate("");
    setEndDate("");
    setScopeNote("");
    setIsFeatured(true);
    setIsActive(true);
    setError("");
    setIsModalOpen(true);
  };

  const openEdit = (c: Campaign) => {
    setEditing(c);
    setTitle(c.title);
    setType(c.type);
    setBadge(c.badge);
    setSummary(c.summary);
    setDetails(c.details || "");
    setStartDate(c.startDate || "");
    setEndDate(c.endDate || "");
    setScopeNote(c.branchRule?.note || "");
    setIsFeatured(c.isFeatured);
    setIsActive(c.isActive);
    setError("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const payload: Campaign = {
      id:
        editing?.id ||
        title
          .toUpperCase()
          .replace(/[^A-Z0-9]+/g, "_")
          .replace(/(^_|_$)/g, "") +
          "_" +
          Date.now().toString().slice(-4),
      title: title.trim(),
      type,
      badge: badge.trim() || "<season 2>",
      summary: summary.trim(),
      details: details.trim() || null,
      startDate: startDate || null,
      endDate: endDate || null,
      branchRule: {
        ...(editing?.branchRule || { scope: "ALL" as const }),
        note: scopeNote.trim() || undefined,
      },
      isFeatured,
      isActive,
    };

    const res = editing
      ? await updateCampaign(editing.id, payload)
      : await addCampaign(payload);

    if (!res.ok) {
      setError(res.message || "Không thể lưu chiến dịch.");
      return;
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (c: Campaign) => {
    if (window.confirm(`Xóa chiến dịch "${c.title}"?`)) {
      const res = await deleteCampaign(c.id);
      if (!res.ok) window.alert(res.message || "Không thể xóa chiến dịch.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-rule rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink">
            Chiến dịch &amp; Giờ mở cửa ({campaigns.length})
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Quản lý bao ảnh giới hạn, lịch mở khuya, khai trương Selfbooth và ưu
            đãi sinh nhật.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus size={15} />
          <span>Thêm chiến dịch</span>
        </Button>
      </div>

      <div className="space-y-3">
        {campaigns.map((c) => (
          <div
            key={c.id}
            className="bg-surface border border-rule rounded-xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
          >
            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-meta text-[11px] px-2 py-0.5 rounded bg-accent-soft text-accent border border-brand-200">
                  {c.badge}
                </span>
                <span className="font-mono-meta text-[11px] text-meta">
                  {c.type}
                </span>
                {c.isFeatured && (
                  <span className="font-mono-meta text-[11px] px-1.5 py-0.5 rounded bg-frost text-frost-ink">
                    featured
                  </span>
                )}
                {!c.isActive && (
                  <span className="font-mono-meta text-[11px] px-1.5 py-0.5 rounded bg-subtle text-meta">
                    hidden
                  </span>
                )}
              </div>
              <h3 className="font-semibold text-sm text-ink">{c.title}</h3>
              <p className="text-xs text-muted">{c.summary}</p>
              {(c.startDate || c.endDate) && (
                <p className="font-mono-meta text-[11px] text-meta">
                  {c.startDate || "..."} → {c.endDate || "..."}
                </p>
              )}
            </div>

            <div className="flex gap-1 shrink-0">
              <button
                type="button"
                aria-label={`Sửa ${c.title}`}
                onClick={() => openEdit(c)}
                className="p-2 rounded-lg text-muted hover:text-accent hover:bg-accent-soft cursor-pointer"
              >
                <Edit2 size={15} />
              </button>
              <button
                type="button"
                aria-label={`Xóa ${c.title}`}
                onClick={() => handleDelete(c)}
                className="p-2 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 cursor-pointer"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            className="bg-surface border border-rule rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-rule flex items-center justify-between">
              <h3 className="font-semibold text-base text-ink">
                {editing ? "Sửa chiến dịch" : "Thêm chiến dịch mới"}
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

            <form
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar"
            >
              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                  {error}
                </div>
              )}

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Tiêu đề *</span>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Loại</span>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value as CampaignType)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-surface"
                  >
                    <option value="PROMO">PROMO</option>
                    <option value="LIMITED_SLEEVE">LIMITED_SLEEVE</option>
                    <option value="HOURS">HOURS</option>
                    <option value="OPENING">OPENING</option>
                    <option value="FRAME_DROP">FRAME_DROP</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Nhãn ngắn</span>
                  <input
                    type="text"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm font-mono-meta bg-paper"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Tóm tắt *</span>
                <input
                  type="text"
                  required
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Chi tiết</span>
                <textarea
                  rows={3}
                  value={details}
                  onChange={(e) => setDetails(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Bắt đầu</span>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Kết thúc</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Ghi chú phạm vi chi nhánh</span>
                <input
                  type="text"
                  value={scopeNote}
                  onChange={(e) => setScopeNote(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                />
              </label>

              <div className="flex gap-5 text-xs text-ink">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="accent-[#8B1E28]"
                  />
                  Ghim nổi bật trang chủ
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="accent-[#8B1E28]"
                  />
                  Đang hoạt động
                </label>
              </div>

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
                  {editing ? "Lưu thay đổi" : "Tạo chiến dịch"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
