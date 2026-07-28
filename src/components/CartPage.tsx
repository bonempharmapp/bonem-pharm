import React, { useState } from 'react';
import { ShoppingBag, Trash2, Plus, Minus, ArrowRight, ShieldCheck, FileText, CheckCircle2, MapPin, Phone, CreditCard, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';
import { createOrderInDB } from '../lib/supabase';
import { triggerHaptic } from '../lib/telegram';

export const CartPage: React.FC = () => {
  const { cart, updateCartQuantity, removeFromCart, clearCart, getCartTotalUZS, getCartTotalUSD, userProfile, addOrder, setActiveOrderSuccess, setActiveTab } = useStore();

  const [address, setAddress] = useState(userProfile?.delivery_address || 'Amir Temur Ave 42, Tashkent');
  const [phone, setPhone] = useState(userProfile?.phone_number || '+998 90 123 45 67');
  const [paymentMethod, setPaymentMethod] = useState<'telegram_pay' | 'cash' | 'card'>('telegram_pay');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const hasRxItem = cart.some((item) => item.product.requires_prescription);
  const totalUZS = getCartTotalUZS();
  const totalUSD = getCartTotalUSD();

  if (cart.length === 0) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
        <div className="w-20 h-20 rounded-full bg-[#00A651]/10 text-[#00A651] flex items-center justify-center mb-4">
          <ShoppingBag className="w-10 h-10" />
        </div>
        <h3 className="text-xl font-bold text-slate-900 mb-2">Your Cart is Empty</h3>
        <p className="text-slate-500 text-sm max-w-xs mb-6">
          Explore our wide selection of certified medicines, health supplements, and medical care products.
        </p>
        <button
          onClick={() => {
            triggerHaptic('light');
            setActiveTab('catalog');
          }}
          className="px-6 py-3.5 rounded-2xl bg-[#00A651] text-white font-bold text-sm shadow-lg shadow-[#00A651]/30 hover:bg-[#008c44] active:scale-95 transition-all"
        >
          Browse Medicines Catalog
        </button>
      </div>
    );
  }

  const handleCheckout = async () => {
    if (!address.trim() || !phone.trim()) {
      alert('Please provide a valid delivery address and phone number.');
      return;
    }

    setIsSubmitting(true);
    triggerHaptic('heavy');

    const orderPayload = {
      user_id: userProfile?.telegram_id || 10001,
      user_name: userProfile?.first_name ? `${userProfile.first_name} ${userProfile.last_name || ''}`.trim() : 'Telegram Customer',
      user_phone: phone,
      delivery_address: address,
      items: cart,
      total_uzs: totalUZS,
      total_usd: totalUSD,
      status: 'confirmed' as const,
      requires_prescription: hasRxItem,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'cash' ? ('unpaid' as const) : ('paid' as const),
    };

    try {
      const dbOrder = await createOrderInDB(orderPayload);
      const finalOrder = dbOrder || {
        ...orderPayload,
        id: `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        created_at: new Date().toISOString(),
      };

      addOrder(finalOrder);
      setActiveOrderSuccess(finalOrder);
      triggerHaptic('success');
    } catch (e) {
      console.error('Checkout error:', e);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto p-4 pb-28 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-slate-900 flex items-center gap-2">
          <ShoppingBag className="w-6 h-6 text-[#00A651]" />
          <span>Shopping Cart ({cart.length})</span>
        </h2>
        <button
          onClick={() => {
            triggerHaptic('light');
            clearCart();
          }}
          className="text-xs text-rose-600 font-semibold hover:underline flex items-center gap-1"
        >
          <Trash2 className="w-3.5 h-3.5" />
          Clear All
        </button>
      </div>

      {/* Cart Items List */}
      <div className="space-y-3">
        {cart.map((item) => (
          <div
            key={item.product.id}
            className="bg-white rounded-2xl p-4 border border-slate-200/80 shadow-2xs flex items-center gap-3"
          >
            <img
              src={item.product.image_url}
              alt={item.product.name}
              className="w-16 h-16 object-contain bg-slate-50 p-1 rounded-xl border border-slate-100"
            />
            <div className="flex-1 min-w-0">
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm truncate">
                {item.product.name}
              </h4>
              <span className="text-[10px] text-slate-400 font-medium block mb-1">
                {item.product.active_ingredients}
              </span>
              <div className="font-black text-slate-900 text-xs sm:text-sm">
                {new Intl.NumberFormat('ru-RU').format(item.product.price_uzs * item.quantity)} UZS
              </div>
            </div>

            {/* Stepper */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200">
              <button
                onClick={() => {
                  triggerHaptic('light');
                  updateCartQuantity(item.product.id, item.quantity - 1);
                }}
                className="w-6 h-6 rounded-lg bg-white text-slate-800 font-bold flex items-center justify-center text-xs shadow-2xs"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="font-bold text-xs px-1">{item.quantity}</span>
              <button
                onClick={() => {
                  triggerHaptic('light');
                  updateCartQuantity(item.product.id, item.quantity + 1);
                }}
                className="w-6 h-6 rounded-lg bg-[#00A651] text-white font-bold flex items-center justify-center text-xs shadow-2xs"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Rx Prescription Required Banner */}
      {hasRxItem && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 text-xs text-amber-900 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-amber-800">
            <FileText className="w-4 h-4 text-amber-600" />
            <span>Prescription Notice (Rx)</span>
          </div>
          <p className="leading-relaxed text-[11px]">
            Your order contains prescription medications. Our pharmacist will verify your prescription details upon delivery or contact you directly in Telegram.
          </p>
        </div>
      )}

      {/* Delivery Info Form */}
      <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-2xs space-y-4">
        <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
          <MapPin className="w-4 h-4 text-[#00A651]" />
          <span>Delivery Details</span>
        </h3>

        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Delivery Address (Tashkent)
          </label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs sm:text-sm rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#00A651]"
          />
        </div>

        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
            Contact Phone Number
          </label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 text-slate-900 text-xs sm:text-sm rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#00A651]"
          />
        </div>

        {/* Payment Method Selection */}
        <div>
          <label className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-2">
            Select Payment Method
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'telegram_pay', name: 'Telegram Pay', icon: CreditCard },
              { id: 'card', name: 'Click / Payme', icon: CreditCard },
              { id: 'cash', name: 'Cash on Delivery', icon: ShieldCheck },
            ].map((method) => (
              <button
                key={method.id}
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setPaymentMethod(method.id as 'telegram_pay' | 'cash' | 'card');
                }}
                className={`p-3 rounded-xl border text-center transition-all ${
                  paymentMethod === method.id
                    ? 'border-[#00A651] bg-[#00A651]/10 text-[#00A651] font-bold'
                    : 'border-slate-200 bg-slate-50 text-slate-700 font-medium'
                }`}
              >
                <span className="text-xs block leading-tight">{method.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Price Summary Box */}
      <div className="bg-slate-900 text-white rounded-3xl p-5 shadow-xl space-y-3">
        <div className="flex justify-between text-xs text-slate-300">
          <span>Subtotal</span>
          <span>{new Intl.NumberFormat('ru-RU').format(totalUZS)} UZS</span>
        </div>
        <div className="flex justify-between text-xs text-slate-300">
          <span>Express Delivery</span>
          <span className="text-emerald-400 font-bold">FREE</span>
        </div>
        <div className="pt-2 border-t border-slate-800 flex justify-between items-baseline">
          <span className="font-bold text-sm">Total Payable</span>
          <div className="text-right">
            <span className="text-xl font-black text-white">
              {new Intl.NumberFormat('ru-RU').format(totalUZS)} UZS
            </span>
            <span className="text-[10px] text-emerald-400 block font-bold">
              ~${totalUSD.toFixed(2)} USD
            </span>
          </div>
        </div>

        <button
          onClick={handleCheckout}
          disabled={isSubmitting}
          className="w-full mt-3 py-4 rounded-2xl bg-[#00A651] hover:bg-[#008c44] active:scale-[0.98] text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-[#00A651]/40 transition-all disabled:opacity-50"
        >
          <span>{isSubmitting ? 'Processing Order...' : 'Confirm Order via Telegram'}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
