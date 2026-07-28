import React from 'react';
import { Plus, Minus, FileText, Check, Star } from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../store/useStore';
import { triggerHaptic } from '../lib/telegram';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { cart, addToCart, updateCartQuantity, setSelectedProductDetail } = useStore();

  const cartItem = cart.find((item) => item.product.id === product.id);
  const quantity = cartItem ? cartItem.quantity : 0;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('medium');
    addToCart(product, 1);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    updateCartQuantity(product.id, quantity + 1);
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    triggerHaptic('light');
    updateCartQuantity(product.id, quantity - 1);
  };

  const formattedPriceUZS = new Intl.NumberFormat('ru-RU').format(product.price_uzs);

  return (
    <div
      onClick={() => {
        triggerHaptic('light');
        setSelectedProductDetail(product);
      }}
      className="bg-white rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between group cursor-pointer relative"
    >
      {/* Top Badges */}
      <div className="absolute top-3 left-3 right-3 z-10 flex items-center justify-between gap-1 pointer-events-none">
        {product.requires_prescription ? (
          <span className="px-2.5 py-1 rounded-full bg-amber-500/90 backdrop-blur-md text-white text-[10px] font-bold flex items-center gap-1 shadow-sm">
            <FileText className="w-3 h-3" />
            Rx Required
          </span>
        ) : (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/90 backdrop-blur-md text-white text-[10px] font-bold shadow-sm">
            OTC
          </span>
        )}

        <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900/70 backdrop-blur-md text-white text-[10px] font-semibold">
          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
          <span>{product.rating}</span>
        </div>
      </div>

      {/* Product Image Container */}
      <div className="relative w-full aspect-4/3 bg-slate-50 overflow-hidden flex items-center justify-center p-4">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
      </div>

      {/* Product Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <span className="text-[10px] font-bold text-[#00A651] uppercase tracking-wider block mb-1">
            {product.manufacturer}
          </span>
          <h3 className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 mb-1">
            {product.name}
          </h3>
          <p className="text-slate-500 text-xs line-clamp-1 mb-2 font-medium">
            {product.active_ingredients}
          </p>
        </div>

        {/* Price & Cart Actions */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 mt-2">
          <div>
            <div className="font-black text-slate-900 text-sm sm:text-base leading-none">
              {formattedPriceUZS} <span className="text-[10px] font-bold text-slate-500">UZS</span>
            </div>
            <div className="text-[10px] font-semibold text-slate-400 mt-0.5">
              ~${product.price_usd.toFixed(2)} USD
            </div>
          </div>

          {quantity > 0 ? (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 bg-[#00A651]/10 border border-[#00A651]/30 rounded-2xl p-1"
            >
              <button
                onClick={handleDecrement}
                className="w-7 h-7 rounded-xl bg-white text-[#00A651] flex items-center justify-center font-bold text-xs shadow-sm hover:bg-slate-50 active:scale-90 transition-all"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-bold text-slate-900 text-xs px-1 min-w-4 text-center">
                {quantity}
              </span>
              <button
                onClick={handleIncrement}
                className="w-7 h-7 rounded-xl bg-[#00A651] text-white flex items-center justify-center font-bold text-xs shadow-sm hover:bg-[#008c44] active:scale-90 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleAdd}
              className="px-3 py-2 rounded-2xl bg-[#00A651] hover:bg-[#008c44] active:scale-95 text-white font-bold text-xs flex items-center gap-1 shadow-md shadow-[#00A651]/20 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
