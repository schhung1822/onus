import { useState, FormEvent } from "react";
import { Mail, Phone, Lock, Eye, EyeOff, Loader2, AlertCircle } from "lucide-react";

interface LoginFormProps {
  onSuccess: (data: { user: any; token: string }) => void;
  onNavigateToRegister: () => void;
}

export default function LoginForm({ onSuccess, onNavigateToRegister }: LoginFormProps) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!identifier.trim()) {
      setError("Vui lòng nhập Email hoặc Số điện thoại");
      return;
    }
    if (!password) {
      setError("Vui lòng nhập mật khẩu");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ identifier: identifier.trim(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Có lỗi xảy ra khi đăng nhập");
      }

      onSuccess(data);
    } catch (err: any) {
      setError(err.message || "Không thể kết nối đến máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl shadow-xl max-w-md w-full mx-auto">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Đăng Nhập</h2>
        <p className="text-zinc-400 text-sm mt-2">
          Kết nối tài khoản để đặt lịch tập và quản lý các buổi hẹn nhanh chóng.
        </p>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-sm mb-6 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
            Email hoặc Số điện thoại
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
              <Mail className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="an.nguyen@gmail.com hoặc 0987..."
              className="block w-full pl-10 pr-4 py-3 bg-zinc-800 border border-zinc-700/60 rounded-xl text-zinc-200 placeholder-zinc-550 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none transition-all"
              id="login-identifier"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">
              Mật khẩu
            </label>
            <span className="text-xs text-orange-400 hover:text-orange-300 font-medium cursor-pointer">
              Quên mật khẩu?
            </span>
          </div>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-550">
              <Lock className="h-4 w-4" />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="block w-full pl-10 pr-10 py-3 bg-zinc-800 border border-zinc-700/60 rounded-xl text-zinc-200 placeholder-zinc-550 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none transition-all"
              id="login-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-500 hover:text-zinc-300"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 cursor-pointer py-3 bg-orange-500 hover:bg-orange-400 text-black font-bold text-sm rounded-xl transition-all shadow-md shadow-orange-500/10 flex items-center justify-center gap-2"
          id="login-submit-btn"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin animate-spin-slow text-black" />
              Đang đăng nhập...
            </>
          ) : (
            "Đăng Nhập"
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-zinc-800 text-center text-xs text-zinc-500">
        Chưa có tài khoản tập luyện?{" "}
        <button
          onClick={onNavigateToRegister}
          className="text-orange-400 font-bold hover:text-orange-300 ml-1 cursor-pointer underline hover:no-underline"
        >
          Đăng ký miễn phí ngay
        </button>
      </div>
    </div>
  );
}
