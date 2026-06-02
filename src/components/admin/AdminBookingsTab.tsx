import BookingStatusBadge from "../BookingStatusBadge";
import { Booking } from "../../types";
import { formatDateLong, formatTimeOnly } from "../../lib/format";

interface AdminBookingsTabProps {
  bookings: Booking[];
  onUpdateBookingStatus: (bookingId: string, status: string) => void;
  canManage: boolean;
}

export default function AdminBookingsTab({ bookings, onUpdateBookingStatus, canManage }: AdminBookingsTabProps) {
  return (
    <div className="space-y-3">
      {bookings.map((booking) => (
        <div key={booking.id} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <BookingStatusBadge status={booking.status} />
              <span className="text-xs text-zinc-500 font-mono">{booking.id.slice(0, 8).toUpperCase()}</span>
            </div>
            <p className="text-sm font-bold text-white">{booking.customerName} - {booking.customerPhone}</p>
            <p className="text-xs text-zinc-400 mt-1">
              {booking.serviceNameSnapshot || booking.service?.name} với {booking.trainer?.name} | {formatTimeOnly(booking.startTime)} - {formatTimeOnly(booking.endTime)} | {formatDateLong(booking.startTime)}
            </p>
          </div>
          <select
            className="admin-input max-w-[180px]"
            value={booking.status}
            disabled={!canManage}
            onChange={(event) => onUpdateBookingStatus(booking.id, event.target.value)}
          >
            <option value="PENDING">Chờ duyệt</option>
            <option value="APPROVED">Xác nhận</option>
            <option value="REJECTED">Từ chối</option>
            <option value="CANCELLED">Đã hủy</option>
            <option value="COMPLETED">Hoàn thành</option>
          </select>
        </div>
      ))}
    </div>
  );
}
