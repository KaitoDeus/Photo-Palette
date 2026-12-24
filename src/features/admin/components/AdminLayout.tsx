import React, { useState } from "react";
import {
  Calendar,
  ExternalLink,
  Image,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Palette,
  Settings,
  Ticket,
  X,
} from "lucide-react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAdmin } from "../context/AdminContext";
import { useAuth } from "../context/AuthContext";

export const AdminLayout: React.FC = () => {
  const { user, logout } = useAuth();
  const { stats, isServerConnected } = useAdmin();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const navItems = [
    { name: "Tổng quan", path: "/admin/dashboard", icon: <LayoutDashboard size={18} strokeWidth={1.6} />, badge: null },
    { name: "Khung ảnh", path: "/admin/frames", icon: <Image size={18} strokeWidth={1.6} />, badge: stats.totalFrames },
    { name: "Chi nhánh", path: "/admin/branches", icon: <MapPin size={18} strokeWidth={1.6} />, badge: stats.totalBranches },
    { name: "Concept phòng", path: "/admin/concepts", icon: <Palette size={18} strokeWidth={1.6} />, badge: stats.totalRoomConcepts ?? 0 },
    { name: "Chiến dịch", path: "/admin/campaigns", icon: <Ticket size={18} strokeWidth={1.6} />, badge: stats.activeCampaigns ?? 0 },
    { name: "Lịch đặt chụp", path: "/admin/bookings", icon: <Calendar size={18} strokeWidth={1.6} />, badge: stats.totalBookings },
    { name: "Cài đặt", path: "/admin/settings", icon: <Settings size={18} strokeWidth={1.6} />, badge: null },
  ];

  const handleLogout = async () => {
    if (window.confirm("Bạn muốn đăng xuất khỏi trang quản trị?")) {
      await logout();
      navigate("/admin/login");
    }
  };

  const currentNav = navItems.find((i) => i.path === location.pathname);

  return (
    <div className="min-h-screen bg-paper font-sans flex text-ink">
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 bg-ink/50 z-40 lg:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-surface border-r border-rule flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="h-16 px-5 border-b border-rule flex items-center justify-between">
          <Link
            to="/admin/dashboard"
            onClick={() => setIsMobileMenuOpen(false)}
            className="flex items-center gap-2.5"
          >
            <img
              src="/logo.jpeg"
              alt="Logo"
              className="w-8 h-8 rounded-md object-cover border border-rule"
            />
            <div>
              <div className="font-semibold text-sm text-ink leading-tight">
                Photo Palette
              </div>
              <div className="font-mono-meta text-[11px] text-accent">
                (cms) season 2
              </div>
            </div>
          </Link>
          <button
            type="button"
            aria-label="Đóng menu"
            onClick={() => setIsMobileMenuOpen(false)}
            className="lg:hidden p-1 rounded-lg text-muted hover:bg-subtle cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto custom-scrollbar">
          {navItems.map((item) => {
            const active = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  active
                    ? "bg-accent-soft text-accent"
                    : "text-muted hover:bg-subtle hover:text-ink"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.name}</span>
                </span>
                {item.badge !== null && (
                  <span
                    className={`font-mono-meta text-[11px] ${
                      isActive ? "text-accent" : "text-muted"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          <div className="pt-4 mt-4 border-t border-rule">
            <Link
              to="/"
              target="_blank"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-muted hover:bg-subtle hover:text-ink transition-colors"
            >
              <ExternalLink size={16} strokeWidth={1.6} />
              <span>Mở website</span>
            </Link>
          </div>
        </nav>

        <div className="p-3 border-t border-rule">
          <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-paper border border-rule">
            <div className="min-w-0">
              <div className="text-xs font-semibold text-ink truncate">
                {user?.name || "Admin"}
              </div>
              <div className="font-mono-meta text-[11px] text-muted truncate">
                {user?.username} · {user?.role}
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Đăng xuất"
              className="p-1.5 rounded-lg text-muted hover:text-accent hover:bg-accent-soft transition-colors cursor-pointer"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:pl-64 min-w-0">
        <header className="sticky top-0 z-30 h-16 bg-surface/95 backdrop-blur-sm border-b border-rule px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              aria-label="Mở menu quản trị"
              onClick={() => setIsMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-muted hover:bg-subtle cursor-pointer"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-base font-semibold text-ink truncate">
              {currentNav?.name || "Quản trị"}
            </h1>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 font-mono-meta text-[11px] px-2.5 py-1 rounded-md border ${
                isServerConnected
                  ? "bg-pine-soft text-pine border-pine/20"
                  : "bg-amber-50 text-amber-800 border-amber-200"
              }`}
            >
              {isServerConnected ? "api: online" : "api: offline"}
            </span>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-ink bg-paper hover:bg-subtle border border-rule px-3 py-1.5 rounded-lg transition-colors"
            >
              <ExternalLink size={13} />
              <span className="hidden sm:inline">Xem web</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
