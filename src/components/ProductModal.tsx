import React, { useEffect } from 'react';
import { X, FileText, CheckCircle2, ShieldCheck, Plus, Minus, ShoppingBag, Globe, Building2, Package, Sparkles } from 'lucide-react';
import { useStore } from '../store/useStore';
import { triggerHaptic } from '../lib/telegram';

export const ProductModal: React.FC = () => {
  const { selectedProductDetail, setSelectedProductDetail, cart, addToCart, updateCartQuantity, setAIConsultOpen } = useStore();

  useEffect(() => {
    if (selectedProductDetail && window.Telegram?.WebApp?.BackButton) {
      window.Telegram.WebApp.BackButton.show();
      window.Telegram.WebApp.BackButton.onClick(() => {
        setSelectedProductDetail(null);
      });
      return () => {
        window.Telegram?.WebApp?.BackButton.hide();
      };
    }
  }, [selectedProductDetail, setSelectedProductDetail]);

  if (!selectedProductDetail) return null;

  const product = selectedProductDetail;
  const cartItem = cart.find((item) => item.product.id === product.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const handleAddToCart = () => {
    triggerHaptic('medium');
    addToCart(product, 1);
  };

  const formattedPriceUZS = new Intl.NumberFormat('ru-RU').format(product.price_uzs);

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 transition-opacity animate-in fade-in">
      <div className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col relative animate-in slide-in-from-bottom">
        {/* Header Close Button */}
        <button
          onClick={() => {
            triggerHaptic('light');
            setSelectedProductDetail(null);
          }}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Product Image Stage */}
        <div className="relative w-full aspect-16/10 bg-slate-50 p-6 flex items-center justify-center border-b border-slate-100">
          <img
            src={product.image_url}
            alt={product.name}
            className="h-full object-contain drop-shadow-md"
          />
          <div className="absolute bottom-3 left-4 flex gap-2">
            {product.requires_prescription ? (
              <span className="px-3 py-1 rounded-full bg-amber-500 text-white text-xs font-bold flex items-center gap-1 shadow-sm">
                <FileText className="w-3.5 h-3.5" />
                Doctor Prescription Required
              </span>
            ) : (
              <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 shadow-sm">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Over The Counter (OTC)
              </span>
            )}
          </div>
        </div>

        {/* Product Info Content */}
        <div className="p-6 flex-1 flex flex-col justify-between space-y-6">
          <div>
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-[#00A651] uppercase tracking-wider">
                {product.category_name}
              </span>
              <span className="text-xs font-medium text-slate-400">
                In Stock: {product.stock_quantity} units
              </span>
            </div>

            <h2 className="text-xl font-bold text-slate-900 mb-1 leading-snug">
              {product.name}
            </h2>
            <p className="text-slate-500 text-sm font-medium mb-4">
              Generic: {product.generic_name}
            </p>

            {/* Price Box */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-5 flex items-baseline justify-between">
              <div>
                <span className="text-2xl font-black text-slate-900">
                  {formattedPriceUZS} UZS
                </span>
                <span className="text-xs font-semibold text-slate-400 block mt-0.5">
                  Approx. ${product.price_usd.toFixed(2)} USD
                </span>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-[#00A651] bg-[#00A651]/10 px-2.5 py-1 rounded-lg">
                  {product.volume_or_pack}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="space-y-4">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Medical Indications & Description
                </h4>
                <p className="text-slate-700 text-sm leading-relaxed">
                  {product.description}
                </p>
              </div>

              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1.5">
                  Dosage & Administration
                </h4>
                <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3 text-xs text-emerald-900 font-medium leading-relaxed">
                  {product.dosage}
                </div>
              </div>

              {/* Grid Metadata */}
              <div className="grid grid-cols-2 gap-3 pt-2">
                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <Building2 className="w-4 h-4 text-[#00A651]" />
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">MANUFACTURER</span>
                    <span className="text-xs font-bold text-slate-800">{product.manufacturer}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 rounded-xl bg-slate-50 border border-slate-100">
                  <Globe className="w-4 h-4 text-[#00A651]" />
                  <div>
                    <span className="text-[10px] text-slate-400 block font-bold">ORIGIN</span>
                    <span className="text-xs font-bold text-slate-800">{product.country_of_origin}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* AI Consult Shortcut */}
          <button
            onClick={() => {
              triggerHaptic('medium');
              setSelectedProductDetail(null);
              setAIConsultOpen(true);
            }}
            className="w-full py-2.5 px-4 rounded-xl bg-[#00A651]/10 hover:bg-[#00A651]/20 text-[#00A651] text-xs font-bold flex items-center justify-center gap-2 border border-[#00A651]/30 transition-all"
          >
            <Sparkles className="w-4 h-4" />
            <span>Have questions? Ask Bonem AI Pharmacist</span>
          </button>

          {/* Bottom Sticky Action Button */}
          <div className="pt-3 border-t border-slate-100">
            {quantity > 0 ? (
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 bg-slate-100 p-2 rounded-2xl border border-slate-200">
                  <button
                    onClick={() => {
                      triggerHaptic('light');
                      updateCartQuantity(product.id, quantity - 1);
                    }}
                    className="w-10 h-10 rounded-xl bg-white text-slate-900 font-bold flex items-center justify-center shadow-sm active:scale-90 transition-all"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="font-bold text-slate-900 text-base px-2">
                    {quantity}
                  </span>
                  <button
                    onClick={() => {
                      triggerHaptic('light');
                      updateCartQuantity(product.id, quantity + 1);
                    }}
                    className="w-10 h-10 rounded-xl bg-[#00A651] text-white font-bold flex items-center justify-center shadow-sm active:scale-90 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="flex-1 text-right">
                  <span className="text-xs text-slate-400 block font-semibold">Total In Cart</span>
                  <span className="text-lg font-black text-slate-900">
                    {new Intl.NumberFormat('ru-RU').format(product.price_uzs * quantity)} UZS
                  </span>
                </div>
              </div>
            ) : (
              <button
                onClick={handleAddToCart}
                className="w-full py-4 rounded-2xl bg-[#00A651] hover:bg-[#008c44] active:scale-[0.98] text-white font-bold text-base flex items-center justify-center gap-2 shadow-lg shadow-[#00A651]/30 transition-all"
              >
                <ShoppingBag className="w-5 h-5" />
                <span>Add to Shopping Cart</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
