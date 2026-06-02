import { useState, useEffect } from "react";
import {
  Calendar,
  Sparkles,
  Users2,
  Award,
  ChevronRight,
  TrendingUp,
  MapPin,
  Clock,
  ShieldCheck,
  Phone,
  BookmarkCheck,
  CheckCircle,
  HelpCircle,
  ArrowRight,
  Loader2,
} from "lucide-react";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BookingFlow from "./components/BookingFlow";
import AdminDashboard, { AdminTab } from "./components/AdminDashboard";
import LoginForm from "./components/LoginForm";
import RegisterForm from "./components/RegisterForm";
import ServiceCard from "./components/ServiceCard";
import TrainerCard from "./components/TrainerCard";
import BookingStatusBadge from "./components/BookingStatusBadge";
import { Service, Trainer, Booking, UserSession } from "./types";
import { formatCurrency, formatDateLong, formatTimeOnly } from "./lib/format";

const staffRoles = ["ADMIN", "PT", "SALE"];
const isStaffRole = (role?: string | null) => staffRoles.includes(String(role || "").toUpperCase());

const getBrowserPath = () => {
  const path = window.location.pathname || "/";
  return path.length > 1 ? path.replace(/\/$/, "") : "/";
};

export default function App() {
  const [currentPath, setCurrentPath] = useState(getBrowserPath);
  const [user, setUser] = useState<UserSession | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [loadingSession, setLoadingSession] = useState(true);

  // Pre-fill parameters for stepping bookings easily
  const [presetServiceId, setPresetServiceId] = useState<string | null>(null);
  const [presetTrainerId, setPresetTrainerId] = useState<string | null>(null);

  // Sub-detail states
  const [activeServiceSlug, setActiveServiceSlug] = useState<string | null>(null);
  const [activeTrainerSlug, setActiveTrainerSlug] = useState<string | null>(null);
  const [serviceDetails, setServiceDetails] = useState<any>(null);
  const [trainerDetails, setTrainerDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Catalog items caching
  const [homeServices, setHomeServices] = useState<Service[]>([]);
  const [homeTrainers, setHomeTrainers] = useState<Trainer[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [loadingBookings, setLoadingBookings] = useState(false);
  const isAdminRoute = currentPath === "/admin" || currentPath.startsWith("/admin/");
  const adminRouteSegment = currentPath.split("/")[2];
  const normalizedAdminRouteSegment =
    adminRouteSegment === "customers"
      ? "users"
      : adminRouteSegment === "accounts"
        ? "users"
      : adminRouteSegment === "work-schedules"
        ? "workSchedule"
        : adminRouteSegment;
  const activeAdminTab: AdminTab =
    ["branches", "services", "trainers", "workSchedule", "schedule", "bookings", "users"].includes(normalizedAdminRouteSegment)
      ? (normalizedAdminRouteSegment as AdminTab)
      : "overview";

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(getBrowserPath());
      window.scrollTo({ top: 0, behavior: "auto" });
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const serviceMatch = currentPath.match(/^\/services\/([^/]+)$/);
    const trainerMatch = currentPath.match(/^\/trainers\/([^/]+)$/);

    setActiveServiceSlug(serviceMatch ? decodeURIComponent(serviceMatch[1]) : null);
    setActiveTrainerSlug(trainerMatch ? decodeURIComponent(trainerMatch[1]) : null);
  }, [currentPath]);

  // Initialize session and pull basic directory lists
  useEffect(() => {
    const token = localStorage.getItem("elite_gym_token");
    if (token) {
      setAuthToken(token);
      // Fetch session identity from server
      fetch("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
        .then((res) => {
          if (res.ok) return res.json();
          throw new Error("Expired session identity");
        })
        .then((data) => {
          setUser(data.user);
        })
        .catch(() => {
          // Clears if expired
          localStorage.removeItem("elite_gym_token");
          setAuthToken(null);
        })
        .finally(() => {
          setLoadingSession(false);
        });
    } else {
      setLoadingSession(false);
    }

    // Pull catalog services and trainers
    fetch("/api/services")
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("Invalid services response");
        }

        // Collect flattened services to display on home page
        const flat: Service[] = [];
        data.forEach((cat: any) => {
          if (Array.isArray(cat.services)) {
            cat.services.forEach((s: any) => flat.push(s));
          }
        });
        setHomeServices(flat.slice(0, 3));
      })
      .catch((err) => {
        console.error("Error fetching services for Home:", err);
        setHomeServices([]);
      });

    fetch("/api/trainers")
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data)) {
          throw new Error("Invalid trainers response");
        }
        setHomeTrainers(data.slice(0, 3));
      })
      .catch((err) => {
        console.error("Error fetching trainers for Home:", err);
        setHomeTrainers([]);
      });
  }, []);

  // Sync user bookings list
  useEffect(() => {
    if (currentPath === "/my-bookings" && authToken) {
      setLoadingBookings(true);
      fetch("/api/bookings/my", {
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      })
        .then((res) => res.json())
        .then((data) => {
          setMyBookings(data);
        })
        .catch((err) => console.error("Error pulling bookings list:", err))
        .finally(() => setLoadingBookings(false));
    }
  }, [currentPath, authToken]);

  // Sync Service details slug
  useEffect(() => {
    if (activeServiceSlug) {
      setLoadingDetails(true);
      fetch(`/api/services/${activeServiceSlug}`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.id) {
            setServiceDetails(data);
            return;
          }

          setServiceDetails(null);
        })
        .catch((err) => {
          console.error("Error services details slug fetch:", err);
          setServiceDetails(null);
        })
        .finally(() => setLoadingDetails(false));
    } else {
      setServiceDetails(null);
    }
  }, [activeServiceSlug]);

  // Sync Trainer details slug
  useEffect(() => {
    if (activeTrainerSlug) {
      setLoadingDetails(true);
      fetch(`/api/trainers/${activeTrainerSlug}`)
        .then((res) => res.json())
        .then((data) => {
          if (data?.id) {
            setTrainerDetails(data);
            return;
          }

          setTrainerDetails(null);
        })
        .catch((err) => {
          console.error("Error trainers details slug fetch:", err);
          setTrainerDetails(null);
        })
        .finally(() => setLoadingDetails(false));
    } else {
      setTrainerDetails(null);
    }
  }, [activeTrainerSlug]);

  // Authentication callbacks
  const setRoute = (path: string, options: { replace?: boolean; scroll?: boolean } = {}) => {
    const normalizedPath = path.length > 1 ? path.replace(/\/$/, "") : "/";
    if (window.location.pathname !== normalizedPath) {
      if (options.replace) {
        window.history.replaceState({}, "", normalizedPath);
      } else {
        window.history.pushState({}, "", normalizedPath);
      }
    }
    setCurrentPath(normalizedPath);
    if (options.scroll !== false) {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  const handleAuthSuccess = (data: { user: any; token: string }) => {
    localStorage.setItem("elite_gym_token", data.token);
    setAuthToken(data.token);
    setUser(data.user);
    // Back to dashboard/booking flow if we were trying to submit
    if (isStaffRole(data.user?.role)) {
      setRoute("/admin", { replace: true });
    } else if (presetServiceId) {
      setRoute("/booking", { replace: true });
    } else {
      setRoute("/", { replace: true });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("elite_gym_token");
    setAuthToken(null);
    setUser(null);
    setRoute("/", { replace: true });
  };

  // Fast routing triggers with preset variables
  const handleBookService = (svc: Service) => {
    setPresetServiceId(svc.id);
    setPresetTrainerId(null);
    setRoute("/booking");
  };

  const handleBookTrainer = (pt: Trainer) => {
    setPresetTrainerId(pt.id);
    setPresetServiceId(null);
    setRoute("/booking");
  };

  const handleNavigate = (path: string) => {
    setPresetServiceId(null);
    setPresetTrainerId(null);
    setRoute(path);
  };

  const handleViewServiceType = (slug: string) => {
    setRoute(`/services/${encodeURIComponent(slug)}`);
  };

  const handleViewTrainerType = (slug: string) => {
    setRoute(`/trainers/${encodeURIComponent(slug)}`);
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex flex-col font-sans">
      {/* Dynamic Header navbar */}
      <Navbar
        currentPath={currentPath}
        navigate={handleNavigate}
        user={user}
        onLogout={handleLogout}
      />

      {/* Main active template output */}
      <main
        className={
          isAdminRoute
            ? "flex-grow w-full px-4 sm:px-6 lg:px-8 py-6"
            : "flex-grow py-8 px-2 max-w-7xl mx-auto w-full"
        }
      >
        {/* Loading overlay for startup check */}
        {loadingSession ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-zinc-400">
            <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            <p className="text-sm font-medium">Đang khởi tạo kết nối phòng tập...</p>
          </div>
        ) : (
          <>
            {/* 1. HOME PATH RENDER */}
            {currentPath === "/" && (
              <div className="space-y-16">
                {/* Outstanding Hero Intro Banner */}
                <div className="relative rounded-3xl overflow-hidden bg-zinc-900 border border-zinc-800 p-8 sm:p-12 lg:p-16 flex flex-col lg:flex-row items-center justify-between gap-10">
                  {/* Backdrop lights effect */}
                  <div className="absolute top-0 right-0 h-[300px] w-[300px] bg-orange-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
                  <div className="absolute bottom-0 left-0 h-[250px] w-[250px] bg-orange-500/5 rounded-full blur-3xl -ml-16 -mb-16 pointer-events-none" />

                  <div className="max-w-2xl space-y-6 relative z-10 text-center lg:text-left">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20 uppercase tracking-wider">
                      <Sparkles className="h-3.5 w-3.5" />
                      Chào mừng tới Onus - Private Fitness
                    </div>

                    <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
                      Bứt Phá Giới Hạn,{" "}
                      <span className="text-orange-500">
                        Tạo Hình Vóc Dáng
                      </span>
                    </h1>

                    <p className="text-zinc-450 text-sm sm:text-base leading-relaxed max-w-lg">
                      Đội ngũ Huấn luyện viên chuyên gia 1-kèm-1 hàng đầu sẵn sàng đồng hành cùng bạn thiết kế lộ trình rèn luyện, nâng tầm thể chất và phục hồi chấn thương dẻo dai.
                    </p>

                    <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                      <button
                        onClick={() => handleNavigate("/booking")}
                        className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-black font-extrabold text-sm uppercase bg-orange-500 hover:bg-orange-400 transition-all shadow-lg shadow-orange-500/10 active:scale-95 cursor-pointer flex items-center justify-center gap-2"
                        id="hero-cta-btn"
                      >
                        Đặt lịch tập ngay
                        <ArrowRight className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleNavigate("/services")}
                        className="w-full sm:w-auto px-6 py-3.5 rounded-xl text-zinc-300 border border-zinc-700 hover:border-zinc-500 hover:text-white transition-all text-sm font-semibold cursor-pointer"
                      >
                        Khám phá dịch vụ
                      </button>
                    </div>

                    {/* Simple trust metrics counters */}
                    <div className="grid grid-cols-3 gap-6 pt-6 border-t border-zinc-800 border-dashed text-left max-w-sm sm:max-w-md mx-auto lg:mx-0">
                      <div>
                        <span className="block text-2xl font-black text-white">3+</span>
                        <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">HLV Chuyên nghiệp</span>
                      </div>
                      <div>
                        <span className="block text-2xl font-black text-white">6+</span>
                        <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Chương trình tập</span>
                      </div>
                      <div>
                        <span className="block text-2xl font-black text-white">99%</span>
                        <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Khách hài lòng</span>
                      </div>
                    </div>
                  </div>

                  {/* Aesthetic visual widget showcase container */}
                  <div className="relative w-full max-w-[320px] shrink-0 border border-zinc-805 bg-zinc-950/80 p-5 rounded-2xl shadow-2xl relative z-10 self-stretch flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-900">
                        <span className="text-xs font-bold text-zinc-400">HỘI VIÊN TIỂU BIỂU</span>
                        <span className="h-1.5 w-1.5 rounded-full bg-orange-500 animate-pulse" />
                      </div>
                      <div className="space-y-3.5">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-zinc-800 flex items-center justify-center text-orange-400 border border-zinc-700 font-extrabold text-sm">N</div>
                          <div>
                            <span className="block text-xs font-bold text-white">Nguyễn V*** A*</span>
                            <span className="text-[10px] text-zinc-500 font-mono">098****321</span>
                          </div>
                        </div>
                        <div className="flex items-center justify-between p-2 rounded-[8px] bg-orange-500/5 border border-orange-500/10 text-[10px] text-orange-400">
                          <span>PT 1:1 buổi lẻ</span>
                          <span className="text-white font-bold">10:00 - 11:00</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4 Steps progressive flowchart guidelines */}
                <div className="space-y-6">
                  <div className="text-center">
                    <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">Quy Trình Hoạt Động</h2>
                    <p className="text-zinc-500 text-xs mt-1">Đặt lịch huấn luyện 1:1 siêu tốc trong 4 bước đơn giản</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                    {[
                      { step: "01", title: "Lựa chọn dịch vụ", desc: "Chọn khóa tập giảm cân, phục hồi hoặc yoga cá nhân." },
                      { step: "02", title: "Chọn huấn luyện viên", desc: "Chọn PT chuyên trách phù hợp với chuyên ngành của bạn." },
                      { step: "03", title: "Chọn giờ rảnh", desc: "Xem lịch làm việc trống của HLV và chốt giờ rảnh." },
                      { step: "04", title: "Xác nhận gửi", desc: "Gửi yêu cầu và đợi HLV liên hệ duyệt lịch." },
                    ].map((stepItem, n) => (
                      <div key={n} className="bg-zinc-900/40 border border-zinc-800/80 p-5 rounded-2xl text-zinc-400 space-y-3 relative overflow-hidden flex flex-col justify-between">
                        <span className="absolute top-2 right-4 text-3xl font-black text-zinc-800/40 pointer-events-none">{stepItem.step}</span>
                        <div>
                          <h4 className="text-sm font-bold text-white tracking-tight">{stepItem.title}</h4>
                          <p className="text-xs text-zinc-550 mt-1 pb-1 leading-relaxed">{stepItem.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Outstanding program selection */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight uppercase">Dịch vụ tập luyện tiêu biểu</h2>
                      <p className="text-zinc-500 text-xs mt-0.5">Đặt huấn luyện chuyên sâu được xây dựng giáo án bài bản</p>
                    </div>
                    <button
                      onClick={() => handleNavigate("/services")}
                      className="text-xs font-bold text-orange-400 hover:text-orange-300 transition shrink-0"
                    >
                      Tất cả dịch vụ →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {homeServices.map((svc) => (
                      <ServiceCard
                        key={svc.id}
                        service={svc}
                        onBook={handleBookService}
                        onViewDetails={handleViewServiceType}
                      />
                    ))}
                  </div>
                </div>

                {/* Popular trainers profile highlights */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between border-b border-zinc-900 pb-3">
                    <div>
                      <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight uppercase">Đội ngũ Huấn luyện viên cá nhân</h2>
                      <p className="text-zinc-500 text-xs mt-0.5">Các chuyên gia thể hình và kéo giãn phục hồi sở hữu bằng cấp quốc tế danh giá</p>
                    </div>
                    <button
                      onClick={() => handleNavigate("/trainers")}
                      className="text-xs font-bold text-orange-400 hover:text-orange-300 transition shrink-0"
                    >
                      Xem toàn bộ HLV →
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    {homeTrainers.map((pt) => (
                      <TrainerCard
                        key={pt.id}
                        trainer={pt}
                        onBook={handleBookTrainer}
                        onViewDetails={handleViewTrainerType}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* 2. SERVICES PATH RENDER */}
            {currentPath === "/services" && (
              <div className="space-y-8">
                <div className="border-b border-zinc-900 pb-4">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">DANH MỤC DỊCH VỤ TẬP LUYỆN</h1>
                  <p className="text-zinc-500 text-xs mt-1 max-w-xl">
                    Tại Elite Style Gym, chúng tôi thiết kế giáo trình thích ứng với thể trạng của từng học viên. Toàn bộ mức phí công khai minh bạch.
                  </p>
                </div>

                <BookingFlow
                  user={user}
                  authToken={authToken}
                  navigate={handleNavigate}
                />
              </div>
            )}

            {/* 3. SERVICE DETAILS PATH RENDER */}
            {currentPath.startsWith("/services/") && !currentPath.endsWith("/booking") && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-2 sm:p-10 space-y-8 max-w-7xl mx-auto shadow-2xl relative overflow-hidden">
                <button
                  onClick={() => handleNavigate("/services")}
                  className="inline-flex items-center gap-1 cursor-pointer text-zinc-400 hover:text-white transition text-xs font-semibold mb-2"
                >
                  <ArrowRight className="h-3.5 w-3.5 rotate-180" /> Quay lại danh mục
                </button>

                {loadingDetails ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-2 text-zinc-400">
                    <Loader2 className="animate-spin h-6 w-6 text-orange-500" />
                    <span className="text-sm">Đang nạp chi tiết mô tả dịch vụ...</span>
                  </div>
                ) : serviceDetails ? (
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
                      <div className="space-y-1.5">
                        <span className="inline-block px-2.5 py-0.5 rounded text-[10px] font-bold bg-orange-500/10 text-orange-400 border border-orange-500/25">
                          CHUYÊN ĐỀ PHÒNG TẬP
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                          {serviceDetails.name}
                        </h2>
                      </div>
                      <div className="text-left sm:text-right">
                        <span className="text-[10px] text-zinc-500 uppercase block font-bold">Mức phí 1 buổi hẹn</span>
                        <span className="text-2xl font-black text-orange-400">{formatCurrency(serviceDetails.price)}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div className="sm:col-span-2 space-y-4">
                        <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-widest">Mô Tả Chương Trình</h3>
                        <p className="text-sm text-zinc-400 leading-relaxed">
                          {serviceDetails.description || "Chương trình tập luyện khoa học được thiết kế trực quan giúp học viên cải thiện từng chuyển động và thúc đẩy thể lực tối ưu."}
                        </p>
                        <div className="p-4 rounded-xl bg-zinc-950/40 border border-zinc-800 text-xs text-zinc-400 space-y-1.5">
                          <p>⏱ <strong>Độ dài mỗi buổi:</strong> {serviceDetails.durationMinutes} phút</p>
                          <p>📌 <strong>Snapshot cam kết:</strong> Giáo trình tập chính xác, cam kết đo lường dinh dưỡng định kỳ cho học viên đăng ký.</p>
                        </div>
                      </div>

                      {/* Side Actions widget */}
                      <div className="p-5 rounded-2xl bg-zinc-950/60 border border-zinc-805 h-fit space-y-4 text-center">
                        <h4 className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Thực Hiện Đặt Ngay</h4>
                        <button
                          onClick={() => handleBookService(serviceDetails)}
                          className="w-full cursor-pointer py-3 rounded-xl text-black font-bold text-sm uppercase bg-orange-500 hover:bg-orange-400 transition-all shadow shadow-orange-500/10 active:scale-95"
                          id="svc-detail-book-btn"
                        >
                          Chọn khung giờ tập
                        </button>
                      </div>
                    </div>

                    {/* Eligible trainers carousel */}
                    <div className="space-y-4 mt-8 pt-6 border-t border-zinc-800">
                      <h3 className="text-sm font-bold text-zinc-200 uppercase tracking-widest">
                        Huấn luyện viên hỗ trợ ({serviceDetails.trainers?.length || 0})
                      </h3>
                      {serviceDetails.trainers && serviceDetails.trainers.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          {serviceDetails.trainers.map((pt: Trainer) => (
                            <div
                               key={pt.id}
                               className="p-4 rounded-xl bg-zinc-950/40 border border-zinc-805 flex items-center justify-between gap-4"
                             >
                              <div className="flex items-center gap-3">
                                <img
                                  src={pt.avatarUrl || "https://images.unsplash.com/photo-1548690312-e3b507d8c110?auto=format&fit=crop&q=80&w=300"}
                                  alt={pt.name}
                                  className="h-10 w-10 rounded-full object-cover shrink-0"
                                  referrerPolicy="no-referrer"
                                />
                                <div>
                                  <span className="block text-xs font-bold text-white">{pt.name}</span>
                                  <span className="text-[10px] text-zinc-400">{pt.experienceYears} năm kinh nghiệm</span>
                                </div>
                              </div>
                              <button
                                onClick={() => handleBookTrainer(pt)}
                                className="px-3 py-1 bg-orange-500/10 hover:bg-orange-500/20 text-orange-400 border border-orange-500/20 text-xs font-bold rounded-lg cursor-pointer"
                              >
                                Đặt lịch
                              </button>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-zinc-500 italic">Chưa chỉ định huấn luyện viên mặc định cho chương trình này.</p>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="text-center py-6 text-sm text-zinc-400">Không tìm thấy thông tin dịch vụ này.</p>
                )}
              </div>
            )}

            {/* 4. TRAINERS LIST PATH RENDER */}
            {currentPath === "/trainers" && (
              <div className="space-y-8">
                <div className="border-b border-zinc-900 pb-4">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">ĐỘI NGŨ HUẤN LUYỆN VIÊN CÁ NHÂN (PT)</h1>
                  <p className="text-zinc-500 text-xs mt-1 max-w-xl">
                    Đội ngũ chuyên gia được cấp văn bằng và chứng chỉ quốc tế chính quy. Chúng tôi hướng dẫn tỉ mỉ từng tư thế tập, đem lại hiệu quả bền vững nhất.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {homeTrainers.map((pt) => (
                    <TrainerCard
                      key={pt.id}
                      trainer={pt}
                      onBook={handleBookTrainer}
                      onViewDetails={handleViewTrainerType}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 5. TRAINER DETAILS PATH RENDER */}
            {currentPath.startsWith("/trainers/") && !currentPath.endsWith("/booking") && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-2 sm:p-10 space-y-8 max-w-7xl mx-auto shadow-2xl relative overflow-hidden">
                <button
                  onClick={() => handleNavigate("/trainers")}
                  className="inline-flex items-center gap-1 cursor-pointer text-zinc-400 hover:text-white transition text-xs font-semibold mb-2"
                >
                  <ArrowRight className="h-3.5 w-3.5 rotate-180" /> Quay lại tổ đội PT
                </button>

                {loadingDetails ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-2 text-zinc-400">
                    <Loader2 className="animate-spin h-6 w-6 text-orange-400" />
                    <span className="text-sm">Đang tải hồ sơ năng lực HLV...</span>
                  </div>
                ) : trainerDetails ? (
                  <div className="space-y-8">
                    {/* Upper profile split */}
                    <div className="flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between border-b border-zinc-800 pb-6">
                      <div className="flex items-center gap-4">
                        <img
                          src={trainerDetails.avatarUrl || "https://images.unsplash.com/photo-1548690312-e3b507d8c110?auto=format&fit=crop&q=80&w=300"}
                          alt={trainerDetails.name}
                          className="h-16 w-16 sm:h-24 sm:w-24 rounded-full object-cover border-2 border-orange-500 shadow"
                          referrerPolicy="no-referrer"
                        />
                        <div className="space-y-1">
                          <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-orange-500/10 text-orange-400 border border-orange-500/25 uppercase tracking-wide">
                            PT Chuyên Gia
                          </span>
                          <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">{trainerDetails.name}</h2>
                          <p className="text-xs text-zinc-500">{trainerDetails.experienceYears} năm kinh nghiệm huấn luyện</p>
                        </div>
                      </div>

                      <button
                        onClick={() => handleBookTrainer(trainerDetails)}
                        className="w-full sm:w-auto px-6 py-3 bg-orange-500 text-black font-extrabold hover:bg-orange-400 text-xs uppercase rounded-xl shadow cursor-pointer active:scale-95 transition-all"
                        id="trainer-detail-book-btn"
                      >
                        Đặt HLV tập ngay
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      <div className="sm:col-span-2 space-y-4">
                        <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-widest block">Tiểu sử & Triết lý rèn luyện</h3>
                        <p className="text-sm text-zinc-400 leading-relaxed">
                          {trainerDetails.bio || "Từng đào tạo cho hàng trăm học viên cải thiện vóc dáng thành công và cam kết học viên đạt 100% mục tiêu nếu tuân thủ chặt giáo trình."}
                        </p>
                        <div className="p-4 rounded-xl bg-zinc-950/40 border border-zinc-800 text-xs text-zinc-400 space-y-1.5">
                          <p>💪 <strong>Thế mạnh chuyên môn:</strong> {trainerDetails.specialties || "PT Cá nhân, Siết mỡ"}</p>
                          <p>📌 <strong>Giới tính:</strong> {trainerDetails.gender === "Male" ? "Nam" : "Nữ"}</p>
                        </div>
                      </div>

                      {/* Right list of services they support */}
                      <div className="p-5 rounded-2xl bg-zinc-950/60 border border-zinc-800">
                        <h4 className="text-xs text-zinc-200 font-extrabold uppercase tracking-wider mb-4">Chương trình phụ trách</h4>
                        {trainerDetails.services && trainerDetails.services.length > 0 ? (
                           <div className="space-y-3">
                             {trainerDetails.services.map((svc: Service) => (
                               <button
                                 key={svc.id}
                                 onClick={() => handleBookService(svc)}
                                 className="block w-full text-left p-3 rounded-lg bg-zinc-900 border border-zinc-800 hover:border-orange-500/40 transition cursor-pointer"
                               >
                                 <span className="block text-xs font-bold text-white mb-1">{svc.name}</span>
                                 <span className="text-[10px] text-orange-400 font-mono block">{svc.durationMinutes} phút | {formatCurrency(svc.price)}</span>
                               </button>
                             ))}
                           </div>
                        ) : (
                          <p className="text-xs text-zinc-550 italic">Chưa liên kết chương trình cụ thể.</p>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-center py-6 text-sm text-zinc-400">Không tìm thấy thông tin huấn luyện viên này.</p>
                )}
              </div>
            )}

            {/* 6. BOOKING PATH RENDER */}
            {currentPath === "/booking" && (
              <div className="space-y-6">
                <div className="text-center max-w-md mx-auto space-y-1">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">HỆ THỐNG ĐẶT LỊCH HẸN</h1>
                  <p className="text-zinc-550 text-xs">
                    Cập nhật thời gian làm việc trực tuyến của huấn luyện viên. Lập yêu cầu duyệt lịch chỉ trong 4 phút.
                  </p>
                </div>

                <BookingFlow
                  user={user}
                  authToken={authToken}
                  navigate={handleNavigate}
                  initialServiceId={presetServiceId}
                  initialTrainerId={presetTrainerId}
                />
              </div>
            )}

            {/* 7. LOGIN PATH RENDER */}
            {isAdminRoute && (
              <AdminDashboard
                user={user}
                authToken={authToken}
                navigate={handleNavigate}
                activeTab={activeAdminTab}
                currentPath={currentPath}
              />
            )}

            {/* 7. LOGIN PATH RENDER */}
            {currentPath === "/login" && (
              <LoginForm
                onSuccess={(data) => handleAuthSuccess(data)}
                onNavigateToRegister={() => handleNavigate("/register")}
              />
            )}

            {/* 8. REGISTER PATH RENDER */}
            {currentPath === "/register" && (
              <RegisterForm
                onSuccess={(data) => handleAuthSuccess(data)}
                onNavigateToLogin={() => handleNavigate("/login")}
              />
            )}

            {/* 9. MY-BOOKINGS PATH RENDER */}
            {currentPath === "/my-bookings" && (
              <div className="space-y-8 max-w-4xl mx-auto">
                <div className="border-b border-zinc-900 pb-4">
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">LỊCH SỬ ĐẶT LỊCH CỦA BẠN</h1>
                  <p className="text-zinc-500 text-xs mt-1 max-w-md">
                    Danh sách các buổi tập luyện 1-kèm-1 tài khoản của học viên đang đăng ký hoặc đã hoàn tất.
                  </p>
                </div>

                {loadingBookings ? (
                  <div className="flex flex-col items-center justify-center py-12 gap-2 text-zinc-400">
                    <Loader2 className="animate-spin h-6 w-6 text-orange-400" />
                    <span className="text-sm">Đang tải lịch tập của bạn...</span>
                  </div>
                ) : !authToken ? (
                  <div className="bg-zinc-900 border border-zinc-800 p-8 rounded-2xl text-center space-y-4 max-w-md mx-auto">
                    <p className="text-zinc-400 text-sm">Vui lòng đăng nhập tài khoản để xem các lịch tập chi tiết đã được xếp.</p>
                    <button
                      onClick={() => handleNavigate("/login")}
                      className="py-2.5 px-5 bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold rounded-xl cursor-pointer transition-all"
                    >
                      Đăng nhập học viên
                    </button>
                  </div>
                ) : myBookings.length === 0 ? (
                  <div className="text-center py-12 border border-zinc-800 bg-zinc-900/10 rounded-2xl">
                    <BookmarkCheck className="h-10 w-10 text-zinc-650 mx-auto mb-3" />
                    <p className="text-sm text-zinc-400">Bạn chưa có bất kỳ buổi hẹn tập luyện nào.</p>
                    <button
                      onClick={() => handleNavigate("/booking")}
                      className="mt-4 px-4 py-2 bg-orange-550/10 text-orange-400 border border-orange-500/20 text-xs rounded-xl hover:bg-orange-500/20 transition-all cursor-pointer"
                    >
                      Đăng ký buổi tập đầu tiên
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {myBookings.map((bk) => (
                      <div
                        key={bk.id}
                        className="bg-zinc-900 p-5 rounded-2xl border border-zinc-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-5 hover:border-zinc-700 transition"
                      >
                        <div className="space-y-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs text-zinc-500 font-mono">CODE: {bk.id.substring(0, 8).toUpperCase()}</span>
                            <span className="text-zinc-750 font-medium">•</span>
                            <BookingStatusBadge status={bk.status} />
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-1.5 text-sm">
                            <p className="text-zinc-400">
                              Dịch vụ:{" "}
                              <strong className="text-white">
                                {bk.serviceNameSnapshot || bk.service?.name}
                              </strong>{" "}
                              ({bk.serviceDurationSnapshot || bk.service?.durationMinutes} phút)
                            </p>
                            <p className="text-zinc-400">
                              Huấn luyện viên:{" "}
                              <strong className="text-white">
                                {bk.trainer?.name}
                              </strong>
                            </p>
                            <p className="text-zinc-400">
                              Thời gian:{" "}
                              <span className="text-orange-400 font-semibold font-mono">
                                {formatTimeOnly(bk.startTime)} - {formatTimeOnly(bk.endTime)}
                              </span>{" "}
                              | {formatDateLong(bk.startTime)}
                            </p>
                            <p className="text-zinc-400">
                              Tổng cộng:{" "}
                              <span className="text-orange-400 font-extrabold font-mono">
                                {formatCurrency(bk.priceSnapshot)}
                              </span>
                            </p>
                          </div>

                          {/* Message box details */}
                          {bk.customerMessage && (
                            <div className="mt-2 text-xs text-zinc-500 bg-zinc-950/40 p-2.5 rounded-xl border border-zinc-800 leading-relaxed italic">
                              " {bk.customerMessage} "
                            </div>
                          )}
                        </div>

                        {bk.status === "PENDING" && (
                          <span className="text-xs text-amber-400 shrink-0 font-medium bg-amber-500/5 px-3 py-1 rounded-xl border border-amber-500/10">
                            Đang xếp lịch tập...
                          </span>
                        )}
                        {bk.status === "APPROVED" && (
                          <span className="text-xs text-emerald-400 shrink-0 font-bold bg-emerald-500/5 px-3 py-1 rounded-xl border border-emerald-500/10 inline-flex items-center gap-1">
                            <CheckCircle className="h-3.5 w-3.5" />
                            Đã chốt giờ tập
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {!isAdminRoute && <Footer navigate={handleNavigate} />}
    </div>
  );
}
