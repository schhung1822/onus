import { useState } from "react";
import { User, Phone, Mail, FileText, AlertCircle, LogIn, Sparkles } from "lucide-react";
import { Branch, UserSession, Service, Trainer, TimeSlot } from "../types";
import { formatCurrency, formatDuration, formatDateLong, formatTimeOnly } from "../lib/format";

interface BookingStepCustomerInfoProps {
  user: UserSession | null;
  selectedService: Service | null;
  selectedBranch: Branch | null;
  selectedTrainer: Trainer | null;
  selectedSlot: TimeSlot | null;
  customerName: string;
  setCustomerName: (val: string) => void;
  customerPhone: string;
  setCustomerPhone: (val: string) => void;
  customerEmail: string;
  setCustomerEmail: (val: string) => void;
  customerMessage: string;
  setCustomerMessage: (val: string) => void;
  onNavigateToLogin: () => void;
}

export default function BookingStepCustomerInfo({
  user,
  selectedService,
  selectedBranch,
  selectedTrainer,
  selectedSlot,
  customerName,
  setCustomerName,
  customerPhone,
  setCustomerPhone,
  customerEmail,
  setCustomerEmail,
  customerMessage,
  setCustomerMessage,
  onNavigateToLogin,
}: BookingStepCustomerInfoProps) {
  const [localErrors, setLocalErrors] = useState<string[]>([]);

  // Local helper to track on-the-fly client side inputs
  const isGuest = !user;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="h-2 w-2 rounded-full bg-orange-400 animate-ping" />
        <h3 className="text-lg font-bold text-white tracking-tight">Bước 4: Xác nhận thông tin và gửi yêu cầu</h3>
      </div>

      {/* Booking Snaps Overview Panel */}
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-4">
        <h4 className="text-orange-400 font-extrabold text-sm uppercase tracking-wider border-b border-zinc-800 pb-3">
          Tóm tắt lịch tập đăng ký
        </h4>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm leading-relaxed">
          <div className="space-y-1">
            <span className="text-zinc-500 text-xs uppercase font-bold tracking-wider block">Dịch vụ tập luyện</span>
            <span className="font-extrabold text-white text-base">{selectedService?.name}</span>
            <span className="text-zinc-400 text-xs block">Thời lượng: {selectedService && formatDuration(selectedService.durationMinutes)}</span>
          </div>

          <div className="space-y-1">
            <span className="text-zinc-500 text-xs uppercase font-bold tracking-wider block">Huấn luyện viên</span>
            <span className="font-extrabold text-white text-base">{selectedTrainer?.name}</span>
            <span className="text-zinc-400 text-xs block">{selectedTrainer?.specialties}</span>
          </div>

          <div className="space-y-1">
            <span className="text-zinc-500 text-xs uppercase font-bold tracking-wider block">Chi nhánh</span>
            <span className="font-extrabold text-white text-base">{selectedBranch?.name}</span>
            <span className="text-zinc-400 text-xs block">{selectedBranch?.address}</span>
          </div>

          <div className="space-y-1">
            <span className="text-zinc-500 text-xs uppercase font-bold tracking-wider block">Thời gian diễn ra</span>
            <span className="font-extrabold text-orange-400 text-base block">
              {selectedSlot && formatTimeOnly(selectedSlot.startTime)} - {selectedSlot && formatTimeOnly(selectedSlot.endTime)}
            </span>
            <span className="text-zinc-300 text-xs block font-medium">
              {selectedSlot && formatDateLong(selectedSlot.startTime)}
            </span>
          </div>

          <div className="space-y-1">
            <span className="text-zinc-500 text-xs uppercase font-bold tracking-wider block">Tổng chi phí</span>
            <span className="text-xl font-black text-orange-400">
              {selectedService && formatCurrency(selectedService.price)}
            </span>
            <span className="text-[10px] text-zinc-500 block italic">(Đã bao gồm snapshot giá tập)</span>
          </div>
        </div>
      </div>

      {/* Login suggestions for Guest Users */}
      {isGuest && (
        <div className="bg-zinc-800/40 border border-zinc-705 p-4 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs text-zinc-300">
            <Sparkles className="h-4 w-4 text-orange-400 flex-shrink-0" />
            <span>Đã có tài khoản thành viên? Đăng nhập để tự động điền và đặt lịch nhanh hơn.</span>
          </div>
          <button
            type="button"
            onClick={onNavigateToLogin}
            className="inline-flex items-center gap-1 cursor-pointer text-xs font-bold text-orange-450 hover:text-orange-400 transition shrink-0 border-b border-orange-500 hover:border-transparent pb-0.5"
          >
            <LogIn className="h-3 w-3" />
            Đăng nhập ngay
          </button>
        </div>
      )}

      {/* Inputs block */}
      <div className="space-y-4">
        <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
          Thông tin liên hệ đặt lịch
        </h4>

        {isGuest ? (
          // Guest fields (editable inputs)
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                Họ và tên của bạn *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-500">
                  <User className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Văn An"
                  className="block w-full pl-10 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-550 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition"
                  required
                  id="guest-name"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                Số điện thoại liên lạc *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-550">
                  <Phone className="h-4 w-4" />
                </span>
                <input
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="e.g. 0987654321"
                  className="block w-full pl-10 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-550 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition"
                  required
                  id="guest-phone"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
                Địa chỉ Email nhận thư *
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-zinc-550">
                  <Mail className="h-4 w-4" />
                </span>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="username@gmail.com"
                  className="block w-full pl-10 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-550 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition"
                  required
                  id="guest-email"
                />
              </div>
            </div>
          </div>
        ) : (
          // Logged user fields (read only panels with user profile values)
          <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/60 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-0.5">
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest block">Họ tên tài khoản</span>
              <span className="text-sm font-bold text-white block">{user.name}</span>
            </div>
            {user.phone && (
              <div className="space-y-0.5">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest block">Số điện thoại</span>
                <span className="text-sm font-bold text-white block">{user.phone}</span>
              </div>
            )}
            {user.email && (
              <div className="space-y-0.5">
                <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest block">Email liên kết</span>
                <span className="text-sm font-bold text-white block truncate">{user.email}</span>
              </div>
            )}
          </div>
        )}

        {/* Message for trainer */}
        <div>
          <label className="block text-xs font-semibold text-zinc-400 mb-1.5">
            Lời nhắn / Yêu cầu đặc biệt gửi HLV (không bắt buộc)
          </label>
          <div className="relative">
            <span className="absolute top-3 left-3 text-zinc-550">
              <FileText className="h-4 w-4" />
            </span>
            <textarea
              value={customerMessage}
              onChange={(e) => setCustomerMessage(e.target.value)}
              placeholder="e.g. Tôi muốn tập trung đốt mỡ bụng / Tôi bị đau lưng dưới nhẹ / Nhờ HLV mang theo găng đấm..."
              rows={3}
              maxLength={500}
              className="block w-full pl-10 pr-4 py-2.5 bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-550 text-sm focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 transition resize-none"
              id="customer-booking-message"
            />
          </div>
          <span className="text-[10px] text-zinc-550 text-right block mt-1">
            {customerMessage.length}/500 ký tự
          </span>
        </div>
      </div>
    </div>
  );
}
