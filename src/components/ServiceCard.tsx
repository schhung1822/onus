import { Clock, Tag, ArrowRight } from "lucide-react";
import { Service } from "../types";
import { formatCurrency, formatDuration } from "../lib/format";

interface ServiceCardProps {
  key?: string | number;
  service: Service;
  onBook: (service: Service) => void;
  onViewDetails?: (slug: string) => void;
}

export default function ServiceCard({ service, onBook, onViewDetails }: ServiceCardProps) {
  return (
    <div
      className="bg-zinc-900/60 rounded-2xl border border-zinc-800 hover:border-orange-500/50 p-6 flex flex-col justify-between transition-all duration-300 hover:shadow-xl hover:shadow-orange-950/10 hover:-translate-y-1 group"
      id={`service-card-${service.id}`}
    >
      <div>
        {/* Banner duration badge */}
        <div className="flex items-center justify-between mb-4">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold bg-orange-500/10 text-orange-400 border border-orange-500/20">
            <Clock className="h-3 w-3" />
            {formatDuration(service.durationMinutes)}
          </span>
          <span className="text-xs text-zinc-500 font-mono">ID: {service.slug}</span>
        </div>

        {/* Title */}
        <h3
          className="text-lg font-bold text-white tracking-tight group-hover:text-orange-400 transition-colors duration-200 cursor-pointer"
          onClick={() => onViewDetails && onViewDetails(service.slug)}
        >
          {service.name}
        </h3>

        {/* Short description */}
        <p className="mt-3 text-sm text-zinc-400 line-clamp-3 leading-relaxed">
          {service.description || "Chưa có mô tả chi tiết cho loại dịch vụ này."}
        </p>
      </div>

      <div className="mt-6 pt-5 border-t border-zinc-800/50 flex items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-bold text-zinc-500 block tracking-wider">
            Giá niêm yết
          </span>
          <span className="text-xl font-extrabold text-orange-400 font-sans">
            {formatCurrency(service.price)}
          </span>
        </div>

        <div className="flex gap-2">
          {onViewDetails && (
            <button
              onClick={() => onViewDetails(service.slug)}
              className="px-3 py-2 cursor-pointer rounded-xl bg-zinc-800/50 hover:bg-zinc-800 text-zinc-300 text-xs font-medium transition-all"
            >
              Chi tiết
            </button>
          )}

          <button
            onClick={() => onBook(service)}
            className="px-4 py-2 cursor-pointer rounded-xl bg-orange-500 hover:bg-orange-400 text-black text-xs font-bold transition-all shadow-md shadow-orange-500/5 inline-flex items-center gap-1 active:scale-95"
          >
            Đặt lịch
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
