import { useState } from "react";
import { Calendar, LogOut, Menu, ShieldCheck, User, X } from "lucide-react";
import { UserSession } from "../types";

interface NavbarProps {
  currentPath: string;
  navigate: (path: string) => void;
  user: UserSession | null;
  onLogout: () => void;
}

export default function Navbar({ currentPath, navigate, user, onLogout }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isAdminRoute = currentPath === "/admin" || currentPath.startsWith("/admin/");
  const isStaff = ["ADMIN", "PT", "SALE"].includes(String(user?.role || "").toUpperCase());

  const navItems = [
    { name: "Trang Chủ", path: "/" },
    { name: "Dịch Vụ", path: "/services" },
    { name: "Đội Ngũ HLV", path: "/trainers" },
    ...(isStaff ? [{ name: "Admin", path: "/admin" }] : []),
    ...(user && !isStaff ? [{ name: "Lịch Của Tôi", path: "/my-bookings" }] : []),
    ...(!isStaff ? [{ name: "Đặt Lịch Ngay", path: "/booking", highlight: true }] : []),
  ];

  const handleNavClick = (path: string) => {
    navigate(path);
    setMobileMenuOpen(false);
  };

  const renderNavButton = (item: { name: string; path: string; highlight?: boolean }) => {
    const isActive = currentPath === item.path || currentPath.startsWith(item.path + "/");

    if (item.highlight) {
      return (
        <button
          key={item.path}
          onClick={() => handleNavClick(item.path)}
          className="ml-3 cursor-pointer inline-flex items-center px-4 py-2 border border-transparent text-sm font-semibold rounded-xl text-black bg-orange-500 hover:bg-orange-400 shadow-md shadow-orange-500/10 transition-all duration-200 transform active:scale-95"
          id="nav-booking-btn"
        >
          <Calendar className="mr-1.5 h-4 w-4" />
          {item.name}
        </button>
      );
    }

    return (
      <button
        key={item.path}
        onClick={() => handleNavClick(item.path)}
        className={`px-3 py-2 cursor-pointer rounded-xl text-sm font-medium transition-all duration-200 ${
          isActive
            ? "bg-zinc-800 text-orange-400 font-semibold"
            : "text-zinc-350 hover:bg-zinc-800 hover:text-white"
        }`}
      >
        {item.path === "/admin" ? <ShieldCheck className="inline h-3.5 w-3.5 mr-1" /> : null}
        {item.name}
      </button>
    );
  };

  return (
    <nav className="bg-zinc-950/80 border-b border-zinc-800 text-white sticky top-0 z-50 backdrop-blur-md shadow-md">
      <div className={isAdminRoute ? "w-full px-4 sm:px-6 lg:px-8" : "max-w-7xl mx-auto px-2"}>
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center cursor-pointer" onClick={() => handleNavClick("/")}>
            <img
              src="/logo_onus.webp"
              alt="ONUS Private Fitness"
              className="h-10 w-auto max-w-[150px] object-contain"
            />
          </div>

          <div className="hidden md:flex items-center space-x-1">
            {navItems.map(renderNavButton)}

            <div className="ml-4 pl-4 border-l border-zinc-850 flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-zinc-800/80 px-3.5 py-1.5 rounded-xl border border-zinc-700">
                    <User className="h-4 w-4 text-orange-400" />
                    <span className="text-xs font-medium text-zinc-200">{user.name}</span>
                  </div>
                  <button
                    onClick={onLogout}
                    className="p-2 text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all duration-200 cursor-pointer"
                    title="Đăng xuất"
                  >
                    <LogOut className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleNavClick("/login")}
                    className="px-3 py-2 cursor-pointer text-sm font-medium text-zinc-350 hover:text-white rounded-xl hover:bg-zinc-800 transition-all"
                  >
                    Đăng Nhập
                  </button>
                  <button
                    onClick={() => handleNavClick("/register")}
                    className="px-3 py-2 cursor-pointer text-sm font-medium text-orange-450 hover:text-orange-400 bg-orange-500/10 rounded-xl border border-orange-500/20 hover:bg-orange-500/20 transition-all"
                  >
                    Đăng Ký
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center md:hidden">
            {user ? (
              <span className="text-xs mr-3 font-medium text-orange-450 max-w-[100px] truncate">{user.name}</span>
            ) : null}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="inline-flex items-center justify-center p-2 rounded-xl text-zinc-400 hover:text-white hover:bg-zinc-800 focus:outline-none transition-all"
              id="mobile-menu-toggle"
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-zinc-950 border-t border-zinc-850 px-2 pt-2 pb-4 space-y-1 sm:px-3">
          {navItems.map((item) => (
            <button
              key={item.path}
              onClick={() => handleNavClick(item.path)}
              className={`block w-full text-left px-3 py-2 rounded-xl text-base font-medium ${
                currentPath === item.path
                  ? "bg-zinc-800 text-orange-400 font-semibold"
                  : "text-zinc-350 hover:bg-zinc-800 hover:text-white"
              } ${item.highlight ? "text-orange-400 font-semibold border border-orange-500/20 bg-orange-500/5 mt-2" : ""}`}
            >
              {item.name}
            </button>
          ))}

          <div className="pt-4 pb-2 border-t border-zinc-855 mt-4 space-y-2">
            {user ? (
              <div className="px-3 space-y-2">
                <div className="flex items-center gap-2 py-2 text-sm text-zinc-330">
                  <User className="h-4 w-4 text-orange-400" />
                  <span>{user.name} ({user.phone || user.email})</span>
                </div>
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 border border-zinc-700 hover:bg-rose-500/10 hover:text-rose-400 rounded-xl text-sm font-medium text-zinc-330 transition-all"
                >
                  <LogOut className="h-4 w-4" />
                  Đăng xuất
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2 px-3">
                <button
                  onClick={() => handleNavClick("/login")}
                  className="w-full text-center py-2 px-3 border border-zinc-700 bg-zinc-850 hover:bg-zinc-750 text-zinc-200 rounded-xl text-sm font-medium transition-all"
                >
                  Đăng Nhập
                </button>
                <button
                  onClick={() => handleNavClick("/register")}
                  className="w-full text-center py-2 px-3 bg-orange-500 text-black hover:bg-orange-400 font-semibold rounded-xl text-sm transition-all"
                >
                  Đăng Ký
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
