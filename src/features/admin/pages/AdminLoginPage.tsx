import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Loader2, Lock, User } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import Button from "../../../components/common/Button";

export const AdminLoginPage: React.FC = () => {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const showDevHint = import.meta.env.VITE_ENABLE_DEMO_LOGIN === "true";

  useEffect(() => {
    if (isAuthenticated) {
      const from =
        (location.state as { from?: { pathname?: string } })?.from?.pathname ||
        "/admin/dashboard";
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);
    const result = await login(username, password);
    setIsLoading(false);

    if (result.ok) {
      navigate("/admin/dashboard", { replace: true });
    } else {
      setError(result.message || "Đăng nhập thất bại.");
    }
  };

  return (
    <div className="min-h-screen bg-paper flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-sm mb-4">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-xs text-muted hover:text-ink transition-colors"
        >
          <ArrowLeft size={14} />
          <span>Quay lại trang chủ</span>
        </Link>
      </div>

      <div className="w-full max-w-sm bg-surface border border-rule rounded-2xl p-8 space-y-6">
        <div className="space-y-2 text-center">
          <img
            src="/logo.jpeg"
            alt="Photo Palette Logo"
            className="w-12 h-12 rounded-xl object-cover border border-rule mx-auto"
          />
          <div>
            <span className="font-mono-meta text-[11px] text-accent">
              (photo palette) cms
            </span>
            <h1 className="text-xl font-semibold text-ink mt-0.5">
              Đăng nhập quản trị
            </h1>
          </div>
        </div>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">Tài khoản</span>
            <div className="relative">
              <User
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-meta"
              />
              <input
                type="text"
                required
                autoComplete="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-rule text-sm text-ink bg-paper focus:outline-none focus:border-accent"
              />
            </div>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-muted">Mật khẩu</span>
            <div className="relative">
              <Lock
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-meta"
              />
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-lg border border-rule text-sm text-ink bg-paper focus:outline-none focus:border-accent"
              />
            </div>
          </label>

          <Button type="submit" fullWidth size="lg" disabled={isLoading}>
            {isLoading ? (
              <Loader2 size={16} className="animate-spin" />
            ) : (
              <>
                <span>Đăng nhập</span>
                <ArrowRight size={16} />
              </>
            )}
          </Button>
        </form>

        {showDevHint && (
          <p className="pt-4 border-t border-rule text-[11px] text-meta text-center leading-relaxed">
            Phiên làm việc được xác thực bằng cookie <code>httpOnly</code> từ
            API. Tài khoản seed cục bộ lấy từ{" "}
            <code>ADMIN_SEED_USERNAME</code> / <code>ADMIN_SEED_PASSWORD</code>{" "}
            trong <code>server/.env</code>.
          </p>
        )}
      </div>
    </div>
  );
};
