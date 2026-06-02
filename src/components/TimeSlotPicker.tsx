import { CalendarRange, Info, UserCheck, Clock, Check } from "lucide-react";
import { TimeSlot } from "../types";
import { formatTimeOnly } from "../lib/format";

interface TimeSlotPickerProps {
  slots: TimeSlot[];
  selectedSlot: TimeSlot | null;
  onSelectSlot: (slot: TimeSlot) => void;
  loading: boolean;
}

export default function TimeSlotPicker({
  slots,
  selectedSlot,
  onSelectSlot,
  loading,
}: TimeSlotPickerProps) {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-3 text-zinc-400 border border-zinc-800 bg-zinc-900/15 rounded-2xl">
        <svg
          className="animate-spin h-6 w-6 text-orange-400"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            document-id="loader-circle"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
        <span className="text-sm font-medium text-zinc-400 font-sans">Đang tải lịch của HLV...</span>
      </div>
    );
  }

  if (slots.length === 0) {
    return (
      <div className="text-center py-10 px-4 border border-zinc-800/80 rounded-2xl bg-zinc-900/10 flex flex-col items-center justify-center gap-3">
        <CalendarRange className="h-8 w-8 text-zinc-600" />
        <div>
          <p className="text-sm font-bold text-zinc-200">Không có khung giờ làm việc</p>
          <p className="text-xs text-zinc-500 mt-1 max-w-[280px]">
            HLV không có lịch làm việc trong ngày đã chọn hoặc đã kín lịch. Vui lòng chọn một ngày khác.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-zinc-400 text-xs py-1 px-2 border border-zinc-800 rounded-lg bg-zinc-900/20 max-w-fit">
        <Info className="h-3.5 w-3.5 text-orange-400 flex-shrink-0" />
        <span>Vui lòng chọn 1 khung giờ trống bên dưới để đăng ký lịch tập.</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {slots.map((slot, i) => {
          const isSelected = selectedSlot?.startTime === slot.startTime;
          const labelTime = `${formatTimeOnly(slot.startTime)} - ${formatTimeOnly(slot.endTime)}`;

          if (slot.status === "PENDING") {
            // Pending schedule (disable)
            return (
              <div
                key={i}
                className="p-4 rounded-xl border border-amber-500/10 bg-amber-500/5 flex flex-col justify-between opacity-80"
              >
                <div className="flex justify-between items-center text-xs text-amber-400 font-bold mb-2">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {labelTime}
                  </span>
                  <span className="bg-amber-400/10 border border-amber-500/20 px-2 py-0.5 rounded text-[10px]">
                    ĐANG CHỜ DUYỆT
                  </span>
                </div>
                <div className="space-y-0.5 text-zinc-400 text-xs font-mono">
                  <p>Khách: <span className="font-semibold text-zinc-350">{slot.maskedCustomerName}</span></p>
                  <p>SĐT: <span className="font-semibold text-zinc-350">{slot.maskedCustomerPhone}</span></p>
                </div>
              </div>
            );
          }

          if (slot.status === "BOOKED") {
            // Approved occupied schedule (disable)
            return (
              <div
                key={i}
                className="p-4 rounded-xl border border-rose-500/10 bg-rose-500/5 flex flex-col justify-between opacity-80"
              >
                <div className="flex justify-between items-center text-xs text-rose-400 font-bold mb-2">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {labelTime}
                  </span>
                  <span className="bg-rose-400/10 border border-rose-500/20 px-2 py-0.5 rounded text-[10px]">
                    ĐÃ ĐẶT
                  </span>
                </div>
                <div className="space-y-0.5 text-zinc-400 text-xs font-mono">
                  <p>Khách: <span className="font-semibold text-zinc-350">{slot.maskedCustomerName}</span></p>
                  <p>SĐT: <span className="font-semibold text-zinc-350">{slot.maskedCustomerPhone}</span></p>
                </div>
              </div>
            );
          }

          // Available slot (active)
          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelectSlot(slot)}
              className={`p-4 rounded-xl text-left border cursor-pointer transition-all duration-200 flex items-center justify-between group ${
                isSelected
                  ? "bg-zinc-800 border-orange-500 text-white shadow-lg shadow-orange-500/5"
                  : "bg-zinc-900/60 border-zinc-805 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/40"
              }`}
            >
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-white">
                  <Clock className="w-3.5 h-3.5 text-orange-400" />
                  {labelTime}
                </span>
                <p className="text-xs text-orange-450 font-semibold group-hover:text-orange-400 transition-colors">
                  Khung giờ trống • Sẵn sàng
                </p>
              </div>

              {isSelected ? (
                <span className="h-6 w-6 rounded-lg bg-orange-500 text-black flex items-center justify-center">
                  <Check className="h-4 w-4 stroke-[3px]" />
                </span>
              ) : (
                <span className="h-5 w-5 rounded-lg border border-zinc-700 group-hover:border-zinc-500 transition-colors" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
