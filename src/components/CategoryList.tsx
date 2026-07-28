import React from 'react';
import { useStore } from '../store/useStore';
import { triggerHaptic } from '../lib/telegram';
import { Pill, Activity, Thermometer, Heart, Zap, Baby, Shield, Sparkles, LayoutGrid } from 'lucide-react';

const categoryIcons: Record<string, React.ReactNode> = {
  Pill: <Pill className="w-4 h-4" />,
  Activity: <Activity className="w-4 h-4" />,
  Thermometer: <Thermometer className="w-4 h-4" />,
  Heart: <Heart className="w-4 h-4" />,
  Zap: <Zap className="w-4 h-4" />,
  Baby: <Baby className="w-4 h-4" />,
  Shield: <Shield className="w-4 h-4" />,
  Sparkles: <Sparkles className="w-4 h-4" />,
};

export const CategoryList: React.FC = () => {
  const { categories, selectedCategory, setSelectedCategory } = useStore();

  return (
    <div className="w-full overflow-x-auto no-scrollbar py-2 px-4 flex items-center gap-2">
      {/* All Categories Option */}
      <button
        onClick={() => {
          triggerHaptic('light');
          setSelectedCategory(null);
        }}
        className={`flex items-center gap-2 px-4 py-2 rounded-2xl whitespace-nowrap text-xs font-semibold transition-all shadow-sm ${
          selectedCategory === null
            ? 'bg-[#00A651] text-white shadow-emerald-200/50 scale-105'
            : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
        }`}
      >
        <LayoutGrid className="w-4 h-4" />
        <span>All Medicines</span>
      </button>

      {categories.map((cat) => {
        const isSelected = selectedCategory === cat.id;
        const icon = categoryIcons[cat.icon] || <Pill className="w-4 h-4" />;

        return (
          <button
            key={cat.id}
            onClick={() => {
              triggerHaptic('light');
              setSelectedCategory(cat.id);
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-2xl whitespace-nowrap text-xs font-semibold transition-all shadow-sm ${
              isSelected
                ? 'bg-[#00A651] text-white shadow-emerald-200/50 scale-105'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200/80'
            }`}
          >
            {icon}
            <span>{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
};
