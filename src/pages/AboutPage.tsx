import React, { useEffect, useMemo, useState } from "react";
import {
  Calendar,
  Clock,
  ExternalLink,
  MapPin,
  Search,
  Sparkles,
  Store,
} from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useAdmin } from "../features/admin/context/AdminContext";
import { Branch } from "../data/branches";
import { CustomerBookingModal } from "../features/photobooth/components/CustomerBookingModal";
import Button from "../components/common/Button";
import storyImage from "../assets/about/story_1.webp";

interface SimpleSelectProps {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
  disabled?: boolean;
}

const SimpleSelect: React.FC<SimpleSelectProps> = ({
  label,
  value,
  options,
  onChange,
  disabled,
}) => (
  <label className="block space-y-1.5">
    <span className="text-xs font-medium text-muted">{label}</span>
    <select
      value={value}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value)}
      className="w-full bg-surface border border-rule rounded-lg px-3 py-2.5 text-sm text-ink focus:outline-none focus:border-accent disabled:opacity-50 disabled:bg-subtle cursor-pointer"
    >
      {options.map((opt) => (
        <option key={opt.value} value={opt.value}>
          {opt.label}
        </option>
      ))}
    </select>
  </label>
);

const AboutPage: React.FC = () => {
  const { branches, concepts, stats } = useAdmin();
  const [searchParams] = useSearchParams();

  const [selectedCity, setSelectedCity] = useState("ALL");
  const [selectedDistrict, setSelectedDistrict] = useState("ALL");
  const [selectedService, setSelectedService] = useState("ALL");
  const [onlyPlus, setOnlyPlus] = useState(false);
  const [selectedConcept, setSelectedConcept] = useState(
    () => searchParams.get("concept") || "ALL",
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBranchId, setSelectedBranchId] = useState<number | null>(
    branches[0]?.id ?? null,
  );
  const [isMapLoading, setIsMapLoading] = useState(true);
  const [bookingBranchId, setBookingBranchId] = useState<number | undefined>(
    undefined,
  );

  useEffect(() => {
    const param = searchParams.get("concept");
    if (param) setSelectedConcept(param);
  }, [searchParams]);

  const cities = useMemo(
    () => Array.from(new Set(branches.map((b) => b.city))).sort(),
    [branches],
  );

  const districts = useMemo(() => {
    if (selectedCity === "ALL") return [];
    return Array.from(
      new Set(
        branches.filter((b) => b.city === selectedCity).map((b) => b.area),
      ),
    ).sort();
  }, [branches, selectedCity]);

  const conceptMapByBranch = useMemo(() => {
    const map = new Map<number, typeof concepts>();
    concepts.forEach((c) => {
      (c.branchIds || []).forEach((bid) => {
        const list = map.get(bid) || [];
        list.push(c);
        map.set(bid, list);
      });
    });
    return map;
  }, [concepts]);

  const getBranchConcepts = (branch: Branch) =>
    branch.concepts && branch.concepts.length > 0
      ? branch.concepts
      : conceptMapByBranch.get(branch.id) || [];

  const filteredBranches = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return branches.filter((b) => {
      if (selectedCity !== "ALL" && b.city !== selectedCity) return false;
      if (selectedDistrict !== "ALL" && b.area !== selectedDistrict)
        return false;
      if (
        selectedService !== "ALL" &&
        !(b.serviceTypes || ["PHOTOBOOTH"]).includes(
          selectedService as "PHOTOBOOTH" | "SELFBOOTH",
        )
      ) {
        return false;
      }
      if (onlyPlus && b.tier !== "PLUS") return false;
      if (selectedConcept !== "ALL") {
        const bConcepts = getBranchConcepts(b);
        const matched = bConcepts.some(
          (c) => c.slug === selectedConcept || c.id === selectedConcept,
        );
        if (!matched) return false;
      }
      if (
        q &&
        !`${b.name} ${b.address} ${b.area} ${b.city}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    branches,
    selectedCity,
    selectedDistrict,
    selectedService,
    onlyPlus,
    selectedConcept,
    searchTerm,
    conceptMapByBranch,
  ]);

  const activeBranch = useMemo(() => {
    return (
      filteredBranches.find((b) => b.id === selectedBranchId) ||
      filteredBranches[0] ||
      null
    );
  }, [filteredBranches, selectedBranchId]);

  const activeConcepts = activeBranch ? getBranchConcepts(activeBranch) : [];

  return (
    <div className="bg-paper min-h-screen">
      {/* Brand Story Header */}
      <section className="border-b border-rule py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid md:grid-cols-12 gap-10 items-center">
          <div className="md:col-span-5">
            <div className="bg-surface border border-rule rounded-2xl p-3 max-w-sm mx-auto md:mx-0">
              <img
                src={storyImage}
                alt="Không gian studio Photo Palette"
                className="w-full aspect-square object-cover rounded-xl"
              />
            </div>
          </div>

          <div className="md:col-span-7 space-y-5">
            <h1 className="text-3xl sm:text-4xl font-semibold text-ink tracking-tight">
              Hệ thống Studio &amp; Concept
            </h1>
            <p className="text-sm sm:text-base text-muted leading-relaxed max-w-[54ch]">
              Gồm Photobooth, Selfbooth tự chụp và cụm flagship Photo Palette+.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4 border-t border-rule">
              <div>
                <div className="font-mono-meta text-2xl font-semibold text-ink">
                  {branches.length}
                </div>
                <div className="text-xs text-muted">Chi nhánh</div>
              </div>
              <div>
                <div className="font-mono-meta text-2xl font-semibold text-ink">
                  {stats.totalSelfboothBranches || 0}
                </div>
                <div className="text-xs text-muted">Có Selfbooth</div>
              </div>
              <div>
                <div className="font-mono-meta text-2xl font-semibold text-ink">
                  {stats.totalPlusBranches || 0}
                </div>
                <div className="text-xs text-muted">Photo Palette+</div>
              </div>
              <div>
                <div className="font-mono-meta text-2xl font-semibold text-ink">
                  {cities.length}
                </div>
                <div className="text-xs text-muted">Tỉnh / Thành phố</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Branch Locator */}
      <section id="locator" className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-6">
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-semibold text-ink tracking-tight">
              Chi nhánh ({filteredBranches.length})
            </h2>
            {(selectedCity !== "ALL" ||
              selectedDistrict !== "ALL" ||
              selectedService !== "ALL" ||
              onlyPlus ||
              selectedConcept !== "ALL" ||
              searchTerm) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCity("ALL");
                  setSelectedDistrict("ALL");
                  setSelectedService("ALL");
                  setOnlyPlus(false);
                  setSelectedConcept("ALL");
                  setSearchTerm("");
                }}
                className="text-xs font-medium text-accent hover:underline cursor-pointer self-start"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>

          {/* Filter Panel */}
          <div className="bg-surface border border-rule rounded-2xl p-4 sm:p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              <div className="space-y-1.5">
                <span className="text-xs font-medium text-muted">Tìm nhanh</span>
                <div className="relative">
                  <Search
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-meta"
                  />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Tên cơ sở, đường..."
                    className="w-full bg-surface border border-rule rounded-lg pl-9 pr-3 py-2.5 text-sm text-ink focus:outline-none focus:border-accent"
                  />
                </div>
              </div>

              <SimpleSelect
                label="Tỉnh / Thành phố"
                value={selectedCity}
                onChange={(v) => {
                  setSelectedCity(v);
                  setSelectedDistrict("ALL");
                }}
                options={[
                  { value: "ALL", label: "Tất cả tỉnh thành" },
                  ...cities.map((c) => ({ value: c, label: c })),
                ]}
              />

              <SimpleSelect
                label="Quận / Huyện"
                value={selectedDistrict}
                disabled={selectedCity === "ALL"}
                onChange={setSelectedDistrict}
                options={[
                  { value: "ALL", label: "Tất cả khu vực" },
                  ...districts.map((d) => ({ value: d, label: d })),
                ]}
              />

              <SimpleSelect
                label="Dịch vụ"
                value={selectedService}
                onChange={setSelectedService}
                options={[
                  { value: "ALL", label: "Photobooth & Selfbooth" },
                  { value: "PHOTOBOOTH", label: "Chỉ Photobooth" },
                  { value: "SELFBOOTH", label: "Có Selfbooth" },
                ]}
              />

              <SimpleSelect
                label="Concept nền"
                value={selectedConcept}
                onChange={setSelectedConcept}
                options={[
                  { value: "ALL", label: "Tất cả concept" },
                  ...concepts.map((c) => ({ value: c.slug, label: c.name })),
                ]}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-rule">
              <button
                type="button"
                onClick={() => setOnlyPlus((p) => !p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  onlyPlus
                    ? "bg-accent text-white border-accent"
                    : "bg-paper text-muted border-rule hover:border-accent/40"
                }`}
              >
                Photo Palette+
              </button>
              <button
                type="button"
                onClick={() =>
                  setSelectedService((s) =>
                    s === "SELFBOOTH" ? "ALL" : "SELFBOOTH",
                  )
                }
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                  selectedService === "SELFBOOTH"
                    ? "bg-frost-ink text-white border-frost-ink"
                    : "bg-frost text-frost-ink border-frost-border hover:border-frost-ink/40"
                }`}
              >
                Selfbooth
              </button>
              <span className="text-xs text-meta">
                Photo Palette+ (Chợ Gạo, Gò Vấp, Tân Phú): cơ sở flagship áp dụng ưu đãi sinh nhật cả tháng.
              </span>
            </div>
          </div>

          {/* Two-column list + Map */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:h-[680px]">
            <div className="lg:col-span-5 bg-surface border border-rule rounded-2xl overflow-hidden flex flex-col h-[520px] lg:h-full">
              <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                {filteredBranches.length === 0 ? (
                  <div className="py-16 text-center text-sm text-muted">
                    <Store size={28} className="mx-auto mb-2 text-meta" />
                    Không có chi nhánh khớp bộ lọc hiện tại.
                  </div>
                ) : (
                  filteredBranches.map((branch) => {
                    const isActive = activeBranch?.id === branch.id;
                    const hasSelfbooth = branch.serviceTypes?.includes("SELFBOOTH");
                    const isPlus = branch.tier === "PLUS";
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        onClick={() => {
                          setSelectedBranchId(branch.id);
                          setIsMapLoading(true);
                        }}
                        className={`w-full text-left p-4 rounded-xl border transition-colors cursor-pointer ${
                          isActive
                            ? "bg-accent-soft border-accent"
                            : "bg-paper border-rule hover:border-ink/25"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="font-semibold text-sm text-ink">
                            {branch.name}
                          </div>
                          <div className="flex gap-1 shrink-0">
                            {isPlus && (
                              <span className="font-mono-meta text-[10px] px-1.5 py-0.5 rounded bg-accent text-white">
                                plus
                              </span>
                            )}
                            {hasSelfbooth && (
                              <span className="font-mono-meta text-[10px] px-1.5 py-0.5 rounded bg-frost text-frost-ink border border-frost-border">
                                selfbooth
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="mt-1.5 flex items-start gap-1.5 text-xs text-muted">
                          <MapPin size={13} className="mt-0.5 shrink-0 text-meta" />
                          <span>
                            {branch.address} · {branch.area}, {branch.city}
                          </span>
                        </div>
                        {branch.specialHours && (
                          <div className="mt-2 inline-flex items-center gap-1 font-mono-meta text-[11px] text-pine bg-pine-soft px-2 py-0.5 rounded">
                            <Clock size={11} />
                            {branch.specialHours.dateRange}: mở tới{" "}
                            {branch.specialHours.closeTime}
                          </div>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="lg:col-span-7 flex flex-col gap-4 h-full">
              {activeBranch ? (
                <>
                  <div className="bg-surface border border-rule rounded-2xl p-4 sm:p-5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-lg font-semibold text-ink">
                            {activeBranch.name}
                          </h3>
                          {activeBranch.tier === "PLUS" && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-accent-soft text-accent border border-brand-200">
                              Photo Palette+
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted flex items-center gap-1.5">
                          <MapPin size={13} className="text-accent shrink-0" />
                          <span>
                            {activeBranch.address} — {activeBranch.city}
                          </span>
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {!activeBranch.address
                          .toLowerCase()
                          .includes("đang cập nhật") && (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                              activeBranch.lat && activeBranch.lng
                                ? `${activeBranch.lat},${activeBranch.lng}`
                                : `${activeBranch.name} ${activeBranch.address} ${activeBranch.city}`,
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-rule text-xs font-medium text-ink hover:bg-subtle transition-colors"
                          >
                            <ExternalLink size={13} />
                            <span>Google Maps</span>
                          </a>
                        )}
                        <Button
                          size="sm"
                          onClick={() => setBookingBranchId(activeBranch.id)}
                          className="shrink-0"
                        >
                          <Calendar size={14} />
                          <span>Đặt lịch cơ sở này</span>
                        </Button>
                      </div>
                    </div>

                    {activeConcepts.length > 0 && (
                      <div className="pt-3 border-t border-rule">
                        <div className="text-xs text-muted mb-2 flex items-center gap-1.5">
                          <Sparkles size={13} className="text-accent" />
                          <span>Concept hiện có tại chi nhánh:</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {activeConcepts.map((c) => (
                            <span
                              key={c.id}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs ${
                                c.serviceType === "SELFBOOTH"
                                  ? "bg-frost text-frost-ink border-frost-border"
                                  : "bg-paper text-ink border-rule"
                              }`}
                            >
                              <span
                                className="w-2.5 h-2.5 rounded-full border border-ink/15"
                                style={{
                                  backgroundColor: c.paletteHex || "#FAF8F5",
                                }}
                                aria-hidden="true"
                              />
                              {c.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-h-[340px] bg-subtle border border-rule rounded-2xl overflow-hidden relative">
                    {activeBranch.address
                      .toLowerCase()
                      .includes("đang cập nhật") ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-2 text-muted">
                        <MapPin size={28} strokeWidth={1.5} className="text-accent" />
                        <p className="text-sm font-medium text-ink">
                          Địa chỉ đang được cập nhật
                        </p>
                        <p className="text-xs max-w-sm">
                          Cơ sở này đã có trong danh sách Season 2 và có thể bổ
                          sung tọa độ/địa chỉ chi tiết trực tiếp trong Admin CMS.
                        </p>
                      </div>
                    ) : (
                      <>
                        {isMapLoading && (
                          <div className="absolute inset-0 flex items-center justify-center bg-subtle z-10 text-sm text-muted">
                            Đang tải bản đồ...
                          </div>
                        )}
                        <iframe
                          key={activeBranch.id}
                          width="100%"
                          height="100%"
                          title={`Bản đồ ${activeBranch.name}`}
                          src={`https://maps.google.com/maps?q=${
                            activeBranch.lat && activeBranch.lng
                              ? `${activeBranch.lat},${activeBranch.lng}`
                              : encodeURIComponent(
                                  `${activeBranch.name} ${activeBranch.address} ${activeBranch.city}`,
                                )
                          }&t=&z=16&ie=UTF8&iwloc=&output=embed`}
                          onLoad={() => setIsMapLoading(false)}
                          referrerPolicy="no-referrer-when-downgrade"
                          className={`w-full h-full border-0 bg-subtle transition-opacity duration-300 ${
                            isMapLoading ? "opacity-0" : "opacity-100"
                          }`}
                        />
                      </>
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 bg-surface border border-rule rounded-2xl flex items-center justify-center text-sm text-muted">
                  Chọn một chi nhánh để xem bản đồ.
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <CustomerBookingModal
        isOpen={bookingBranchId !== undefined}
        onClose={() => setBookingBranchId(undefined)}
        defaultBranchId={bookingBranchId}
      />
    </div>
  );
};

export default AboutPage;
