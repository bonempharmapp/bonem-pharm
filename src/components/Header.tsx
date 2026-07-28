import React from 'react';
import { ShoppingBag, Bot, Search, ShieldAlert, User as UserIcon } from 'lucide-react';
import { Logo } from './Logo';
import { useStore } from '../store/useStore';
import { triggerHaptic } from '../lib/telegram';

export const Header: React.FC = () => {
  const { userProfile, getCartItemCount, setActiveTab, setAIConsultOpen, searchQuery, setSearchQuery } = useStore();
  const cartCount = getCartItemCount();

  return (
    <header className="sticky top-0 z-40 glass-header border-b border-slate-200/80 px-4 py-3 transition-all">
      <div className="max-w-md mx-auto flex items-center justify-between gap-3">
        {/* Brand Logo */}
        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('home');
          }}
          className="focus:outline-none text-left"
        >
          <Logo variant="compact" />
        </button>

        {/* Right Actions Header Row */}
        <div className="flex items-center gap-2">
          {/* AI Pharmacist Quick Button */}
          <button
            onClick={() => {
              triggerHaptic('medium');
              setAIConsultOpen(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#00A651]/10 text-[#00A651] border border-[#00A651]/20 text-xs font-semibold hover:bg-[#00A651]/20 active:scale-95 transition-all"
            title="Ask Bonem AI Pharmacist"
          >
            <Bot className="w-4 h-4 animate-bounce text-[#00A651]" />
            <span className="hidden sm:inline">AI Doctor</span>
          </button>

          {/* User Profile Avatar */}
          <button
            onClick={() => {
              triggerHaptic('light');
              setActiveTab('profile');
            }}
            className="relative w-9 h-9 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center text-slate-700 hover:ring-2 hover:ring-[#00A651] transition-all"
            title="Profile"
          >
            {userProfile?.photo_url ? (
              <img
                src={userProfile.photo_url}
                alt={userProfile.first_name || 'User'}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-full h-full bg-[#00A651]/15 flex items-center justify-center text-[#00A651] font-bold text-xs">
                {userProfile?.first_name ? userProfile.first_name[0].toUpperCase() : <UserIcon className="w-4 h-4" />}
              </div>
            )}
          </button>

          {/* Shopping Cart Button with Badge */}
          <button
            onClick={() => {
              triggerHaptic('medium');
              setActiveTab('cart');
            }}
            className="relative p-2 rounded-xl bg-slate-100 text-slate-800 hover:bg-slate-200 active:scale-95 transition-all"
            aria-label="Cart"
          >
            <ShoppingBag className="w-5 h-5" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 bg-[#00A651] text-white text-[11px] font-bold rounded-full flex items-center justify-center shadow-md animate-pulse">
                {cartCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
