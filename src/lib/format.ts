/**
 * Formats a number as Vietnamese currency, e.g. 500.000đ
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  })
    .format(amount)
    .replace("₫", "đ");
}

/**
 * Formats minutes into localized readable duration, e.g., "60 phút"
 */
export function formatDuration(minutes: number): string {
  return `${minutes} phút`;
}

/**
 * Formats a Date object or ISO string to Vietnamese friendly date, e.g. "Thứ Hai, 10/06/2026"
 */
export function formatDateLong(dateStr: string | Date): string {
  const date = new Date(dateStr);
  const days = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];
  const dayName = days[date.getDay()];
  const dd = String(date.getDate()).padStart(2, "0");
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const yyyy = date.getFullYear();
  return `${dayName}, ${dd}/${mm}/${yyyy}`;
}

/**
 * Formats date into standard query string format: YYYY-MM-DD
 */
export function formatDateQuery(date: Date): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

/**
 * Formats time from an ISO string, e.g., "09:00"
 */
export function formatTimeOnly(dateStr: string | Date): string {
  const date = new Date(dateStr);
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${hh}:${mm}`;
}
