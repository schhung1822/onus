import { FormEvent } from "react";
import { ExternalLink, MapPin, Pencil, Plus, Trash2, X } from "lucide-react";

interface AdminBranchesTabProps {
  branches: any[];
  branchForm: any;
  editingBranchId: string | null;
  onBranchFormChange: (form: any) => void;
  onSubmitBranch: (event: FormEvent) => void;
  onEditBranch: (branch: any) => void;
  onCancelEditBranch: () => void;
  onDeleteBranch: (branch: any) => void;
  onToggleBranch: (id: string, isActive: boolean) => void;
  canManage: boolean;
}

export default function AdminBranchesTab({
  branches,
  branchForm,
  editingBranchId,
  onBranchFormChange,
  onSubmitBranch,
  onEditBranch,
  onCancelEditBranch,
  onDeleteBranch,
  onToggleBranch,
  canManage,
}: AdminBranchesTabProps) {
  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      {canManage ? (
      <form onSubmit={onSubmitBranch} className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-sm font-extrabold uppercase text-white">
            {editingBranchId ? "Cập nhật chi nhánh" : "Thêm chi nhánh"}
          </h2>
          {editingBranchId ? (
            <button
              type="button"
              onClick={onCancelEditBranch}
              className="rounded-lg border border-zinc-700 p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              title="Hủy sửa"
            >
              <X className="h-4 w-4" />
            </button>
          ) : null}
        </div>

        <input
          className="admin-input"
          placeholder="Tên chi nhánh"
          value={branchForm.name}
          onChange={(event) => onBranchFormChange({ ...branchForm, name: event.target.value })}
        />
        <input
          className="admin-input"
          placeholder="Mã chi nhánh, ví dụ CS1"
          value={branchForm.code}
          onChange={(event) => onBranchFormChange({ ...branchForm, code: event.target.value })}
        />
        <input
          className="admin-input"
          placeholder="Thành phố"
          value={branchForm.city}
          onChange={(event) => onBranchFormChange({ ...branchForm, city: event.target.value })}
        />
        <input
          className="admin-input"
          placeholder="Link chi nhánh trên Google Maps"
          value={branchForm.mapUrl || ""}
          onChange={(event) => onBranchFormChange({ ...branchForm, mapUrl: event.target.value })}
        />
        <textarea
          className="admin-input min-h-24"
          placeholder="Địa chỉ"
          value={branchForm.address}
          onChange={(event) => onBranchFormChange({ ...branchForm, address: event.target.value })}
        />
        <button className="admin-primary">
          {editingBranchId ? <Pencil className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {editingBranchId ? "Lưu chi nhánh" : "Tạo chi nhánh"}
        </button>
      </form>
      ) : (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-5">
          <h2 className="text-sm font-extrabold uppercase text-white">Chi nhánh</h2>
          <p className="mt-2 text-sm text-zinc-400">Tài khoản này chỉ có quyền xem danh sách chi nhánh.</p>
        </div>
      )}

      <div className="lg:col-span-2 overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950">
        <table className="w-full min-w-[980px] text-sm">
          <thead className="bg-zinc-900 text-left text-xs uppercase tracking-wide text-zinc-400">
            <tr>
              <th className="px-4 py-4">Chi nhánh</th>
              <th className="px-4 py-4">Địa chỉ</th>
              <th className="px-4 py-4">Map</th>
              <th className="px-4 py-4 text-right">PT</th>
              <th className="px-4 py-4 text-right">Lịch đặt</th>
              <th className="px-4 py-4">Trạng thái</th>
              <th className="px-4 py-4 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {branches.map((branch) => (
              <tr key={branch.id} className={`hover:bg-zinc-900/60 ${editingBranchId === branch.id ? "bg-orange-500/5" : ""}`}>
                <td className="px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-300">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-bold text-white">{branch.name}</p>
                      <p className="mt-1 font-mono text-xs text-zinc-500">{branch.code}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-4 text-zinc-300">
                  <p>{branch.address}</p>
                  <p className="mt-1 text-xs text-zinc-500">{branch.city || "—"}</p>
                </td>
                <td className="px-4 py-4">
                  {branch.mapUrl ? (
                    <a
                      href={branch.mapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-orange-500/20 bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-300 hover:bg-orange-500/20"
                    >
                      Mở map
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  ) : (
                    <span className="text-xs text-zinc-600">Chưa có</span>
                  )}
                </td>
                <td className="px-4 py-4 text-right text-zinc-200">{branch.trainers?.length || 0}</td>
                <td className="px-4 py-4 text-right text-zinc-200">{branch.bookings?.length || 0}</td>
                <td className="px-4 py-4">
                  <button
                    type="button"
                    onClick={() => onToggleBranch(branch.id, branch.isActive)}
                    disabled={!canManage}
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      branch.isActive ? "bg-emerald-500/10 text-emerald-300" : "bg-zinc-800 text-zinc-400"
                    } ${canManage ? "" : "cursor-not-allowed opacity-70"}`}
                  >
                    {branch.isActive ? "Đang mở" : "Đã tắt"}
                  </button>
                </td>
                <td className="px-4 py-4">
                  {canManage ? <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => onEditBranch(branch)}
                      className="rounded-lg border border-zinc-700 p-2 text-zinc-300 hover:border-orange-500/40 hover:bg-orange-500/10 hover:text-orange-300"
                      title="Sửa chi nhánh"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteBranch(branch)}
                      className="rounded-lg border border-zinc-700 p-2 text-zinc-400 hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300"
                      title="Xóa chi nhánh"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div> : <span className="block text-right text-xs text-zinc-600">Chỉ xem</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
