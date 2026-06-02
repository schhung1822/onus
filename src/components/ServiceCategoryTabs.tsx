import { ServiceCategory } from "../types";

interface ServiceCategoryTabsProps {
  categories: ServiceCategory[];
  activeCategoryId: string;
  onSelectCategory: (id: string) => void;
}

export default function ServiceCategoryTabs({
  categories,
  activeCategoryId,
  onSelectCategory,
}: ServiceCategoryTabsProps) {
  return (
    <div className="space-y-6">
      {/* Horizontally scrolling tab row for mobile, flex row for desktop */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none border-b border-zinc-800 -mx-4 px-4 sm:mx-0 sm:px-0">
        {categories.map((cat) => {
          const isActive = cat.id === activeCategoryId;
          return (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap cursor-pointer transition-all duration-200 ${
                isActive
                  ? "bg-orange-500 text-black shadow-md shadow-orange-500/10 font-bold"
                  : "bg-zinc-850 text-zinc-400 border border-zinc-800 hover:text-white hover:border-zinc-700"
              }`}
              id={`cat-tab-${cat.slug}`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>

      {/* Selected category overview card */}
      {categories.map((cat) => {
        if (cat.id !== activeCategoryId) return null;
        return (
          <div
            key={cat.id}
            className="bg-zinc-900/30 border border-zinc-800 p-5 rounded-2xl"
          >
            <h4 className="text-orange-400 font-bold text-sm uppercase tracking-wider">
              Chuyên đề chính
            </h4>
            <h3 className="text-xl font-extrabold text-white mt-1 tracking-tight">
              {cat.name}
            </h3>
            <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
              {cat.description || "Danh sách các buổi tập luyện được chọn lọc kỹ càng cùng huấn luyện chuyên môn."}
            </p>
          </div>
        );
      })}
    </div>
  );
}
