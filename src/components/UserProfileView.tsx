import React from 'react';
import { User, ShieldCheck, Crown, Globe, Hash, Clock, Package, CheckCircle2, Phone, MapPin, AlertCircle } from 'lucide-react';
import { useStore } from '../store/useStore';
import { triggerHaptic } from '../lib/telegram';

export const UserProfileView: React.FC = () => {
  const { userProfile, orders } = useStore();

  return (
    <div className="max-w-md mx-auto p-4 pb-28 space-y-6">
      {/* Profile Card Header */}
      <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-2xs relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#00A651]/10 rounded-bl-full pointer-events-none" />

        <div className="flex items-center gap-4 mb-5 relative z-10">
          <div className="relative w-16 h-16 rounded-2xl bg-[#00A651]/10 border-2 border-[#00A651]/30 overflow-hidden flex items-center justify-center text-[#00A651] shadow-md">
            {userProfile?.photo_url ? (
              <img
                src={userProfile.photo_url}
                alt={userProfile.first_name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <User className="w-8 h-8 text-[#00A651]" />
            )}
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-black text-slate-900">
                {userProfile?.first_name || 'Telegram User'}{' '}
                {userProfile?.last_name || ''}
              </h2>
              {userProfile?.is_premium && (
                <span className="p-1 rounded-full bg-amber-500 text-white shadow-xs" title="Telegram Premium">
                  <Crown className="w-3.5 h-3.5" />
                </span>
              )}
            </div>

            {userProfile?.username ? (
              <span className="text-xs font-semibold text-[#00A651]">
                @{userProfile.username}
              </span>
            ) : (
              <span className="text-xs text-slate-400 font-medium">No Telegram @username</span>
            )}
          </div>
        </div>

        {/* Telegram Specs Grid */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-slate-100">
          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center gap-2.5">
            <Hash className="w-4 h-4 text-[#00A651]" />
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Telegram ID</span>
              <span className="text-xs font-bold text-slate-900 font-mono">
                {userProfile?.telegram_id || 'Unavailable'}
              </span>
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100 flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-[#00A651]" />
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block">Language</span>
              <span className="text-xs font-bold text-slate-900 uppercase">
                {userProfile?.language_code || 'EN'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Orders History Section */}
      <div className="space-y-4">
        <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
          <Package className="w-5 h-5 text-[#00A651]" />
          <span>My Order History ({orders.length})</span>
        </h3>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 text-center text-slate-500 text-xs shadow-2xs">
            <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-700 mb-1">No Orders Yet</p>
            <p className="text-slate-400 max-w-xs mx-auto">
              Orders placed inside this Telegram Mini App will appear here in real time.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs space-y-3"
              >
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div>
                    <span className="font-black text-xs text-slate-900 font-mono">{ord.id}</span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      {new Date(ord.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#00A651] border border-emerald-200 text-xs font-bold capitalize">
                    {ord.status}
                  </span>
                </div>

                <div className="text-xs text-slate-700 space-y-1">
                  <div className="font-bold text-slate-900">
                    {ord.items.length} items • {new Intl.NumberFormat('ru-RU').format(ord.total_uzs)} UZS
                  </div>
                  <div className="text-[11px] text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{ord.delivery_address}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
