import { Activity, CalendarClock, Dumbbell, Users2 } from "lucide-react";
import BookingStatusBadge from "../BookingStatusBadge";
import { Booking } from "../../types";
import { formatCurrency, formatDateLong, formatTimeOnly } from "../../lib/format";

interface AdminOverviewTabProps {
  summary: any;
  bookingStats: any;
  upcomingBookings: Booking[];
  navigate: (path: string) => void;
}

export default function AdminOverviewTab({
  summary,
  bookingStats,
  upcomingBookings,
  navigate,
}: AdminOverviewTabProps) {
  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Dịch vụ", value: summary?.services || 0, icon: Dumbbell },
          { label: "HLV", value: summary?.trainers || 0, icon: Users2 },
          { label: "Lịch chờ duyệt", value: summary?.pendingBookings || 0, icon: CalendarClock },
          { label: "Khách hàng", value: summary?.customers || 0, icon: Activity },
        ].map((item) => (
          <div key={item.label} className="bg-zinc-900/60 border border-zinc-800 rounded-2xl p-5">
            <item.icon className="h-5 w-5 text-orange-400 mb-4" />
            <p className="text-3xl font-black text-white">{item.value}</p>
            <p className="text-xs uppercase tracking-wider text-zinc-500 font-bold mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-sm font-extrabold text-white uppercase">Lịch tập cần điều phối</h2>
              <p className="text-xs text-zinc-500 mt-1">Ưu tiên lịch chờ duyệt và lịch sắp diễn ra.</p>
            </div>
            <button
              onClick={() => navigate("/admin/bookings")}
              className="text-xs font-bold text-orange-400 hover:text-orange-300"
            >
              Xem tất cả
            </button>
          </div>

          <div className="space-y-3">
            {upcomingBookings.length === 0 ? (
              <p className="text-sm text-zinc-500">Chưa có lịch cần xử lý.</p>
            ) : (
              upcomingBookings.map((booking) => (
                <div
                  key={booking.id}
                  className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-2">
                      <BookingStatusBadge status={booking.status} />
                      <span className="text-xs text-zinc-500 font-mono">{booking.id.slice(0, 8).toUpperCase()}</span>
                    </div>
                    <p className="text-sm font-bold text-white">{booking.customerName} - {booking.customerPhone}</p>
                    <p className="text-xs text-zinc-400 mt-1">
                      {booking.serviceNameSnapshot || booking.service?.name} | {booking.trainer?.name} | {formatTimeOnly(booking.startTime)} - {formatTimeOnly(booking.endTime)}
                    </p>
                  </div>
                  <span className="text-xs text-zinc-500">{formatDateLong(booking.startTime)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5">
          <h2 className="text-sm font-extrabold text-white uppercase mb-4">Phễu vận hành</h2>
          <div className="space-y-3">
            {[
              ["Chờ duyệt", bookingStats.pending, "text-amber-300"],
              ["Đã xác nhận", bookingStats.approved, "text-emerald-300"],
              ["Hoàn thành", bookingStats.completed, "text-sky-300"],
              ["Từ chối", bookingStats.rejected, "text-rose-300"],
              ["Doanh thu snapshot", formatCurrency(bookingStats.revenue), "text-orange-300"],
            ].map(([label, value, color]) => (
              <div key={label} className="flex items-center justify-between rounded-xl bg-zinc-950/40 border border-zinc-800 p-3">
                <span className="text-xs text-zinc-400">{label}</span>
                <span className={`text-lg font-black ${color}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
