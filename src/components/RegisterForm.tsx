import { useState, FormEvent } from "react";
import { User, Mail, Phone, Lock, Eye, EyeOff, Loader2, AlertCircle, Sparkles } from "lucide-react";

interface RegisterFormProps {
  onSuccess: (data: { user: any; token: string }) => void;
  onNavigateToLogin: () => void;
}

export default function RegisterForm({ onSuccess, onNavigateToLogin }: RegisterFormProps) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    // Minor pre-validation for friendly UX
    if (name.trim().length < 2) {
      setError("Họ tên phải chứa từ 2 ký tự trở lên");
      return;
    }

    if (!phone.trim() && !email.trim()) {
      setError("Vui lòng điền Số điện thoại HOẶC Email để làm cổng liên hệ đặt lịch.");
      return;
    }

    if (password.length < 6) {
      setError("Mật khẩu tài khoản tập luyện tối thiểu là 6 ký tự.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Rất tiếc, đã xảy ra lỗi khi tạo tài khoản.");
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
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] bg-orange-500/15 border border-orange-500/20 text-orange-400 font-extrabold uppercase tracking-wide mb-3">
          <Sparkles className="h-3 w-3 inline" /> Đăng ký thành viên
        </div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">Tạo Tài Khoản</h2>
        <p className="text-zinc-400 text-sm mt-2">
          Gia nhập Elite Style Gym để lưu lịch sử lịch hẹn tập luyện 1:1 siêu tốc.
        </p>
      </div>

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-3.5 rounded-xl text-sm mb-6 flex items-start gap-2.5">
          <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
            Họ tên đầy đủ *
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-550">
              <User className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Nguyễn Văn An"
              className="block w-full pl-10 pr-4 py-3 bg-zinc-800 border border-zinc-700/60 rounded-xl text-zinc-200 placeholder-zinc-550 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none transition-all"
              required
              id="register-name"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
            Số điện thoại
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-550">
              <Phone className="h-4 w-4" />
            </span>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0987654321"
              className="block w-full pl-10 pr-4 py-3 bg-zinc-800 border border-zinc-700/60 rounded-xl text-zinc-200 placeholder-zinc-550 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none transition-all"
              id="register-phone"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
            Địa chỉ Email
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-550">
              <Mail className="h-4 w-4" />
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="an.nguyen@gmail.com"
              className="block w-full pl-10 pr-4 py-3 bg-zinc-800 border border-zinc-700/60 rounded-xl text-zinc-200 placeholder-zinc-550 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none transition-all"
              id="register-email"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
            Mật khẩu *
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-550">
              <Lock className="h-4 w-4" />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="block w-full pl-10 pr-10 py-3 bg-zinc-800 border border-zinc-700/60 rounded-xl text-zinc-100 placeholder-zinc-550 text-sm focus:border-orange-500 focus:ring-1 focus:ring-orange-500 focus:outline-none transition-all"
              required
              id="register-password"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 flex items-center pr-3 text-zinc-550 hover:text-zinc-300"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <p className="text-[11px] text-zinc-500 italic mt-1 leading-relaxed">
          * Đăng ký tài khoản yêu cầu nhập ít nhất 1 phương thức liên lạc (Email hoặc Số điện thoại) để hệ thống tự động đồng bộ hóa thông tin và gửi phản hồi trạng thái PENDING.
        </p>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-4 cursor-pointer py-3 bg-orange-500 hover:bg-orange-400 text-black font-bold text-sm rounded-xl transition-all shadow-md shadow-orange-500/10 flex items-center justify-center gap-2"
          id="register-submit-btn"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin animate-spin-slow text-black" />
              Đang tạo tài khoản...
            </>
          ) : (
            "Đăng Ký Thành Viên"
          )}
        </button>
      </form>

      <div className="mt-8 pt-6 border-t border-zinc-800 text-center text-xs text-zinc-500">
        Đã là thành viên phòng tập?{" "}
        <button
          onClick={onNavigateToLogin}
          className="text-orange-400 font-bold hover:text-orange-300 ml-1 cursor-pointer underline hover:no-underline"
        >
          Đăng nhập ngay
        </button>
      </div>
    </div>
  );
}
