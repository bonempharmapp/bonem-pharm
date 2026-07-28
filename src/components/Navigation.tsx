import React from 'react';
import { Home, Grid, Bot, FileText, ShoppingBag, User } from 'lucide-react';
import { useStore } from '../store/useStore';
import { triggerHaptic } from '../lib/telegram';

export const Navigation: React.FC = () => {
  const { activeTab, setActiveTab, getCartItemCount, setAIConsultOpen, setRxScannerOpen } = useStore();
  const cartCount = getCartItemCount();

  const navItems = [
    {
      id: 'home',
      label: 'Home',
      icon: Home,
      action: () => setActiveTab('home'),
    },
    {
      id: 'catalog',
      label: 'Catalog',
      icon: Grid,
      action: () => setActiveTab('catalog'),
    },
    {
      id: 'ai-consult',
      label: 'AI Doctor',
      icon: Bot,
      isSpecial: true,
      action: () => {
        setAIConsultOpen(true);
      },
    },
    {
      id: 'prescriptions',
      label: 'Prescription',
      icon: FileText,
      action: () => setActiveTab('prescriptions'),
    },
    {
      id: 'cart',
      label: 'Cart',
      icon: ShoppingBag,
      badge: cartCount > 0 ? cartCount : null,
      action: () => setActiveTab('cart'),
    },
    {
      id: 'profile',
      label: 'Profile',
      icon: User,
      action: () => setActiveTab('profile'),
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200/90 safe-bottom">
      <div className="max-w-md mx-auto px-2 py-1.5 flex items-center justify-around">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          if (item.isSpecial) {
            return (
              <button
                key={item.id}
                onClick={() => {
                  triggerHaptic('medium');
                  item.action();
                }}
                className="flex flex-col items-center justify-center -mt-5 transition-transform active:scale-95"
              >
                <div className="w-12 h-12 rounded-full bg-[#00A651] text-white flex items-center justify-center shadow-lg shadow-[#00A651]/30 ring-4 ring-white">
                  <Bot className="w-6 h-6 animate-pulse" />
                </div>
                <span className="text-[10px] font-bold text-[#00A651] mt-0.5">AI Doctor</span>
              </button>
            );
          }

          return (
            <button
              key={item.id}
              onClick={() => {
                triggerHaptic('light');
                item.action();
              }}
              className={`relative flex-1 py-1.5 px-1 flex flex-col items-center justify-center rounded-xl transition-all ${
                isActive ? 'text-[#00A651] font-semibold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <div className="relative">
                <Icon className={`w-5 h-5 transition-transform ${isActive ? 'scale-110' : ''}`} />
                {item.badge !== null && item.badge !== undefined && (
                  <span className="absolute -top-1.5 -right-2 bg-[#00A651] text-white text-[10px] font-bold min-w-4 h-4 px-1 rounded-full flex items-center justify-center shadow-sm">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className={`text-[10px] mt-1 ${isActive ? 'font-bold' : 'font-medium'}`}>
                {item.label}
              </span>
              {isActive && (
                <div className="w-1.5 h-1.5 rounded-full bg-[#00A651] absolute bottom-0" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
