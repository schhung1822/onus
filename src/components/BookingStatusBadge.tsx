interface BookingStatusBadgeProps {
  status: string;
}

export default function BookingStatusBadge({ status }: BookingStatusBadgeProps) {
  let text = "Chờ duyệt";
  let classes = "bg-amber-500/10 text-amber-400 border-amber-500/20";

  if (status === "APPROVED") {
    text = "Đã xác nhận";
    classes = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
  } else if (status === "REJECTED") {
    text = "Bị từ chối";
    classes = "bg-rose-500/10 text-rose-400 border-rose-500/20";
  } else if (status === "CANCELLED") {
    text = "Đã hủy";
    classes = "bg-slate-800 text-slate-400 border-slate-700";
  } else if (status === "COMPLETED") {
    text = "Hoàn thành";
    classes = "bg-teal-500/10 text-teal-300 border-teal-500/20";
  }

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${classes}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current mr-1.5 animate-pulse" />
      {text}
    </span>
  );
}
