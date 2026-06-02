import { Shield, Sparkles, Award, ArrowRight } from "lucide-react";
import { Trainer } from "../types";

interface TrainerCardProps {
  key?: string | number;
  trainer: Trainer;
  onBook: (trainer: Trainer) => void;
  onViewDetails?: (slug: string) => void;
}

export default function TrainerCard({ trainer, onBook, onViewDetails }: TrainerCardProps) {
  // Split specialties comma-separated string into visual tags
  const tags = trainer.specialties
    ? trainer.specialties.split(",").map((s) => s.trim())
    : ["PT Cá nhân"];

  return (
    <div
      className="bg-zinc-900/60 rounded-2xl border border-zinc-800 hover:border-orange-500/50 overflow-hidden transition-all duration-300 hover:shadow-xl hover:shadow-orange-950/10 hover:-translate-y-1 group flex flex-col justify-between"
      id={`trainer-card-${trainer.id}`}
    >
      <div>
        {/* Profile Image & Experience Badge banner */}
        <div className="relative h-64 bg-zinc-950 overflow-hidden">
          <img
            src={trainer.avatarUrl || "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?auto=format&fit=crop&q=80&w=300"}
            alt={trainer.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/10 to-transparent" />

          {/* Experience tag */}
          <span className="absolute bottom-4 left-4 inline-flex items-center gap-1 bg-orange-500 text-black font-sans font-extrabold text-xs px-2.5 py-1 rounded-lg shadow-md">
            <Award className="h-3 w-3" />
            {trainer.experienceYears} Năm Kinh Nghiệm
          </span>
        </div>

        {/* Content Section */}
        <div className="p-6">
          <div className="flex items-center gap-2 mb-2">
            <span className="inline-flex items-center gap-0.5 text-[10px] uppercase font-bold text-orange-400 bg-orange-500/10 px-2 py-0.5 rounded border border-orange-500/20">
              <Shield className="h-2.5 w-2.5" />
              CHUYÊN GIA
            </span>
            {trainer.gender && (
              <span className="text-xs text-zinc-500 font-medium">
                • {trainer.gender === "Male" ? "Nam" : "Nữ"}
              </span>
            )}
          </div>

          <h3
            className="text-lg font-bold text-white tracking-tight hover:text-orange-400 transition cursor-pointer"
            onClick={() => onViewDetails && onViewDetails(trainer.slug)}
          >
            {trainer.name}
          </h3>

          <p className="mt-2.5 text-xs text-zinc-400 line-clamp-2 leading-relaxed">
            {trainer.bio || "Huấn luyện viên cá nhân chuyên môn hỗ trợ lộ trình dinh dưỡng và bài tập tối ưu."}
          </p>

          {/* Specialties visually packed */}
          <div className="flex flex-wrap gap-1.5 mt-4">
            {tags.map((tag, i) => (
              <span
                key={i}
                className="inline-block text-[11px] bg-zinc-805 text-zinc-330 px-2 py-1 rounded-md border border-zinc-800"
              >
                {tag}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Button section */}
      <div className="px-6 pb-6 pt-2 border-t border-zinc-800/30 flex gap-2">
        {onViewDetails && (
          <button
            onClick={() => onViewDetails(trainer.slug)}
            className="flex-1 text-center py-2 cursor-pointer bg-zinc-805 hover:bg-zinc-750 text-zinc-200 rounded-xl text-xs font-semibold transition"
          >
            Hồ sơ
          </button>
        )}
        <button
          onClick={() => onBook(trainer)}
          className="flex-1 py-1.5 cursor-pointer bg-orange-500 hover:bg-orange-400 text-black rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1 transition active:scale-95"
        >
          Chọn lịch tập
          <ArrowRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
