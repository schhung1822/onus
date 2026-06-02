import { useEffect, useMemo, useState } from "react";
import { CalendarDays, ChevronLeft, ChevronRight, Save } from "lucide-react";

interface AdminTrainerWorkScheduleTabProps {
  trainers: any[];
  onSave: (
    trainerId: string,
    payload: {
      year: number;
      month: number;
      workingDates: string[];
      startTime: string;
      endTime: string;
      slotDurationMinutes: number;
    }
  ) => void;
  canManage: boolean;
}

const weekdayLabels = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
const defaultStartTime = "08:00";
const defaultEndTime = "18:00";
const defaultSlotDurationMinutes = 60;

const toDateKey = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getMonthDays = (year: number, monthIndex: number) => {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  return Array.from({ length: daysInMonth }, (_, index) => new Date(year, monthIndex, index + 1));
};

const getAvailabilityForDate = (trainer: any, dateKey: string) => {
  const specificRules = (trainer?.availabilities || []).filter((item: any) => item.specificDate === dateKey);
  if (specificRules.length > 0) {
    return {
      hasOverride: true,
      isWorking: specificRules.some((item: any) => item.isAvailable),
    };
  }

  const dayOfWeek = new Date(`${dateKey}T00:00:00`).getDay();
  return {
    hasOverride: false,
    isWorking: (trainer?.availabilities || []).some(
      (item: any) => item.specificDate === null && item.dayOfWeek === dayOfWeek && item.isAvailable
    ),
  };
};

const buildSelectedDates = (trainer: any, monthDays: Date[]) => {
  const selected = new Set<string>();
  monthDays.forEach((date) => {
    const dateKey = toDateKey(date);
    if (getAvailabilityForDate(trainer, dateKey).isWorking) {
      selected.add(dateKey);
    }
  });
  return selected;
};

export default function AdminTrainerWorkScheduleTab({ trainers, onSave, canManage }: AdminTrainerWorkScheduleTabProps) {
  const now = new Date();
  const [visibleMonth, setVisibleMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [selectedDatesByTrainer, setSelectedDatesByTrainer] = useState<Record<string, Set<string>>>({});

  const year = visibleMonth.getFullYear();
  const monthIndex = visibleMonth.getMonth();
  const monthDays = useMemo(() => getMonthDays(year, monthIndex), [year, monthIndex]);
  const leadingBlankDays = monthDays[0]?.getDay() || 0;
  const todayKey = toDateKey(new Date());

  useEffect(() => {
    const next: Record<string, Set<string>> = {};
    trainers.forEach((trainer) => {
      next[trainer.id] = buildSelectedDates(trainer, monthDays);
    });
    setSelectedDatesByTrainer(next);
  }, [trainers, year, monthIndex]);

  const moveMonth = (offset: number) => {
    setVisibleMonth(new Date(year, monthIndex + offset, 1));
  };

  const toggleDate = (trainerId: string, dateKey: string) => {
    if (!canManage) return;
    setSelectedDatesByTrainer((prev) => {
      const current = new Set(prev[trainerId] || []);
      if (current.has(dateKey)) {
        current.delete(dateKey);
      } else {
        current.add(dateKey);
      }
      return {
        ...prev,
        [trainerId]: current,
      };
    });
  };

  const saveTrainerSchedule = (trainer: any) => {
    if (!canManage) return;
    const selectedDates = selectedDatesByTrainer[trainer.id] || new Set<string>();
    onSave(trainer.id, {
      year,
      month: monthIndex + 1,
      workingDates: Array.from<string>(selectedDates).sort(),
      startTime: defaultStartTime,
      endTime: defaultEndTime,
      slotDurationMinutes: defaultSlotDurationMinutes,
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-white">Quản lý lịch làm việc PT</h2>
          <p className="text-xs text-zinc-500">
            Tất cả PT hiện thị trên cùng một trang. Chọn ngày làm việc trong tháng, ngày không chọn sẽ là ngày nghỉ.
          </p>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => moveMonth(-1)}
            className="inline-flex items-center justify-center rounded-xl border border-zinc-800 px-3 py-3 text-zinc-300 hover:bg-zinc-900 hover:text-white"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setVisibleMonth(new Date(now.getFullYear(), now.getMonth(), 1))}
            className="rounded-xl border border-zinc-800 px-4 py-3 text-sm font-bold text-zinc-300 hover:bg-zinc-900 hover:text-white"
          >
            Tháng này
          </button>
          <button
            type="button"
            onClick={() => moveMonth(1)}
            className="inline-flex items-center justify-center rounded-xl border border-zinc-800 px-3 py-3 text-zinc-300 hover:bg-zinc-900 hover:text-white"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 px-4 py-3 text-sm text-zinc-300">
        <span className="font-extrabold text-white">Tháng {monthIndex + 1}/{year}</span>
        <span className="ml-2 text-xs text-zinc-500">
          Xếp lịch làm việc cho từng PT. Ngày được chọn là ngày làm việc, ngày không được chọn là ngày nghỉ. Nhấn "Lưu" để áp dụng thay đổi.
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        {trainers.map((trainer) => {
          const selectedDates = selectedDatesByTrainer[trainer.id] || new Set<string>();

          return (
            <section key={trainer.id} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-4">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4 shrink-0 text-orange-400" />
                    <h3 className="truncate text-sm font-extrabold text-white">{trainer.name}</h3>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    {selectedDates.size}/{monthDays.length} ngày làm việc
                  </p>
                </div>
                {canManage ? <button
                  type="button"
                  onClick={() => saveTrainerSchedule(trainer)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2 text-xs font-extrabold text-black hover:bg-orange-400"
                >
                  <Save className="h-3.5 w-3.5" />
                  Lưu
                </button> : null}
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-[10px] font-bold uppercase tracking-wider text-zinc-500">
                {weekdayLabels.map((label) => (
                  <div key={label} className="py-1">{label}</div>
                ))}
              </div>

              <div className="mt-1.5 grid grid-cols-7 gap-1.5">
                {Array.from({ length: leadingBlankDays }).map((_, index) => (
                  <div key={`blank-${trainer.id}-${index}`} className="aspect-square rounded-lg border border-zinc-900 bg-zinc-950/30" />
                ))}
                {monthDays.map((date) => {
                  const dateKey = toDateKey(date);
                  const isSelected = selectedDates.has(dateKey);
                  const isToday = dateKey === todayKey;

                  return (
                    <button
                      key={`${trainer.id}-${dateKey}`}
                      type="button"
                      onClick={() => toggleDate(trainer.id, dateKey)}
                      disabled={!canManage}
                      className={`aspect-square rounded-lg border p-1.5 text-left transition ${
                        isSelected
                          ? "border-orange-500 bg-orange-500 text-black"
                          : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-600"
                      } ${canManage ? "" : "cursor-default"}`}
                    >
                      <div className="flex h-full flex-col justify-between">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-black">{date.getDate()}</span>
                          {isToday && <span className={`h-1.5 w-1.5 rounded-full ${isSelected ? "bg-black" : "bg-orange-400"}`} />}
                        </div>
                        <span className={`truncate text-[9px] font-bold ${isSelected ? "text-black/70" : "text-zinc-500"}`}>
                          {isSelected ? "Đi làm" : "Nghỉ"}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
