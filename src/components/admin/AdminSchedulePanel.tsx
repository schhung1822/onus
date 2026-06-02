import { FormEvent } from "react";
import { CalendarClock, Dumbbell, Users2, X } from "lucide-react";
import { formatCurrency, formatDateLong, formatTimeOnly } from "../../lib/format";

interface AdminSchedulePanelProps {
  open: boolean;
  editingSchedule: any | null;
  form: {
    userId: string;
    serviceId: string;
    trainerId: string;
    startTime: string;
    status: string;
    customerMessage: string;
  };
  customers: any[];
  trainers: any[];
  services: any[];
  supportedServices: any[];
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  onChange: (form: AdminSchedulePanelProps["form"]) => void;
}

export default function AdminSchedulePanel({
  open,
  editingSchedule,
  form,
  customers,
  trainers,
  services,
  supportedServices,
  onClose,
  onSubmit,
  onChange,
}: AdminSchedulePanelProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[80]">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <aside className="absolute right-0 top-0 h-full w-full max-w-[480px] border-l border-zinc-800 bg-zinc-950 shadow-2xl">
        <div className="flex h-full flex-col">
          <div className="flex items-start justify-between gap-4 border-b border-zinc-800 p-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                {editingSchedule ? "Cập nhật lịch tập" : "Thêm lịch tập"}
              </p>
              <h2 className="mt-1 text-xl font-extrabold text-white">
                {editingSchedule ? editingSchedule.courseName : "Lịch tập mới"}
              </h2>
            </div>
            <button
              onClick={onClose}
              className="rounded-xl border border-zinc-800 p-2 text-zinc-400 hover:bg-zinc-900 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {editingSchedule && (
            <div className="grid grid-cols-2 gap-3 border-b border-zinc-800 p-6">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <p className="text-xs text-zinc-500">Mã lịch</p>
                <p className="mt-1 font-mono text-sm font-black text-white">
                  {editingSchedule.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
                <p className="text-xs text-zinc-500">Giá trị</p>
                <p className="mt-1 text-lg font-black text-white">{formatCurrency(editingSchedule.priceSnapshot)}</p>
              </div>
              <div className="col-span-2 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-sm">
                <p className="mb-2 font-bold text-white">Chi tiết hiện tại</p>
                <div className="space-y-2 text-zinc-400">
                  <p className="flex items-center gap-2"><Dumbbell className="h-4 w-4" /> {editingSchedule.courseName}</p>
                  <p className="flex items-center gap-2"><Users2 className="h-4 w-4" /> {editingSchedule.customerDisplayName}</p>
                  <p className="flex items-center gap-2">
                    <CalendarClock className="h-4 w-4" />
                    {formatDateLong(editingSchedule.startTime)} | {formatTimeOnly(editingSchedule.startTime)} - {formatTimeOnly(editingSchedule.endTime)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <form onSubmit={onSubmit} className="flex flex-1 flex-col">
            <div className="flex-1 space-y-4 overflow-y-auto p-6">
              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Khách hàng</label>
                <select
                  className="admin-input"
                  value={form.userId}
                  onChange={(event) => onChange({ ...form, userId: event.target.value })}
                >
                  {customers.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - {customer.phone || customer.email || "chưa có liên hệ"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Huấn luyện viên</label>
                <select
                  className="admin-input"
                  value={form.trainerId}
                  onChange={(event) => {
                    const nextTrainerId = event.target.value;
                    const trainer = trainers.find((item) => item.id === nextTrainerId);
                    const nextServiceIds = Array.isArray(trainer?.trainerServices)
                      ? trainer.trainerServices.map((item: any) => item.serviceId || item.service?.id).filter(Boolean)
                      : [];
                    const nextServiceId =
                      services.find((service) => nextServiceIds.includes(service.id))?.id ||
                      form.serviceId ||
                      services[0]?.id ||
                      "";
                    onChange({ ...form, trainerId: nextTrainerId, serviceId: nextServiceId });
                  }}
                >
                  {trainers.map((trainer) => (
                    <option key={trainer.id} value={trainer.id}>{trainer.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Khóa học / dịch vụ</label>
                <select
                  className="admin-input"
                  value={form.serviceId}
                  onChange={(event) => onChange({ ...form, serviceId: event.target.value })}
                >
                  {supportedServices.map((service) => (
                    <option key={service.id} value={service.id}>
                      {service.name} - {service.durationMinutes} phút - {formatCurrency(service.price)}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Thời gian bắt đầu</label>
                <input
                  className="admin-input"
                  type="datetime-local"
                  value={form.startTime}
                  onChange={(event) => onChange({ ...form, startTime: event.target.value })}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Trạng thái</label>
                <select
                  className="admin-input"
                  value={form.status}
                  onChange={(event) => onChange({ ...form, status: event.target.value })}
                >
                  <option value="PENDING">Chờ duyệt</option>
                  <option value="APPROVED">Xác nhận</option>
                  <option value="REJECTED">Từ chối</option>
                  <option value="CANCELLED">Đã hủy</option>
                  <option value="COMPLETED">Hoàn thành</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Ghi chú nội bộ / yêu cầu</label>
                <textarea
                  className="admin-input min-h-24"
                  value={form.customerMessage}
                  onChange={(event) => onChange({ ...form, customerMessage: event.target.value })}
                  placeholder="Mục tiêu tập, chấn thương cần lưu ý, yêu cầu riêng..."
                />
              </div>

              <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 text-xs text-zinc-400">
                <p>Hệ thống tự tính giờ kết thúc theo thời lượng của dịch vụ đã chọn.</p>
                <p className="mt-1">Nếu trạng thái là chờ duyệt hoặc xác nhận, lịch sẽ được kiểm tra trùng giờ với HLV.</p>
              </div>
            </div>

            <div className="flex gap-3 border-t border-zinc-800 p-6">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 rounded-xl border border-zinc-700 px-4 py-3 text-sm font-bold text-zinc-300 hover:bg-zinc-900"
              >
                Đóng
              </button>
              <button type="submit" className="flex-1 rounded-xl bg-orange-500 px-4 py-3 text-sm font-extrabold text-black hover:bg-orange-400">
                {editingSchedule ? "Lưu thay đổi" : "Thêm lịch tập"}
              </button>
            </div>
          </form>
        </div>
      </aside>
    </div>
  );
}
