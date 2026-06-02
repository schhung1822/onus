import { useMemo, useState } from "react";
import { CalendarClock, LayoutGrid, MoreVertical, Plus, Table2, UserRound, Users2 } from "lucide-react";
import BookingStatusBadge from "../BookingStatusBadge";
import { formatCurrency, formatDateLong, formatTimeOnly } from "../../lib/format";

type ScheduleViewMode = "table" | "trainer" | "customer";
type DateFilterMode = "all" | "today" | "tomorrow" | "afterTomorrow" | "custom";

interface AdminScheduleTabProps {
  rows: any[];
  trainers: any[];
  dayLabels: string[];
  onCreate: () => void;
  onEdit: (booking: any) => void;
  onDeleteAvailability: (id: string) => void;
  canManage: boolean;
}

const getLocalDateKey = (value: Date | string) => {
  const date = typeof value === "string" ? new Date(value) : value;
  if (Number.isNaN(date.getTime())) return "";
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const addDays = (days: number) => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return getLocalDateKey(date);
};

const dateFilterOptions: { id: DateFilterMode; label: string; dateKey?: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "today", label: "Hôm nay", dateKey: addDays(0) },
  { id: "tomorrow", label: "Ngày mai", dateKey: addDays(1) },
  { id: "afterTomorrow", label: "Ngày kia", dateKey: addDays(2) },
  { id: "custom", label: "Tùy chọn" },
];

export default function AdminScheduleTab({
  rows,
  trainers,
  dayLabels,
  onCreate,
  onEdit,
  onDeleteAvailability,
  canManage,
}: AdminScheduleTabProps) {
  const [viewMode, setViewMode] = useState<ScheduleViewMode>("table");
  const [dateFilterMode, setDateFilterMode] = useState<DateFilterMode>("all");
  const [customDate, setCustomDate] = useState(getLocalDateKey(new Date()));

  const activeDateKey = useMemo(() => {
    if (dateFilterMode === "custom") return customDate;
    return dateFilterOptions.find((item) => item.id === dateFilterMode)?.dateKey || "";
  }, [customDate, dateFilterMode]);

  const filteredRows = useMemo(() => {
    if (!activeDateKey) return rows;
    return rows.filter((booking) => getLocalDateKey(booking.startTime) === activeDateKey);
  }, [activeDateKey, rows]);

  const rowsByTrainer = useMemo(() => {
    const groups = new Map<string, any[]>();
    filteredRows.forEach((booking) => {
      const key = booking.trainerId || "unknown";
      groups.set(key, [...(groups.get(key) || []), booking]);
    });
    return trainers.map((trainer) => ({
      trainer,
      rows: groups.get(trainer.id) || [],
    }));
  }, [filteredRows, trainers]);

  const rowsByCustomer = useMemo(() => {
    const groups = new Map<string, any[]>();
    filteredRows.forEach((booking) => {
      const key = booking.userId || booking.customerDisplayName || "unknown";
      groups.set(key, [...(groups.get(key) || []), booking]);
    });
    return Array.from(groups.entries()).map(([key, value]) => ({
      key,
      customerName: value[0]?.customerDisplayName || "Khách vãng lai",
      customerPhone: value[0]?.customerDisplayPhone || "",
      rows: value,
    }));
  }, [filteredRows]);

  const renderBookingItem = (booking: any) => (
    <button
      key={booking.id}
      type="button"
      onClick={() => {
        if (canManage) onEdit(booking);
      }}
      className={`w-full rounded-xl border border-zinc-800 bg-zinc-950/70 p-4 text-left hover:bg-zinc-900 transition ${canManage ? "hover:border-orange-500/40" : "cursor-default"}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-white">{booking.courseName}</p>
          <p className="mt-1 text-xs text-zinc-500">{formatDateLong(booking.startTime)} | {formatTimeOnly(booking.startTime)} - {formatTimeOnly(booking.endTime)}</p>
        </div>
        <BookingStatusBadge status={booking.status} />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-zinc-400">
        <span>{booking.customerDisplayName}</span>
        <span className="text-right">{booking.trainerName}</span>
        <span>{booking.durationMinutes} phút</span>
        <span className="text-right font-bold text-orange-300">{formatCurrency(booking.priceSnapshot)}</span>
      </div>
    </button>
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-white">Quản lý lịch tập theo HLV</h2>
          <p className="text-xs text-zinc-500">
            Theo dõi khóa học, học viên, dịch vụ, HLV phụ trách và trạng thái từng buổi tập.
          </p>
        </div>

        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {dateFilterOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setDateFilterMode(option.id)}
                className={`rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  dateFilterMode === option.id
                    ? "border-orange-500 bg-orange-500 text-black"
                    : "border-zinc-800 bg-zinc-900 text-zinc-300 hover:border-zinc-700"
                }`}
              >
                {option.label}
              </button>
            ))}
            {dateFilterMode === "custom" && (
              <input
                type="date"
                className="admin-input w-auto min-w-[150px]"
                value={customDate}
                onChange={(event) => setCustomDate(event.target.value)}
              />
            )}
          </div>

          <div className="flex rounded-xl border border-zinc-800 bg-zinc-900 p-1">
            {[
              { id: "table", label: "Bảng", icon: Table2 },
              { id: "trainer", label: "HLV", icon: Users2 },
              { id: "customer", label: "Khách", icon: UserRound },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setViewMode(item.id as ScheduleViewMode)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                    viewMode === item.id ? "bg-zinc-100 text-black" : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {item.label}
                </button>
              );
            })}
          </div>

          {canManage ? <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-extrabold text-black hover:bg-orange-400"
          >
            <Plus className="h-4 w-4" />
            Thêm lịch tập
          </button> : null}
        </div>
      </div>

      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 px-4 py-3 text-xs text-zinc-400">
        Đang hiển thị <span className="font-bold text-white">{filteredRows.length}</span> lịch tập
        {activeDateKey ? <span> trong ngày <span className="font-mono text-orange-300">{activeDateKey}</span></span> : null}.
      </div>

      {viewMode === "table" && (
        <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950">
          <table className="w-full min-w-[1180px] text-sm">
            <thead className="bg-zinc-900 text-left text-xs uppercase tracking-wide text-zinc-400">
              <tr>
                <th className="px-4 py-4">Khóa học / dịch vụ</th>
                <th className="px-4 py-4">Học viên</th>
                <th className="px-4 py-4">HLV</th>
                <th className="px-4 py-4">Ngày tập</th>
                <th className="px-4 py-4">Giờ tập</th>
                <th className="px-4 py-4">Thời lượng</th>
                <th className="px-4 py-4">Trạng thái</th>
                <th className="px-4 py-4 text-right">Giá trị</th>
                <th className="px-4 py-4 w-12" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-900">
              {filteredRows.map((booking) => (
                <tr
                  key={booking.id}
                  className={canManage ? "cursor-pointer hover:bg-zinc-900/60" : "hover:bg-zinc-900/60"}
                  onClick={() => {
                    if (canManage) onEdit(booking);
                  }}
                >
                  <td className="px-4 py-4">
                    <p className="font-bold text-white">{booking.courseName}</p>
                    <p className="mt-1 text-xs text-zinc-500">Mã lịch: {booking.id.slice(0, 8).toUpperCase()}</p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-bold text-zinc-100">{booking.customerDisplayName}</p>
                    <p className="mt-1 text-xs text-zinc-500">{booking.customerDisplayPhone}</p>
                  </td>
                  <td className="px-4 py-4 text-zinc-300">{booking.trainerName}</td>
                  <td className="px-4 py-4 text-zinc-300">{formatDateLong(booking.startTime)}</td>
                  <td className="px-4 py-4 font-mono text-orange-300">{formatTimeOnly(booking.startTime)} - {formatTimeOnly(booking.endTime)}</td>
                  <td className="px-4 py-4 text-zinc-300">{booking.durationMinutes} phút</td>
                  <td className="px-4 py-4"><BookingStatusBadge status={booking.status} /></td>
                  <td className="px-4 py-4 text-right font-bold text-zinc-100">{formatCurrency(booking.priceSnapshot)}</td>
                  <td className="px-4 py-4">
                    {canManage ? <button
                      onClick={(event) => {
                        event.stopPropagation();
                        onEdit(booking);
                      }}
                      className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button> : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {viewMode === "trainer" && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
          {rowsByTrainer.map(({ trainer, rows: trainerRows }) => (
            <section key={trainer.id} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white">{trainer.name}</h3>
                  <p className="mt-1 text-xs text-zinc-500">{trainer.trainerServices?.length || 0} dịch vụ phụ trách</p>
                </div>
                <span className="rounded-lg bg-zinc-950 px-2.5 py-1 text-xs font-bold text-orange-300">
                  {trainerRows.length} lịch
                </span>
              </div>
              <div className="mt-4 space-y-2">
                {trainerRows.length > 0 ? trainerRows.map(renderBookingItem) : (
                  <p className="rounded-xl border border-dashed border-zinc-800 p-4 text-xs text-zinc-500">Không có lịch tập trong bộ lọc này.</p>
                )}
              </div>
              <div className="mt-4 border-t border-zinc-800 pt-4">
                <p className="mb-2 text-xs font-bold uppercase tracking-wider text-zinc-500">Khung giờ làm việc</p>
                <div className="space-y-2">
                  {(trainer.availabilities || []).slice(0, 4).map((item: any) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-3 text-xs">
                      <span className="text-zinc-300">
                        {item.specificDate || dayLabels[item.dayOfWeek ?? 0]} | {item.startTime} - {item.endTime}
                      </span>
                      {canManage ? <button onClick={() => onDeleteAvailability(item.id)} className="text-rose-400 hover:text-rose-300">Xóa</button> : null}
                    </div>
                  ))}
                </div>
              </div>
            </section>
          ))}
        </div>
      )}

      {viewMode === "customer" && (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {rowsByCustomer.length > 0 ? rowsByCustomer.map((group) => (
            <section key={group.key} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
              <div className="mb-4 flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-sm font-bold text-white">{group.customerName}</h3>
                  <p className="mt-1 text-xs text-zinc-500">{group.customerPhone || "Chưa có số điện thoại"}</p>
                </div>
                <span className="rounded-lg bg-zinc-950 px-2.5 py-1 text-xs font-bold text-orange-300">
                  {group.rows.length} lịch
                </span>
              </div>
              <div className="space-y-2">{group.rows.map(renderBookingItem)}</div>
            </section>
          )) : (
            <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900 p-8 text-center text-sm text-zinc-500">
              Không có lịch tập trong bộ lọc này.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
