import { useState, useEffect } from "react";
import { Clock, Calendar, Check, AlertTriangle, ArrowLeft } from "lucide-react";
import { Trainer, Service, TimeSlot } from "../types";
import { formatDateLong, formatDateQuery } from "../lib/format";
import TimeSlotPicker from "./TimeSlotPicker";

interface BookingStepDateTimeProps {
  selectedService: Service | null;
  selectedTrainer: Trainer | null;
  selectedSlot: TimeSlot | null;
  onSelectSlot: (slot: TimeSlot | null) => void;
  selectedDateStr: string;
  onSelectDateStr: (date: string) => void;
}

export default function BookingStepDateTime({
  selectedService,
  selectedTrainer,
  selectedSlot,
  onSelectSlot,
  selectedDateStr,
  onSelectDateStr,
}: BookingStepDateTimeProps) {
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generate sequence of next 7 days starting from today for our beautiful horizontal strip picker
  const [days, setDays] = useState<{ label: string; dateStr: string; numberDay: string }[]>([]);

  useEffect(() => {
    const list = [];
    const weekdays = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
    
    for (let i = 0; i < 7; i++) {
      const d = new Date();
      d.setDate(d.getDate() + i);

      const computedDateStr = formatDateQuery(d);
      const isToday = i === 0;

      list.push({
        label: isToday ? "Hôm nay" : weekdays[d.getDay()],
        dateStr: computedDateStr,
        numberDay: String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0"),
      });
    }
    setDays(list);

    // Default select today's date on initial render
    if (!selectedDateStr && list.length > 0) {
      onSelectDateStr(list[0].dateStr);
    }
  }, []);

  // Fetch slots whenever service, trainer, or date changes
  useEffect(() => {
    if (!selectedService || !selectedTrainer || !selectedDateStr) return;

    let activeFetch = true;
    const fetchSlots = async () => {
      setLoading(true);
      setError(null);
      try {
        const query = `/api/slots?serviceId=${selectedService.id}&trainerId=${selectedTrainer.id}&date=${selectedDateStr}`;
        const res = await fetch(query);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Rất tiếc, đã xảy ra lỗi khi tạo danh mục giờ tập.");
        }

        if (activeFetch) {
          setSlots(data);
        }
      } catch (err: any) {
        if (activeFetch) {
          setError(err.message || "Không thể đồng bộ lịch của HLV.");
        }
      } finally {
        if (activeFetch) {
          setLoading(false);
        }
      }
    };

    fetchSlots();

    return () => {
      activeFetch = false;
    };
  }, [selectedService, selectedTrainer, selectedDateStr]);

  // Handle date click
  const handleDateClick = (dateStr: string) => {
    onSelectDateStr(dateStr);
    onSelectSlot(null); // Reset chosen slot to force user to re-select on date change
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="h-2 w-2 rounded-full bg-orange-405 animate-ping" />
        <h3 className="text-lg font-bold text-white tracking-tight">Bước 3: Chọn ngày và khung giờ tập</h3>
      </div>

      {/* Selected snaps banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pb-2">
        {selectedService && (
          <div className="p-4 rounded-xl bg-zinc-800/40 border border-zinc-750 text-xs">
            <span className="block text-zinc-500 font-bold uppercase tracking-wider mb-1">Dịch vụ đã chọn</span>
            <span className="text-sm font-bold text-orange-400">{selectedService.name} ({selectedService.durationMinutes} phút)</span>
          </div>
        )}
        {selectedTrainer && (
          <div className="p-4 rounded-xl bg-zinc-800/40 border border-zinc-750 text-xs">
            <span className="block text-zinc-500 font-bold uppercase tracking-wider mb-1">Huấn luyện viên</span>
            <span className="text-sm font-bold text-orange-400">{selectedTrainer.name}</span>
          </div>
        )}
      </div>

      {/* Horizontal scrolling strip date picker */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">
          Chọn ngày tập luyện
        </label>
        <div className="flex gap-2 overflow-x-auto p-2 scrollbar-none">
          {days.map((day) => {
            const isSelected = selectedDateStr === day.dateStr;
            return (
              <button
                key={day.dateStr}
                type="button"
                onClick={() => handleDateClick(day.dateStr)}
                className={`p-3 rounded-xl border flex flex-col items-center justify-center min-w-[90px] cursor-pointer transition-all duration-200 ${
                  isSelected
                    ? "bg-zinc-800 border-orange-500 text-white shadow-md shadow-orange-500/5 scale-105"
                    : "bg-zinc-900/40 border-zinc-805 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                }`}
                id={`date-pill-${day.dateStr}`}
              >
                <span className="text-[10px] font-bold block mb-1">{day.label}</span>
                <span className="text-sm font-extrabold font-sans block">{day.numberDay}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Slots picker details panel */}
      <div className="space-y-2 mt-4">
        <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
          Khung giờ tập có sẵn
        </label>

        {error ? (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-xl text-xs flex items-start gap-2.5">
            <AlertTriangle className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <div>
              <p className="font-bold">Lỗi đồng bộ lịch tập</p>
              <p className="mt-1 leading-relaxed">{error}</p>
            </div>
          </div>
        ) : (
          <TimeSlotPicker
            slots={slots}
            selectedSlot={selectedSlot}
            onSelectSlot={onSelectSlot}
            loading={loading}
          />
        )}
      </div>
    </div>
  );
}
