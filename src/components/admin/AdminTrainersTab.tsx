import { FormEvent } from "react";
import { ArrowLeft, Edit3, ImageUp, MoreVertical, Plus } from "lucide-react";
import { formatCurrency } from "../../lib/format";

interface AdminTrainersTabProps {
  trainers: any[];
  branches: any[];
  services: any[];
  trainerForm: any;
  trainerAvatarFile: File | null;
  trainerAvatarPreview: string;
  isTrainerFormRoute: boolean;
  isCreatingTrainer: boolean;
  editingTrainer: any | null;
  navigate: (path: string) => void;
  onSubmitTrainer: (event: FormEvent) => void;
  onTrainerFormChange: (form: any) => void;
  onAvatarFileChange: (file: File | null) => void;
  onAvatarPreviewChange: (value: string) => void;
  onToggleTrainer: (id: string, isActive: boolean) => void;
  canManage: boolean;
}

const defaultAvatar = "/logo_onus.webp";

export default function AdminTrainersTab({
  trainers,
  branches,
  services,
  trainerForm,
  trainerAvatarFile,
  trainerAvatarPreview,
  isTrainerFormRoute,
  isCreatingTrainer,
  editingTrainer,
  navigate,
  onSubmitTrainer,
  onTrainerFormChange,
  onAvatarFileChange,
  onAvatarPreviewChange,
  onToggleTrainer,
  canManage,
}: AdminTrainersTabProps) {
  if (isTrainerFormRoute) {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <button
          type="button"
          onClick={() => navigate("/admin/trainers")}
          className="inline-flex items-center gap-2 rounded-xl border border-zinc-800 px-4 py-2.5 text-sm font-bold text-zinc-300 hover:bg-zinc-900 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay láº¡i danh sÃ¡ch
        </button>

        {!isCreatingTrainer && !editingTrainer ? (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center">
            <h2 className="text-lg font-extrabold text-white">Không tìm thấy HLV</h2>
            <p className="mt-2 text-sm text-zinc-500">HLV này không còn tồn tại hoặc dữ liệu chưa được tải.</p>
          </div>
        ) : (
          <form onSubmit={onSubmitTrainer} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 sm:p-6">
            <div className="flex flex-col gap-4 border-b border-zinc-800 pb-5 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-orange-400">
                  {isCreatingTrainer ? "Thêm HLV" : "Cập nhật HLV"}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-white">
                  {isCreatingTrainer ? "HLV mới" : trainerForm.name || editingTrainer?.name}
                </h2>
              </div>
              {canManage ? <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-extrabold text-black hover:bg-orange-400">
                <Edit3 className="h-4 w-4" />
                {isCreatingTrainer ? "Tạo HLV" : "Lưu thay đổi"}
              </button> : <span className="rounded-xl border border-zinc-800 px-4 py-3 text-sm font-bold text-zinc-400">Chỉ xem</span>}
            </div>

            <div className="grid gap-6 pt-6 lg:grid-cols-[260px_1fr]">
              <div className="space-y-3">
                <div className="aspect-square overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950">
                  <img
                    src={trainerAvatarPreview || trainerForm.avatarUrl || defaultAvatar}
                    alt={trainerForm.name || "Trainer avatar"}
                    className="h-full w-full object-cover"
                  />
                </div>
                <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-zinc-700 px-4 py-3 text-sm font-bold text-zinc-200 hover:bg-zinc-850">
                  <ImageUp className="h-4 w-4" />
                  Tải ảnh đại diện
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="sr-only"
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      onAvatarFileChange(file);
                      onAvatarPreviewChange(file ? URL.createObjectURL(file) : trainerForm.avatarUrl);
                    }}
                  />
                </label>
                <input
                  className="admin-input"
                  placeholder="Avatar URL"
                  value={trainerForm.avatarUrl}
                  onChange={(event) => {
                    onTrainerFormChange({ ...trainerForm, avatarUrl: event.target.value });
                    if (!trainerAvatarFile) onAvatarPreviewChange(event.target.value);
                  }}
                />
                <p className="text-xs text-zinc-500">áº¢nh táº£i lÃªn sáº½ lÆ°u trong public/upload/trainers.</p>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">TÃªn HLV</label>
                  <input className="admin-input" value={trainerForm.name} onChange={(event) => onTrainerFormChange({ ...trainerForm, name: event.target.value })} />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Chi nhánh</label>
                  <select className="admin-input" value={trainerForm.branchId} onChange={(event) => onTrainerFormChange({ ...trainerForm, branchId: event.target.value })}>
                    <option value="">Chọn chi nhánh</option>
                    {branches.map((branch) => (
                      <option key={branch.id} value={branch.id}>{branch.name} - {branch.address}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Slug</label>
                  <input className="admin-input" value={trainerForm.slug} onChange={(event) => onTrainerFormChange({ ...trainerForm, slug: event.target.value })} />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Giá»›i tÃ­nh</label>
                  <select className="admin-input" value={trainerForm.gender} onChange={(event) => onTrainerFormChange({ ...trainerForm, gender: event.target.value })}>
                    <option value="Male">Nam</option>
                    <option value="Female">Ná»¯</option>
                  </select>
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Năm kinh nghiệm</label>
                  <input className="admin-input" type="number" min="0" value={trainerForm.experienceYears} onChange={(event) => onTrainerFormChange({ ...trainerForm, experienceYears: Number(event.target.value) })} />
                </div>
                <div>
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Giá/buổi</label>
                  <input className="admin-input" type="number" min="0" value={trainerForm.pricePerSession} onChange={(event) => onTrainerFormChange({ ...trainerForm, pricePerSession: Number(event.target.value) })} />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Chuyên môn</label>
                  <input className="admin-input" value={trainerForm.specialties} onChange={(event) => onTrainerFormChange({ ...trainerForm, specialties: event.target.value })} placeholder="Yoga, Boxing, Giảm cân..." />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-zinc-500">Bio</label>
                  <textarea className="admin-input min-h-28" value={trainerForm.bio} onChange={(event) => onTrainerFormChange({ ...trainerForm, bio: event.target.value })} />
                </div>
                <div className="sm:col-span-2">
                  <p className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-500">Dịch vụ phụ trách</p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {services.map((service) => (
                      <label key={service.id} className="flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3 text-sm text-zinc-300">
                        <input
                          type="checkbox"
                          className="h-4 w-4 rounded border-zinc-700 bg-zinc-900"
                          checked={trainerForm.serviceIds.includes(service.id)}
                          onChange={(event) =>
                            onTrainerFormChange({
                              ...trainerForm,
                              serviceIds: event.target.checked
                                ? [...trainerForm.serviceIds, service.id]
                                : trainerForm.serviceIds.filter((id: string) => id !== service.id),
                            })
                          }
                        />
                        <span>{service.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-white">Quản lý HLV</h2>
          <p className="text-xs text-zinc-500">Danh sách HLV hiện thị dạng bảng, thao tác thêm/sửa mở sang trang riêng.</p>
        </div>
        {canManage ? <button
          type="button"
          onClick={() => navigate("/admin/trainers/new")}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-extrabold text-black hover:bg-orange-400"
        >
          <Plus className="h-4 w-4" />
          Thêm HLV
        </button> : null}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950">
        <table className="w-full min-w-[1120px] text-sm">
          <thead className="bg-zinc-900 text-left text-xs uppercase tracking-wide text-zinc-400">
            <tr>
              <th className="px-4 py-4">HLV</th>
              <th className="px-4 py-4">Slug</th>
              <th className="px-4 py-4">Chi nhánh</th>
              <th className="px-4 py-4">Chuyên môn</th>
              <th className="px-4 py-4 text-right">Kinh nghiệm</th>
              <th className="px-4 py-4 text-right">Giá/buổi</th>
              <th className="px-4 py-4 text-right">Dịch vụ</th>
              <th className="px-4 py-4">Trạng thái</th>
              <th className="px-4 py-4">Ngày tạo</th>
              <th className="px-4 py-4 w-12" />
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {trainers.map((trainer) => (
              <tr key={trainer.id} className="cursor-pointer hover:bg-zinc-900/60" onClick={() => navigate(`/admin/trainers/${trainer.id}`)}>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <img src={trainer.avatarUrl || defaultAvatar} alt={trainer.name} className="h-11 w-11 rounded-xl object-cover" />
                    <div className="min-w-0">
                      <p className="font-bold text-white">{trainer.name}</p>
                      <p className="mt-1 text-xs text-zinc-500">{trainer.gender === "Female" ? "Ná»¯" : "Nam"}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 font-mono text-xs text-zinc-400">{trainer.slug}</td>
                <td className="px-4 py-4 text-zinc-300">{trainer.branch?.name || "—"}</td>
                <td className="px-4 py-4 max-w-[300px] truncate text-zinc-300">{trainer.specialties || "—"}</td>
                <td className="px-4 py-4 text-right text-zinc-300">{trainer.experienceYears || 0} năm</td>
                <td className="px-4 py-4 text-right font-bold text-zinc-100">{formatCurrency(trainer.pricePerSession || 0)}</td>
                <td className="px-4 py-4 text-right text-zinc-300">{trainer.trainerServices?.length || 0}</td>
                <td className="px-4 py-4" onClick={(event) => event.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => onToggleTrainer(trainer.id, trainer.isActive)}
                    disabled={!canManage}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${trainer.isActive ? "bg-emerald-500/10 text-emerald-300" : "bg-zinc-800 text-zinc-400"} ${canManage ? "" : "cursor-not-allowed opacity-70"}`}
                  >
                    {trainer.isActive ? "Đang hoạt động" : "Đã tắt"}
                  </button>
                </td>
                <td className="px-4 py-4 text-zinc-300">{new Date(trainer.createdAt).toLocaleDateString("vi-VN")}</td>
                <td className="px-4 py-4">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      navigate(`/admin/trainers/${trainer.id}`);
                    }}
                    className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
