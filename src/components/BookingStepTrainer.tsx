import { Branch, Trainer, Service } from "../types";
import TrainerCard from "./TrainerCard";
import { Users2, Sparkles, HelpCircle } from "lucide-react";

interface BookingStepTrainerProps {
  trainers: Trainer[];
  branches: Branch[];
  selectedService: Service | null;
  selectedBranch: Branch | null;
  selectedTrainer: Trainer | null;
  onSelectBranch: (branch: Branch) => void;
  onSelectTrainer: (trainer: Trainer) => void;
  loading: boolean;
}

export default function BookingStepTrainer({
  trainers,
  branches,
  selectedService,
  selectedBranch,
  selectedTrainer,
  onSelectBranch,
  onSelectTrainer,
  loading,
}: BookingStepTrainerProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="h-2 w-2 rounded-full bg-orange-400 animate-ping" />
        <h3 className="text-lg font-bold text-white tracking-tight">Bước 2: Chọn huấn luyện viên</h3>
      </div>

      {selectedService && (
        <div className="p-4 rounded-xl bg-zinc-805/40 border border-zinc-700/60 text-xs flex items-center justify-between text-zinc-300">
          <span>Dịch vụ đã chọn: <strong className="text-orange-400">{selectedService.name}</strong></span>
          <span>Độ dài buổi tập: <strong className="text-zinc-200">{selectedService.durationMinutes} phút</strong></span>
        </div>
      )}

      <div className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-zinc-500">Chọn chi nhánh</p>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {branches.map((branch) => {
            const isSelected = selectedBranch?.id === branch.id;
            return (
              <button
                key={branch.id}
                type="button"
                onClick={() => onSelectBranch(branch)}
                className={`rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? "border-orange-500 bg-orange-500 text-black"
                    : "border-zinc-800 bg-zinc-900/60 text-zinc-300 hover:border-zinc-600"
                }`}
              >
                <p className="text-sm font-extrabold">{branch.name}</p>
                <p className={`mt-1 text-xs ${isSelected ? "text-black/70" : "text-zinc-500"}`}>{branch.address}</p>
              </button>
            );
          })}
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 gap-3 text-zinc-400 border border-zinc-800 bg-zinc-900/10 rounded-2xl">
          <svg className="animate-spin h-6 w-6 text-orange-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          <span className="text-sm font-sans font-medium text-zinc-400">Đang tìm kiếm huấn luyện viên phù hợp...</span>
        </div>
      ) : !selectedBranch ? (
        <div className="text-center py-12 border border-zinc-800 bg-zinc-900/10 rounded-2xl flex flex-col items-center justify-center gap-2.5">
          <Users2 className="h-10 w-10 text-zinc-700" />
          <p className="text-sm font-bold text-zinc-300">Vui lòng chọn chi nhánh trước khi chọn PT</p>
        </div>
      ) : trainers.length === 0 ? (
        <div className="text-center py-12 border border-zinc-800 bg-zinc-900/10 rounded-2xl flex flex-col items-center justify-center gap-2.5">
          <Users2 className="h-10 w-10 text-zinc-700" />
          <div>
            <p className="text-sm font-bold text-zinc-300">Không tìm thấy huấn luyện viên tương thích</p>
            <p className="text-xs text-zinc-500 mt-1 max-w-[320px] mx-auto leading-relaxed">
              Dịch vụ tập luyện đã chọn hiện chưa được phân công cố định cho huấn luyện viên nào. Vui lòng quay lại bước 1 chọn dịch vụ khác.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {trainers.map((pt) => {
            const isSelected = selectedTrainer?.id === pt.id;
            return (
              <div
                key={pt.id}
                className={`relative rounded-2xl transition-all duration-200 ${
                  isSelected ? "ring-2 ring-orange-500" : ""
                }`}
              >
                <TrainerCard trainer={pt} onBook={onSelectTrainer} />
                {isSelected && (
                  <span className="absolute top-3 right-3 bg-orange-500 text-black text-[10px] font-extrabold px-2.5 py-1 rounded shadow-lg z-10">
                    SẴN SÀNG
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
