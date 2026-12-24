import React, { useState } from "react";
import { Edit2, Plus, Trash2, X } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import { RoomConcept, ServiceType } from "../../../types/season2";
import Button from "../../../components/common/Button";

export const AdminConceptsPage: React.FC = () => {
  const { concepts, branches, addConcept, updateConcept, deleteConcept } =
    useAdmin();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<RoomConcept | null>(null);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [serviceType, setServiceType] = useState<ServiceType>("PHOTOBOOTH");
  const [season, setSeason] = useState("CHRISTMAS_2026");
  const [paletteHex, setPaletteHex] = useState("#8B1E28");
  const [description, setDescription] = useState("");
  const [branchIds, setBranchIds] = useState<number[]>([]);

  const openCreate = () => {
    setEditing(null);
    setName("");
    setServiceType("PHOTOBOOTH");
    setSeason("CHRISTMAS_2026");
    setPaletteHex("#8B1E28");
    setDescription("");
    setBranchIds([]);
    setError("");
    setIsModalOpen(true);
  };

  const openEdit = (c: RoomConcept) => {
    setEditing(c);
    setName(c.name);
    setServiceType(c.serviceType);
    setSeason(c.season || "");
    setPaletteHex(c.paletteHex || "#8B1E28");
    setDescription(c.description);
    setBranchIds(c.branchIds || []);
    setError("");
    setIsModalOpen(true);
  };

  const toggleBranch = (id: number) => {
    setBranchIds((prev) =>
      prev.includes(id) ? prev.filter((b) => b !== id) : [...prev, id],
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const slug = name
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    const payload = {
      id: editing?.id || slug || `concept-${Date.now()}`,
      name: name.trim(),
      slug: editing?.slug || slug,
      serviceType,
      season: season.trim() || null,
      paletteHex: paletteHex.trim() || null,
      description: description.trim(),
      branchIds,
    };

    const res = editing
      ? await updateConcept(editing.id, payload)
      : await addConcept(payload);

    if (!res.ok) {
      setError(res.message || "Không thể lưu concept.");
      return;
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (c: RoomConcept) => {
    if (window.confirm(`Xóa concept "${c.name}"?`)) {
      const res = await deleteConcept(c.id);
      if (!res.ok) window.alert(res.message || "Không thể xóa concept.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-rule rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink">
            Concept &amp; Phông nền ({concepts.length})
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Gán phòng chụp (Fur Room, White Lace, Overhead, Selfbooth Retro) cho
            từng chi nhánh.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus size={15} />
          <span>Thêm concept</span>
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {concepts.map((c) => (
          <div
            key={c.id}
            className="bg-surface border border-rule rounded-xl p-4 flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-7 h-7 rounded-md border border-rule shrink-0"
                  style={{ backgroundColor: c.paletteHex || "#FAF8F5" }}
                />
                <div className="min-w-0">
                  <div className="font-semibold text-sm text-ink truncate">
                    {c.name}
                  </div>
                  <div className="font-mono-meta text-[10px] text-meta">
                    {c.season || "SIGNATURE"}
                  </div>
                </div>
              </div>
              <span
                className={`font-mono-meta text-[10px] px-1.5 py-0.5 rounded shrink-0 ${
                  c.serviceType === "SELFBOOTH"
                    ? "bg-frost text-frost-ink"
                    : "bg-subtle text-muted"
                }`}
              >
                {c.serviceType}
              </span>
            </div>

            <p className="text-xs text-muted leading-relaxed line-clamp-2">
              {c.description}
            </p>

            <div className="mt-auto pt-3 border-t border-rule flex items-center justify-between">
              <span className="font-mono-meta text-[11px] text-meta">
                {c.branchIds?.length || 0} chi nhánh áp dụng
              </span>
              <div className="flex gap-1">
                <button
                  type="button"
                  aria-label={`Sửa ${c.name}`}
                  onClick={() => openEdit(c)}
                  className="p-1.5 rounded-lg text-muted hover:text-accent hover:bg-accent-soft cursor-pointer"
                >
                  <Edit2 size={15} />
                </button>
                <button
                  type="button"
                  aria-label={`Xóa ${c.name}`}
                  onClick={() => handleDelete(c)}
                  className="p-1.5 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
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
            className="bg-surface border border-rule rounded-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-rule flex items-center justify-between">
              <h3 className="font-semibold text-base text-ink">
                {editing ? "Sửa concept" : "Thêm concept mới"}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Tên concept *</span>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper focus:outline-none focus:border-accent"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Dịch vụ</span>
                  <select
                    value={serviceType}
                    onChange={(e) =>
                      setServiceType(e.target.value as ServiceType)
                    }
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-surface focus:outline-none focus:border-accent"
                  >
                    <option value="PHOTOBOOTH">Photobooth</option>
                    <option value="SELFBOOTH">Selfbooth</option>
                  </select>
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Mùa / Nhóm</span>
                  <input
                    type="text"
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    placeholder="CHRISTMAS_2026 | SIGNATURE"
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper font-mono-meta focus:outline-none focus:border-accent"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Màu đại diện (Hex)</span>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={paletteHex}
                      onChange={(e) => setPaletteHex(e.target.value)}
                      className="w-10 h-9 rounded border border-rule cursor-pointer"
                    />
                    <input
                      type="text"
                      value={paletteHex}
                      onChange={(e) => setPaletteHex(e.target.value)}
                      className="flex-1 px-3 py-2 rounded-lg border border-rule text-sm font-mono-meta bg-paper"
                    />
                  </div>
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Mô tả</span>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper focus:outline-none focus:border-accent"
                />
              </label>

              <div className="space-y-2">
                <div className="text-xs font-medium text-muted">
                  Chi nhánh áp dụng ({branchIds.length})
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto p-3 border border-rule rounded-xl bg-paper custom-scrollbar">
                  {branches.map((b) => (
                    <label
                      key={b.id}
                      className="flex items-center gap-2 text-xs text-ink cursor-pointer py-1"
                    >
                      <input
                        type="checkbox"
                        checked={branchIds.includes(b.id)}
                        onChange={() => toggleBranch(b.id)}
                        className="accent-[#8B1E28]"
                      />
                      <span className="truncate">
                        {b.name.replace("Photo Palette - ", "")} ({b.city})
                      </span>
                    </label>
                  ))}
                </div>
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
                  {editing ? "Lưu thay đổi" : "Tạo concept"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
