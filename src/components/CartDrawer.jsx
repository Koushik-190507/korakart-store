import { useState } from 'react';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  Tag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODES,
  formatINR,
} from '../utils/formatters';
import ImageWithFallback from './ImageWithFallback';

export default function CartDrawer({ onCheckout }) {
  const {
    cart,
    cartCount,
    cartTotals,
    promoCode,
    setPromoCode,
    isCartOpen,
    setIsCartOpen,
    updateCartQuantity,
    removeFromCart,
    showToast,
  } = useStore();

  const [promoInput, setPromoInput] = useState(promoCode || '');
  const [promoError, setPromoError] = useState('');

  if (!isCartOpen) return null;

  const progressPct = Math.min(
    100,
    Math.round((cartTotals.subtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;

    const promo = PROMO_CODES[code];
    if (!promo) {
      setPromoError('Invalid code. Try WELCOME10 or BANYAN15.');
      return;
    }
    if (promo.minSubtotal && cartTotals.subtotal < promo.minSubtotal) {
      setPromoError(
        `${code} requires a minimum subtotal of ${formatINR(promo.minSubtotal)}.`
      );
      return;
    }
    setPromoError('');
    setPromoCode(code);
    showToast(`Promo ${code} applied`);
  };

  const handleRemovePromo = () => {
    setPromoCode('');
    setPromoInput('');
    setPromoError('');
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40 transition-opacity"
        onClick={() => setIsCartOpen(false)}
      />

      <aside
        aria-label="Shopping Bag"
        className="relative w-full max-w-md bg-[#FAF9F6] border-l border-zinc-200 h-full flex flex-col shadow-xl"
      >
        <div className="px-5 py-4 border-b border-zinc-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#18181B]" />
            <h2 className="font-display font-semibold text-base text-[#18181B]">
              Your Bag ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsCartOpen(false)}
            aria-label="Close bag"
            className="p-1.5 rounded-md text-zinc-500 hover:text-[#18181B] hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-[#F4F1EA] border-b border-zinc-200 space-y-2">
            <div className="flex items-center gap-2 text-xs text-[#18181B]">
              <Truck className="w-4 h-4 text-[#16654E] shrink-0" />
              {cartTotals.amountToFreeShipping > 0 ? (
                <span>
                  Add{' '}
                  <strong>{formatINR(cartTotals.amountToFreeShipping)}</strong>{' '}
                  more for <strong>free pan-India shipping</strong>
                </span>
              ) : (
                <span className="text-[#16654E] font-medium">
                  You&apos;ve unlocked free pan-India standard shipping
                </span>
              )}
            </div>
            <div className="w-full h-1.5 bg-zinc-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#16654E] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>
        )}

        {/* Cart items list */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#F4F1EA] border border-zinc-200 flex items-center justify-center">
                <ShoppingBag className="w-5 h-5 text-zinc-500" />
              </div>
              <p className="font-display font-semibold text-sm text-[#18181B]">
                Your bag is empty
              </p>
              <p className="text-xs text-zinc-500 max-w-xs">
                Explore audio hardware, waxed canvas carry goods, and studio
                essentials to get started.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.key}
                className="bg-white border border-zinc-200 rounded-lg p-3 flex gap-3.5"
              >
                <div className="w-20 h-20 rounded-md bg-[#F4F1EA] border border-zinc-100 overflow-hidden shrink-0">
                  <ImageWithFallback
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display font-semibold text-sm text-[#18181B] truncate">
                        {item.title}
                      </h3>
                      <p className="text-[11px] text-zinc-500 mt-0.5">
                        {item.color} · {item.size}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.key)}
                      aria-label={`Remove ${item.title}`}
                      className="text-zinc-400 hover:text-[#C2593F] p-1 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-zinc-200 rounded bg-[#FAF9F6]">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.key, -1)}
                        aria-label="Decrease quantity"
                        className="px-2 py-1 text-zinc-600 hover:text-[#18181B] cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-semibold text-[#18181B]">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.key, 1)}
                        aria-label="Increase quantity"
                        className="px-2 py-1 text-zinc-600 hover:text-[#18181B] cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <span className="font-display font-semibold text-sm text-[#18181B]">
                      {formatINR(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer summary */}
        {cart.length > 0 && (
          <div className="border-t border-zinc-200 bg-white px-5 py-4 space-y-4">
            <form onSubmit={handleApplyPromo} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Promo code (e.g. WELCOME10)"
                    disabled={Boolean(cartTotals.appliedPromo)}
                    className="w-full h-9 pl-8 pr-3 text-xs border border-zinc-200 rounded-md bg-[#FAF9F6] uppercase focus:outline-none focus:border-[#18181B] disabled:opacity-70"
                  />
                </div>
                {cartTotals.appliedPromo ? (
                  <button
                    type="button"
                    onClick={handleRemovePromo}
                    className="px-3 h-9 rounded-md border border-zinc-300 text-xs font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="submit"
                    className="px-3.5 h-9 rounded-md bg-zinc-900 text-white text-xs font-medium hover:bg-zinc-800 cursor-pointer"
                  >
                    Apply
                  </button>
                )}
              </div>
              {promoError && (
                <p className="text-[11px] text-[#C2593F]">{promoError}</p>
              )}
              {cartTotals.appliedPromo && (
                <p className="text-[11px] text-[#16654E] font-medium">
                  {cartTotals.appliedPromo.code} applied —{' '}
                  {cartTotals.appliedPromo.description}
                </p>
              )}
            </form>

            <div className="space-y-1.5 text-xs text-zinc-600 pt-1 border-t border-zinc-100">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="font-medium text-[#18181B]">
                  {formatINR(cartTotals.subtotal)}
                </span>
              </div>
              {cartTotals.discount > 0 && (
                <div className="flex justify-between text-[#16654E]">
                  <span>Promo Discount</span>
                  <span>-{formatINR(cartTotals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>GST (18%)</span>
                <span>{formatINR(cartTotals.gst)}</span>
              </div>
              <div className="flex justify-between">
                <span>Standard Shipping</span>
                <span>
                  {cartTotals.shipping === 0
                    ? 'Free'
                    : formatINR(cartTotals.shipping)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-zinc-200 text-sm font-display font-bold text-[#18181B]">
                <span>Estimated Total</span>
                <span>{formatINR(cartTotals.total)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setIsCartOpen(false);
                onCheckout();
              }}
              className="w-full h-11 rounded-md bg-[#18181B] hover:bg-[#C2593F] text-[#FAF9F6] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
