import { MoreVertical, Plus, Search } from "lucide-react";
import { formatCurrency } from "../../lib/format";

interface AdminCustomersTabProps {
  customerRows: any[];
  customerSearch: string;
  onCustomerSearchChange: (value: string) => void;
  onCreateCustomer: () => void;
  onEditCustomer: (customer: any) => void;
  canManage: boolean;
}

const roleLabel = (role: string) => {
  const normalized = String(role || "CUSTOMER").toUpperCase();
  if (normalized === "ADMIN") return "Admin";
  if (normalized === "PT") return "PT";
  if (normalized === "SALE") return "Sale";
  return "Khách hàng";
};

export default function AdminCustomersTab({
  customerRows,
  customerSearch,
  onCustomerSearchChange,
  onCreateCustomer,
  onEditCustomer,
  canManage,
}: AdminCustomersTabProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="relative w-full lg:max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-500" />
          <input
            className="admin-input pl-10"
            placeholder="Tìm theo tên, email, SĐT, vai trò..."
            value={customerSearch}
            onChange={(event) => onCustomerSearchChange(event.target.value)}
          />
        </div>
        {canManage ? (
          <button
            onClick={onCreateCustomer}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 hover:bg-orange-400 text-black px-4 py-3 text-sm font-extrabold"
          >
            <Plus className="h-4 w-4" />
            Thêm tài khoản
          </button>
        ) : null}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-950">
        <table className="w-full min-w-[1280px] text-sm">
          <thead className="bg-zinc-900 text-left text-xs uppercase tracking-wide text-zinc-400">
            <tr>
              <th className="px-4 py-4">Họ tên</th>
              <th className="px-4 py-4">Email</th>
              <th className="px-4 py-4">Điện thoại</th>
              <th className="px-4 py-4">Vai trò</th>
              <th className="px-4 py-4">Trạng thái</th>
              <th className="px-4 py-4 text-right">Đơn hàng</th>
              <th className="px-4 py-4 text-right">Chi tiêu</th>
              <th className="px-4 py-4">Ngày tạo</th>
              <th className="px-4 py-4">Đăng nhập cuối</th>
              <th className="px-4 py-4 w-12" />
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-900">
            {customerRows.map((customer) => (
              <tr
                key={customer.id}
                className={canManage ? "hover:bg-zinc-900/60 cursor-pointer" : "hover:bg-zinc-900/60"}
                onClick={() => {
                  if (canManage) onEditCustomer(customer);
                }}
              >
                <td className="px-4 py-4 font-bold text-white">{customer.name}</td>
                <td className="px-4 py-4 text-zinc-300">{customer.email || "—"}</td>
                <td className="px-4 py-4 text-zinc-300">{customer.phone || "—"}</td>
                <td className="px-4 py-4">
                  <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-300">
                    {roleLabel(customer.role)}
                  </span>
                </td>
                <td className="px-4 py-4">
                  <span className="rounded-full bg-white px-3 py-1 text-xs font-bold text-black">
                    {customer.status === "ACTIVE" ? "Đang hoạt động" : customer.status}
                  </span>
                </td>
                <td className="px-4 py-4 text-right text-zinc-200">{customer.orderCount}</td>
                <td className="px-4 py-4 text-right text-zinc-200">{formatCurrency(customer.totalSpent)}</td>
                <td className="px-4 py-4 text-zinc-300">{new Date(customer.createdAt).toLocaleDateString("vi-VN")}</td>
                <td className="px-4 py-4 text-zinc-300">{new Date(customer.lastLoginAt).toLocaleDateString("vi-VN")}</td>
                <td className="px-4 py-4">
                  {canManage ? (
                    <button
                      onClick={(event) => {
                        event.stopPropagation();
                        onEditCustomer(customer);
                      }}
                      className="rounded-lg p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white"
                    >
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>{customerRows.length} tài khoản</span>
        {!canManage ? <span>Chế độ chỉ xem</span> : <span>Admin có toàn quyền thao tác</span>}
      </div>
    </div>
  );
}
