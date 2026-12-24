import React, { useMemo, useState } from "react";
import { Edit2, Plus, Search, Trash2, X } from "lucide-react";
import { useAdmin } from "../context/AdminContext";
import { Branch } from "../../../data/branches";
import { BranchTier, ServiceType } from "../../../types/season2";
import Button from "../../../components/common/Button";

export const AdminBranchesPage: React.FC = () => {
  const { branches, addBranch, updateBranch, deleteBranch } = useAdmin();

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCity, setSelectedCity] = useState("ALL");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editing, setEditing] = useState<Branch | null>(null);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [city, setCity] = useState("Hà Nội");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState("");
  const [lng, setLng] = useState("");
  const [tier, setTier] = useState<BranchTier>("STANDARD");
  const [hasSelfbooth, setHasSelfbooth] = useState(false);
  const [specialCloseTime, setSpecialCloseTime] = useState("");
  const [specialDateRange, setSpecialDateRange] = useState("");

  const cities = useMemo(
    () => ["ALL", ...Array.from(new Set(branches.map((b) => b.city))).sort()],
    [branches],
  );

  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return branches.filter((b) => {
      if (selectedCity !== "ALL" && b.city !== selectedCity) return false;
      if (
        q &&
        !`${b.name} ${b.address} ${b.area}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [branches, searchTerm, selectedCity]);

  const openCreate = () => {
    setEditing(null);
    setName("Photo Palette - ");
    setCity("Hà Nội");
    setArea("");
    setAddress("");
    setLat("");
    setLng("");
    setTier("STANDARD");
    setHasSelfbooth(false);
    setSpecialCloseTime("");
    setSpecialDateRange("");
    setError("");
    setIsModalOpen(true);
  };

  const openEdit = (b: Branch) => {
    setEditing(b);
    setName(b.name);
    setCity(b.city);
    setArea(b.area);
    setAddress(b.address);
    setLat(b.lat != null ? String(b.lat) : "");
    setLng(b.lng != null ? String(b.lng) : "");
    setTier(b.tier || "STANDARD");
    setHasSelfbooth(Boolean(b.serviceTypes?.includes("SELFBOOTH")));
    setSpecialCloseTime(b.specialHours?.closeTime || "");
    setSpecialDateRange(b.specialHours?.dateRange || "");
    setError("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const serviceTypes: ServiceType[] = hasSelfbooth
      ? ["PHOTOBOOTH", "SELFBOOTH"]
      : ["PHOTOBOOTH"];

    const payload = {
      name: name.trim(),
      city: city.trim(),
      area: area.trim() || city.trim(),
      address: address.trim(),
      lat: lat.trim() ? Number.parseFloat(lat) : null,
      lng: lng.trim() ? Number.parseFloat(lng) : null,
      tier,
      serviceTypes,
      specialHours:
        specialCloseTime.trim() && specialDateRange.trim()
          ? {
              label: "Giờ mở cửa đặc biệt",
              dateRange: specialDateRange.trim(),
              closeTime: specialCloseTime.trim(),
            }
          : null,
    };

    const res = editing
      ? await updateBranch(editing.id, payload)
      : await addBranch(payload);

    if (!res.ok) {
      setError(res.message || "Không thể lưu chi nhánh.");
      return;
    }
    setIsModalOpen(false);
  };

  const handleDelete = async (b: Branch) => {
    if (window.confirm(`Xóa chi nhánh "${b.name}"?`)) {
      const res = await deleteBranch(b.id);
      if (!res.ok) window.alert(res.message || "Không thể xóa chi nhánh.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-surface border border-rule rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-ink">
            Quản lý chi nhánh ({branches.length})
          </h2>
          <p className="text-xs text-muted mt-0.5">
            Đồng bộ hạng Photo Palette+, dịch vụ Selfbooth, tọa độ GPS và giờ mở
            cửa đặc biệt.
          </p>
        </div>
        <Button size="sm" onClick={openCreate}>
          <Plus size={15} />
          <span>Thêm chi nhánh</span>
        </Button>
      </div>

      <div className="bg-surface border border-rule rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            size={15}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-meta"
          />
          <input
            type="text"
            placeholder="Tìm theo tên, đường, quận..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-rule bg-paper text-sm"
          />
        </div>
        <select
          aria-label="Lọc theo tỉnh thành"
          value={selectedCity}
          onChange={(e) => setSelectedCity(e.target.value)}
          className="px-3 py-2 rounded-lg border border-rule bg-surface text-sm"
        >
          {cities.map((c) => (
            <option key={c} value={c}>
              {c === "ALL" ? "Tất cả tỉnh thành" : c}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-surface border border-rule rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-paper border-b border-rule text-meta font-mono-meta">
                <th className="py-3 px-4 font-medium">ID</th>
                <th className="py-3 px-4 font-medium">Chi nhánh</th>
                <th className="py-3 px-4 font-medium">Hạng / Dịch vụ</th>
                <th className="py-3 px-4 font-medium">Thành phố</th>
                <th className="py-3 px-4 font-medium">Địa chỉ</th>
                <th className="py-3 px-4 text-right font-medium">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-paper/60">
                  <td className="py-3 px-4 font-mono-meta text-meta">#{b.id}</td>
                  <td className="py-3 px-4 font-medium text-ink whitespace-nowrap">
                    {b.name}
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex gap-1">
                      {b.tier === "PLUS" && (
                        <span className="font-mono-meta text-[11px] px-1.5 py-0.5 rounded bg-accent text-white">
                          plus
                        </span>
                      )}
                      <span className="font-mono-meta text-[11px] px-1.5 py-0.5 rounded bg-subtle text-muted">
                        photobooth
                      </span>
                      {b.serviceTypes?.includes("SELFBOOTH") && (
                        <span className="font-mono-meta text-[11px] px-1.5 py-0.5 rounded bg-frost text-frost-ink">
                          selfbooth
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3 px-4 text-muted whitespace-nowrap">
                    {b.city}
                  </td>
                  <td className="py-3 px-4 text-muted max-w-xs truncate">
                    {b.address}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <button
                      type="button"
                      aria-label={`Sửa ${b.name}`}
                      onClick={() => openEdit(b)}
                      className="p-1.5 rounded-lg text-muted hover:text-accent hover:bg-accent-soft cursor-pointer"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button
                      type="button"
                      aria-label={`Xóa ${b.name}`}
                      onClick={() => handleDelete(b)}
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
            className="bg-surface border border-rule rounded-2xl max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-rule flex items-center justify-between">
              <h3 className="font-semibold text-base text-ink">
                {editing ? "Sửa chi nhánh" : "Thêm chi nhánh mới"}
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
                <span className="text-xs font-medium text-muted">Tên chi nhánh *</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Tỉnh / Thành phố *</span>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Quận / Huyện</span>
                  <input
                    type="text"
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                  />
                </label>
              </div>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-muted">Địa chỉ cụ thể *</span>
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                />
              </label>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Latitude (GPS)</span>
                  <input
                    type="text"
                    value={lat}
                    onChange={(e) => setLat(e.target.value)}
                    placeholder="21.0285"
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm font-mono-meta bg-paper"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Longitude (GPS)</span>
                  <input
                    type="text"
                    value={lng}
                    onChange={(e) => setLng(e.target.value)}
                    placeholder="105.8495"
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm font-mono-meta bg-paper"
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-rule">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Phân hạng</span>
                  <select
                    value={tier}
                    onChange={(e) => setTier(e.target.value as BranchTier)}
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-surface"
                  >
                    <option value="STANDARD">Standard</option>
                    <option value="PLUS">Photo Palette+ (Flagship)</option>
                  </select>
                </label>
                <label className="flex items-center gap-2 text-xs text-ink pt-5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasSelfbooth}
                    onChange={(e) => setHasSelfbooth(e.target.checked)}
                    className="accent-[#2B4C65]"
                  />
                  Hỗ trợ Selfbooth
                </label>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Ngày giờ đặc biệt</span>
                  <input
                    type="text"
                    value={specialDateRange}
                    onChange={(e) => setSpecialDateRange(e.target.value)}
                    placeholder="24/12 – 25/12"
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm bg-paper"
                  />
                </label>
                <label className="block space-y-1">
                  <span className="text-xs font-medium text-muted">Giờ đóng cửa đặc biệt</span>
                  <input
                    type="text"
                    value={specialCloseTime}
                    onChange={(e) => setSpecialCloseTime(e.target.value)}
                    placeholder="02:00 AM"
                    className="w-full px-3 py-2 rounded-lg border border-rule text-sm font-mono-meta bg-paper"
                  />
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
                  {editing ? "Lưu thay đổi" : "Tạo chi nhánh"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
