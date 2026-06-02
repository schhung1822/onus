import { Phone, Mail, MapPin, Clock } from "lucide-react";

interface FooterProps {
  navigate: (path: string) => void;
}

export default function Footer({ navigate }: FooterProps) {
  return (
    <footer className="bg-zinc-950 border-t border-zinc-900 text-zinc-400 font-sans">
      <div className="max-w-7xl mx-auto px-2 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center cursor-pointer" onClick={() => navigate("/")}>
              <img
                src="/logo_onus.webp"
                alt="ONUS Private Fitness"
                className="h-11 w-auto max-w-[180px] object-contain"
              />
            </div>
            <p className="text-sm text-zinc-450 max-w-sm leading-relaxed">
              Giải pháp rèn luyện thể chất, trị liệu kéo giãn cơ sâu và tạo hình vóc dáng tối ưu cùng đội ngũ Huấn luyện viên chuyên gia tận tâm bậc nhất.
            </p>
            <div className="space-y-2.5 text-xs text-zinc-500">
              <div className="flex items-center gap-2">
                <Phone className="h-3.5 w-3.5 text-orange-400" />
                <span>Hotline: 056 666 6600 (8:00 - 22:00)</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-orange-400" />
                <span>Email: opf.offical@gmail.com</span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-orange-400 flex-shrink-0" />
                <span>Số 9, Đảo Xanh 3, Khu Biệt thự Đảo Xanh, Đà Nẵng</span>
              </div>
            </div>
          </div>

          {/* Quick links to paths */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-wide uppercase mb-4 text-zinc-300">
              Dịch vụ tập luyện
            </h3>
            <ul className="space-y-2 text-xs">
              <li>
                <button
                  onClick={() => navigate("/services")}
                  className="hover:text-orange-400 transition cursor-pointer text-left focus:outline-none"
                >
                  Personal Training 1-Kèm-1
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/services")}
                  className="hover:text-orange-400 transition cursor-pointer text-left focus:outline-none"
                >
                  Gói giảm cân & siết mỡ sâu
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/services")}
                  className="hover:text-orange-400 transition cursor-pointer text-left focus:outline-none"
                >
                  Tập phục hồi chấn thương & trị liệu
                </button>
              </li>
              <li>
                <button
                  onClick={() => navigate("/services")}
                  className="hover:text-orange-400 transition cursor-pointer text-left focus:outline-none"
                >
                  Yoga & Boxing cá nhân
                </button>
              </li>
            </ul>
          </div>

          {/* Business Hours */}
          <div>
            <h3 className="text-white font-bold text-sm tracking-wide uppercase mb-4 text-zinc-300">
              Thời gian mở cửa
            </h3>
            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-300">Thứ Hai - Thứ Bảy</p>
                  <p className="text-zinc-500">06:00 - 22:00</p>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <Clock className="h-4 w-4 text-orange-400 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-zinc-300">Chủ Nhật</p>
                  <p className="text-zinc-500">08:00 - 20:00</p>
                </div>
              </div>
              <p className="text-[10px] text-zinc-500 mt-2 italic">
                * Giờ tập luyện của HLV linh động theo giờ đặt lịch của quý khách.
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-zinc-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 <a href="https://nextgency.vn" target="_blank" rel="noopener noreferrer" className="hover:text-orange-400">Nextgency</a>. All rights reserved.</p>
          <div className="flex gap-4">
            <span className="hover:text-zinc-305 cursor-pointer">Điều khoản sử dụng</span>
            <span>•</span>
            <span className="hover:text-zinc-305 cursor-pointer">Chính sách bảo mật</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
