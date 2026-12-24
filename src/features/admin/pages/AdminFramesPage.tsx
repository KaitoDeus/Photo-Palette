import React, { useMemo, useState } from "react";
import { Edit2, Plus, Search, Trash2, Upload, X } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import { Frame, FrameLayout } from "../../photobooth/types";
import { ServiceType } from "../../../types/season2";
import { FrameStrip } from "../../photobooth/components/FrameStrip";
import Button from "../../../components/common/Button";

const CATEGORY_OPTIONS = [
  "GENERAL",
  "CHRISTMAS",
  "VALENTINE",
  "TET HOLIDAY",
  "BIRTHDAY",
  "8/3",
  "LOVE",
];

export const AdminFramesPage: React.FC = () => {
  const { frames, addFrame, updateFrame, deleteFrame } = useAdmin();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedLayout, setSelectedLayout] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Frame | null>(null);
  const [error, setError] = useState("");

  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState("GENERAL");
  const [formLayout, setFormLayout] = useState<FrameLayout>("1x4");
  const [formService, setFormService] = useState<ServiceType>("PHOTOBOOTH");
  const [formEdition, setFormEdition] = useState("");
  const [formOverlayImage, setFormOverlayImage] = useState("");
  const [metricsW, setMetricsW] = useState(600);
  const [metricsH, setMetricsH] = useState(1800);
  const [metricsPt, setMetricsPt] = useState(60);
  const [metricsPb, setMetricsPb] = useState(100);
  const [metricsPl, setMetricsPl] = useState(20);
  const [metricsPr, setMetricsPr] = useState(20);
  const [metricsRowGap, setMetricsRowGap] = useState(16);
  const [metricsColGap, setMetricsColGap] = useState(16);

  const categories = useMemo(() => {
    const set = new Set<string>(CATEGORY_OPTIONS);
    frames.forEach((f) => set.add(f.category || "GENERAL"));
    return ["ALL", ...Array.from(set).sort()];
  }, [frames]);

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return frames.filter((f) => {
      if (q && !`${f.name} ${f.id}`.toLowerCase().includes(q)) return false;
      if (
        selectedCategory !== "ALL" &&
        (f.category || "GENERAL") !== selectedCategory
      ) {
        return false;
      }
      if (selectedLayout !== "ALL" && f.layout !== selectedLayout) return false;
      return true;
    });
  }, [frames, searchTerm, selectedCategory, selectedLayout]);

  const applyPreset = (layout: FrameLayout) => {
    setFormLayout(layout);
    if (layout === "1x4") {
      setMetricsW(600);
      setMetricsH(1800);
    } else if (layout === "6-cut") {
      setMetricsW(1200);
      setMetricsH(840);
    } else if (layout === "9-cut") {
      setMetricsW(1080);
      setMetricsH(1240);
    } else {
      setMetricsW(600);
      setMetricsH(900);
    }
    setMetricsPt(60);
    setMetricsPb(100);
    setMetricsPl(20);
    setMetricsPr(20);
    setMetricsRowGap(16);
    setMetricsColGap(16);
  };

  const openCreate = () => {
    setEditing(null);
    setFormName("");
    setFormCategory("GENERAL");
    setFormService("PHOTOBOOTH");
    setFormEdition("SEASON_2");
    setFormOverlayImage("");
    applyPreset("1x4");
    setError("");
    setIsModalOpen(true);
  };

  const openEdit = (f: Frame) => {
    setEditing(f);
    setFormName(f.name);
    setFormCategory(f.category || "GENERAL");
    setFormLayout((f.layout as FrameLayout) || "1x4");
    setFormService(f.serviceType || "PHOTOBOOTH");
    setFormEdition(f.edition || "");
    setFormOverlayImage(f.overlayImage || "");
    const m = f.customMetrics || {
      w: 600,
      h: 1800,
      pt: 60,
      pb: 100,
      pl: 20,
      pr: 20,
      rowGap: 16,
      colGap: 16,
    };
    setMetricsW(m.w);
    setMetricsH(m.h);
    setMetricsPt(m.pt);
    setMetricsPb(m.pb);
    setMetricsPl(m.pl);
    setMetricsPr(m.pr);
    setMetricsRowGap(m.rowGap);
    setMetricsColGap(m.colGap ?? 16);
    setError("");
    setIsModalOpen(true);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setFormOverlayImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const customMetrics = {
      w: Number(metricsW),
      h: Number(metricsH),
      pt: Number(metricsPt),
      pb: Number(metricsPb),
      pl: Number(metricsPl),
      pr: Number(metricsPr),
      rowGap: Number(metricsRowGap),
      colGap: Number(metricsColGap),
    };

    const payload: Frame = {
      id:
        editing?.id ||
        formName
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/(^-|-$)/g, "") +
          "-" +
          Date.now().toString().slice(-4),
      name: formName.trim(),
      category: formCategory,
      layout: formLayout,
      serviceType: formService,
      edition: formEdition.trim() || null,
      color: editing?.color || "bg-white",
      borderColor: editing?.borderColor || "border-stone-200",
      textColor: editing?.textColor || "text-stone-800",
      overlayImage: formOverlayImage || undefined,
      customMetrics,
    };

    const res = editing
      ? await updateFrame(editing.id, payload)
      : await addFrame(payload);

    if (!res.ok) {
      setError(res.message || "Không thể lưu khung ảnh.");
      return;
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (f: Frame) => {
    if (window.confirm(`Xóa khung "${f.name}"?`)) {
      const res = await deleteFrame(f.id);
      if (!res.ok) window.alert(res.message || "Không thể xóa khung.");
    }
  };

  const previewFrame: Frame = {
    id: editing?.id || "preview",
    name: formName || "Khung xem trước",
    category: formCategory,
    layout: formLayout,
    serviceType: formService,
    edition: formEdition || null,
    color: "bg-white",
    borderColor: "border-rule",
    textColor: "text-ink",
    overlayImage: formOverlayImage || undefined,
    customMetrics: {
      w: metricsW,
      h: metricsH,
      pt: metricsPt,
      pb: metricsPb,
      pl: metricsPl,
      pr: metricsPr,
      rowGap: metricsRowGap,
      colGap: metricsColGap,
    },
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-rule rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink">
            Quản lý khung ảnh ({frames.length})
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Hỗ trợ danh mục GENERAL, CHRISTMAS, layout 6-cut, 9-cut và khung
            Selfbooth.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus size={15} />
          <span>Thêm khung</span>
        </Button>
      </div>

      <div className="bg-surface border border-rule rounded-2xl p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-meta"
          />
          <input
            type="text"
            placeholder="Tìm tên hoặc mã khung..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-rule bg-paper text-sm"
          />
        </div>
        <select
          aria-label="Lọc theo chủ đề"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-3 py-2 rounded-lg border border-rule bg-surface text-sm"
        >
          {categories.map((c) => (
            <option key={c} value={c}>
              {c === "ALL" ? "Tất cả chủ đề" : c}
            </option>
          ))}
        </select>
        <select
          aria-label="Lọc theo layout"
          value={selectedLayout}
          onChange={(e) => setSelectedLayout(e.target.value)}
          className="px-3 py-2 rounded-lg border border-rule bg-surface text-sm"
        >
          <option value="ALL">Tất cả layout</option>
          <option value="1x4">1x4</option>
          <option value="2x2">2x2</option>
          <option value="1x1">1x1</option>
          <option value="6-cut">6-cut</option>
          <option value="9-cut">9-cut</option>
        </select>
      </div>

      <div className="bg-surface border border-rule rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-paper border-b border-rule text-meta font-mono-meta">
                <th className="py-3 px-4 font-medium">Ảnh</th>
                <th className="py-3 px-4 font-medium">Tên khung</th>
                <th className="py-3 px-4 font-medium">Layout</th>
                <th className="py-3 px-4 font-medium">Chủ đề</th>
                <th className="py-3 px-4 font-medium">Dịch vụ</th>
                <th className="py-3 px-4 text-right font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {filtered.map((f) => (
                <tr key={f.id} className="hover:bg-paper/60">
                  <td className="py-2.5 px-4">
                    <div className="w-12 h-16 bg-paper border border-rule rounded-lg flex items-center justify-center p-1 overflow-hidden">
                      {f.overlayImage ? (
                        <img
                          src={f.overlayImage}
                          alt={f.name}
                          className="max-w-full max-h-full object-contain"
                        />
                      ) : (
                        <span className="text-[9px] text-meta">basic</span>
                      )}
                    </div>
                  </td>
                  <td className="py-2.5 px-4">
                    <div className="font-medium text-ink">{f.name}</div>
                    <div className="font-mono-meta text-[11px] text-meta">
                      {f.id}
                    </div>
                  </td>
                  <td className="py-2.5 px-4 font-mono-meta whitespace-nowrap">
                    {f.layout}
                  </td>
                  <td className="py-2.5 px-4 font-mono-meta whitespace-nowrap">
                    {f.category || "GENERAL"}
                  </td>
                  <td className="py-2.5 px-4 whitespace-nowrap">
                    <span
                      className={`font-mono-meta text-[11px] px-1.5 py-0.5 rounded ${
                        f.serviceType === "SELFBOOTH"
                          ? "bg-frost text-frost-ink"
                          : "bg-subtle text-muted"
                      }`}
                    >
                      {f.serviceType || "PHOTOBOOTH"}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      aria-label={`Sửa ${f.name}`}
                      onClick={() => openEdit(f)}
                      className="p-1.5 rounded-lg text-muted hover:text-accent hover:bg-accent-soft cursor-pointer"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Xóa ${f.name}`}
                      onClick={() => handleDelete(f)}
                      className="p-1.5 rounded-lg text-muted hover:text-red-600 hover:bg-red-50 cursor-pointer ml-1"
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
            className="bg-surface border border-rule rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-rule flex items-center justify-between">
              <h3 className="font-semibold text-base text-ink">
                {editing ? "Sửa khung ảnh" : "Thêm khung ảnh mới"}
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

            <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-12 gap-6 custom-scrollbar">
              <form onSubmit={handleSave} className="md:col-span-7 space-y-4">
                {error && (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
                    {error}
                  </div>
                )}

                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Tên khung *</span>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                  />
                </label>

                <div className="grid grid-cols-2 gap-3">
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-muted">Chủ đề</span>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-surface"
                    >
                      {CATEGORY_OPTIONS.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-muted">Layout</span>
                    <select
                      value={formLayout}
                      onChange={(e) =>
                        applyPreset(e.target.value as FrameLayout)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-surface"
                    >
                      <option value="1x4">1x4</option>
                      <option value="2x2">2x2</option>
                      <option value="1x1">1x1</option>
                      <option value="6-cut">6-cut</option>
                      <option value="9-cut">9-cut</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-muted">Dịch vụ</span>
                    <select
                      value={formService}
                      onChange={(e) =>
                        setFormService(e.target.value as ServiceType)
                      }
                      className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-surface"
                    >
                      <option value="PHOTOBOOTH">Photobooth</option>
                      <option value="SELFBOOTH">Selfbooth</option>
                    </select>
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-medium text-muted">Edition</span>
                    <input
                      type="text"
                      value={formEdition}
                      onChange={(e) => setFormEdition(e.target.value)}
                      placeholder="CHRISTMAS_2026"
                      className="w-full px-3 py-2 rounded-lg border border-rule text-sm font-mono-meta bg-paper"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-medium text-muted block">
                    Overlay (URL hoặc file WebP/PNG/SVG)
                  </span>
                  <input
                    type="text"
                    value={formOverlayImage}
                    onChange={(e) => setFormOverlayImage(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-xs font-mono-meta bg-paper"
                  />
                  <label className="flex items-center justify-center gap-2 p-2.5 border border-dashed border-rule hover:border-accent/50 rounded-lg text-xs text-muted hover:text-accent cursor-pointer">
                    <Upload size={14} />
                    <span>Chọn file từ máy tính</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileUpload}
                    />
                  </label>
                </div>

                <div className="grid grid-cols-4 gap-2 text-xs pt-2 border-t border-rule">
                  {[
                    ["W", metricsW, setMetricsW],
                    ["H", metricsH, setMetricsH],
                    ["pt", metricsPt, setMetricsPt],
                    ["pb", metricsPb, setMetricsPb],
                    ["pl", metricsPl, setMetricsPl],
                    ["pr", metricsPr, setMetricsPr],
                    ["row", metricsRowGap, setMetricsRowGap],
                    ["col", metricsColGap, setMetricsColGap],
                  ].map(([label, value, setter]) => (
                    <label key={label as string} className="block space-y-0.5">
                      <span className="font-mono-meta text-[11px] text-meta">
                        {label as string}
                      </span>
                      <input
                        type="number"
                        value={value as number}
                        onChange={(e) =>
                          (setter as React.Dispatch<React.SetStateAction<number>>)(
                            Number(e.target.value),
                          )
                        }
                        className="w-full px-2 py-1 border border-rule rounded font-mono-meta text-center bg-paper"
                      />
                    </label>
                  ))}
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
                    {editing ? "Lưu thay đổi" : "Tạo khung"}
                  </Button>
                </div>
              </form>

              <div className="md:col-span-5 bg-paper border border-rule rounded-xl p-5 flex flex-col items-center justify-center gap-3">
                <span className="font-mono-meta text-[11px] text-meta">
                  /live preview/
                </span>
                <FrameStrip
                  frame={previewFrame}
                  filled={true}
                  size="md"
                  disableHover
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
