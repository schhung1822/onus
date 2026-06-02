import { FormEvent } from "react";
import { Plus } from "lucide-react";
import { ServiceCategory } from "../../types";
import { formatCurrency } from "../../lib/format";

interface AdminServicesTabProps {
  categories: ServiceCategory[];
  services: any[];
  serviceForm: any;
  categoryForm: any;
  onServiceFormChange: (form: any) => void;
  onCategoryFormChange: (form: any) => void;
  onSubmitService: (event: FormEvent) => void;
  onSubmitCategory: (event: FormEvent) => void;
  onToggleService: (id: string, isActive: boolean) => void;
  canManage: boolean;
}

export default function AdminServicesTab({
  categories,
  services,
  serviceForm,
  categoryForm,
  onServiceFormChange,
  onCategoryFormChange,
  onSubmitService,
  onSubmitCategory,
  onToggleService,
  canManage,
}: AdminServicesTabProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {canManage ? <form onSubmit={onSubmitService} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-white uppercase">Thêm dịch vụ</h2>
        <select
          value={serviceForm.categoryId}
          onChange={(event) => onServiceFormChange({ ...serviceForm, categoryId: event.target.value })}
          className="admin-input"
        >
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>
        <input className="admin-input" placeholder="Tên dịch vụ" value={serviceForm.name} onChange={(event) => onServiceFormChange({ ...serviceForm, name: event.target.value })} />
        <input className="admin-input" placeholder="Slug" value={serviceForm.slug} onChange={(event) => onServiceFormChange({ ...serviceForm, slug: event.target.value })} />
        <textarea className="admin-input min-h-24" placeholder="Mô tả" value={serviceForm.description} onChange={(event) => onServiceFormChange({ ...serviceForm, description: event.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <input className="admin-input" type="number" placeholder="Phút" value={serviceForm.durationMinutes} onChange={(event) => onServiceFormChange({ ...serviceForm, durationMinutes: Number(event.target.value) })} />
          <input className="admin-input" type="number" placeholder="Giá" value={serviceForm.price} onChange={(event) => onServiceFormChange({ ...serviceForm, price: Number(event.target.value) })} />
        </div>
        <button className="admin-primary"><Plus className="h-4 w-4" /> Tạo dịch vụ</button>
      </form> : null}

      {canManage ? <form onSubmit={onSubmitCategory} className="bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3">
        <h2 className="text-sm font-extrabold text-white uppercase">Thêm danh mục</h2>
        <input className="admin-input" placeholder="Tên danh mục" value={categoryForm.name} onChange={(event) => onCategoryFormChange({ ...categoryForm, name: event.target.value })} />
        <input className="admin-input" placeholder="Slug" value={categoryForm.slug} onChange={(event) => onCategoryFormChange({ ...categoryForm, slug: event.target.value })} />
        <textarea className="admin-input min-h-20" placeholder="Mô tả" value={categoryForm.description} onChange={(event) => onCategoryFormChange({ ...categoryForm, description: event.target.value })} />
        <input className="admin-input" type="number" placeholder="Thứ tự" value={categoryForm.sortOrder} onChange={(event) => onCategoryFormChange({ ...categoryForm, sortOrder: Number(event.target.value) })} />
        <button className="admin-primary"><Plus className="h-4 w-4" /> Tạo danh mục</button>
      </form> : null}

      <div className={`${canManage ? "lg:col-span-1" : "lg:col-span-3"} bg-zinc-900 border border-zinc-800 rounded-2xl p-5 space-y-3 max-h-[560px] overflow-y-auto`}>
        <h2 className="text-sm font-extrabold text-white uppercase">Danh sách dịch vụ</h2>
        {services.map((service) => (
          <div key={service.id} className="rounded-xl border border-zinc-800 bg-zinc-950/40 p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-white">{service.name}</p>
                <p className="text-xs text-zinc-500">{service.durationMinutes} phút | {formatCurrency(service.price)}</p>
              </div>
              <button
                type="button"
                onClick={() => onToggleService(service.id, service.isActive)}
                disabled={!canManage}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${service.isActive ? "bg-emerald-500/10 text-emerald-300" : "bg-zinc-800 text-zinc-400"} ${canManage ? "" : "cursor-not-allowed opacity-70"}`}
              >
                {service.isActive ? "Đang mở" : "Đã tắt"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
