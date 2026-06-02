import { ServiceCategory, Service } from "../types";
import ServiceCategoryTabs from "./ServiceCategoryTabs";
import ServiceCard from "./ServiceCard";
import { Sparkles, FolderOpen } from "lucide-react";

interface BookingStepServiceProps {
  categories: ServiceCategory[];
  activeCategoryId: string;
  onSelectCategory: (id: string) => void;
  selectedService: Service | null;
  onSelectService: (service: Service) => void;
}

export default function BookingStepService({
  categories,
  activeCategoryId,
  onSelectCategory,
  selectedService,
  onSelectService,
}: BookingStepServiceProps) {
  const activeCategory = categories.find((cat) => cat.id === activeCategoryId);
  const servicesInActiveCategory = activeCategory?.services || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="h-2 w-2 rounded-full bg-orange-400 animate-ping" />
        <h3 className="text-lg font-bold text-white tracking-tight">Bước 1: Chọn dịch vụ muốn sử dụng</h3>
      </div>

      {categories.length === 0 ? (
        <div className="text-center py-12 border border-zinc-800 bg-zinc-900/10 rounded-2xl">
          <FolderOpen className="h-10 w-10 text-zinc-700 mx-auto mb-3" />
          <p className="text-sm text-zinc-400">Hiện không có chuyên mục dịch vụ nào khả dụng.</p>
        </div>
      ) : (
        <>
          {/* Tab switches */}
          <ServiceCategoryTabs
            categories={categories}
            activeCategoryId={activeCategoryId}
            onSelectCategory={onSelectCategory}
          />

          {/* Service items list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-6">
            {servicesInActiveCategory.map((svc) => {
              const isSelected = selectedService?.id === svc.id;
              return (
                <div
                  key={svc.id}
                  className={`relative rounded-2xl transition-all duration-200 ${
                    isSelected ? "ring-2 ring-orange-500" : ""
                  }`}
                >
                  <ServiceCard service={svc} onBook={onSelectService} />
                  {isSelected && (
                    <span className="absolute top-3 right-3 bg-orange-500 text-black text-[10px] font-extrabold px-2 py-0.5 rounded shadow">
                      ĐÃ CHỌN
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
