import React from 'react';
import { CheckCircle2, Package, MapPin, Send, X, ArrowRight } from 'lucide-react';
import { useStore } from '../store/useStore';
import { triggerHaptic } from '../lib/telegram';

export const OrderSuccessModal: React.FC = () => {
  const { activeOrderSuccess, setActiveOrderSuccess, setActiveTab } = useStore();

  if (!activeOrderSuccess) return null;

  const handleClose = () => {
    triggerHaptic('light');
    setActiveOrderSuccess(null);
    setActiveTab('profile');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in">
      <div className="bg-white w-full max-w-sm rounded-3xl p-6 text-center shadow-2xl space-y-5 relative animate-in zoom-in-95">
        <button
          onClick={handleClose}
          className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="w-20 h-20 rounded-full bg-[#00A651]/15 text-[#00A651] flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10 animate-bounce" />
        </div>

        <div>
          <span className="text-xs font-bold text-[#00A651] uppercase tracking-wider block mb-1">
            Order Confirmed!
          </span>
          <h3 className="text-xl font-black text-slate-900 mb-1">
            Thank You for Choosing Bonem Pharm
          </h3>
          <p className="text-xs text-slate-500 font-medium">
            Order Number: <span className="font-mono font-bold text-slate-800">{activeOrderSuccess.id}</span>
          </p>
        </div>

        <div className="bg-slate-50 rounded-2xl p-4 text-left border border-slate-100 space-y-2 text-xs text-slate-700">
          <div className="flex justify-between font-bold text-slate-900">
            <span>Total Amount:</span>
            <span>{new Intl.NumberFormat('ru-RU').format(activeOrderSuccess.total_uzs)} UZS</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
            <MapPin className="w-3.5 h-3.5 text-[#00A651]" />
            <span className="truncate">{activeOrderSuccess.delivery_address}</span>
          </div>
        </div>

        <button
          onClick={handleClose}
          className="w-full py-3.5 rounded-2xl bg-[#00A651] hover:bg-[#008c44] text-white font-bold text-sm shadow-lg shadow-[#00A651]/30 transition-all active:scale-95 flex items-center justify-center gap-2"
        >
          <span>View Order Status in Profile</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
