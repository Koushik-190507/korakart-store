import { Heart, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';
import ImageWithFallback from './ImageWithFallback';

export default function WishlistDrawer({ onOpenDetail }) {
  const {
    products,
    wishlist,
    isWishlistOpen,
    setIsWishlistOpen,
    toggleWishlist,
    addToCart,
    setIsCartOpen,
  } = useStore();

  if (!isWishlistOpen) return null;

  const savedProducts = products.filter((p) => wishlist.includes(p.id));

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/40"
        onClick={() => setIsWishlistOpen(false)}
      />

      <aside
        aria-label="Saved Wishlist"
        className="relative w-full max-w-md bg-[#FAF9F6] border-l border-zinc-200 h-full flex flex-col shadow-xl"
      >
        <div className="px-5 py-4 border-b border-zinc-200 bg-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="w-5 h-5 text-[#C2593F]" />
            <h2 className="font-display font-semibold text-base text-[#18181B]">
              Saved Items ({savedProducts.length})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setIsWishlistOpen(false)}
            aria-label="Close wishlist"
            className="p-1.5 rounded-md text-zinc-500 hover:text-[#18181B] hover:bg-zinc-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3">
          {savedProducts.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#F4F1EA] border border-zinc-200 flex items-center justify-center">
                <Heart className="w-5 h-5 text-zinc-400" />
              </div>
              <p className="font-display font-semibold text-sm text-[#18181B]">
                No saved items yet
              </p>
              <p className="text-xs text-zinc-500 max-w-xs">
                Tap the heart icon on any product to keep a shortlist for later.
              </p>
            </div>
          ) : (
            savedProducts.map((product) => {
              const outOfStock = product.stock <= 0;
              return (
                <div
                  key={product.id}
                  className="bg-white border border-zinc-200 rounded-lg p-3 flex gap-3.5"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setIsWishlistOpen(false);
                      onOpenDetail(product.id);
                    }}
                    className="w-20 h-20 rounded-md bg-[#F4F1EA] border border-zinc-100 overflow-hidden shrink-0 cursor-pointer"
                  >
                    <ImageWithFallback
                      src={product.images?.[0]}
                      alt={product.title}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => {
                            setIsWishlistOpen(false);
                            onOpenDetail(product.id);
                          }}
                          className="font-display font-semibold text-sm text-[#18181B] hover:text-[#C2593F] truncate block text-left cursor-pointer"
                        >
                          {product.title}
                        </button>
                        <p className="text-xs font-semibold text-[#18181B] mt-0.5">
                          {formatINR(product.price)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        aria-label={`Remove ${product.title} from wishlist`}
                        className="text-zinc-400 hover:text-[#C2593F] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="pt-2">
                      <button
                        type="button"
                        disabled={outOfStock}
                        onClick={() => {
                          const ok = addToCart(product);
                          if (ok) {
                            setIsWishlistOpen(false);
                            setIsCartOpen(true);
                          }
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium ${
                          outOfStock
                            ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
                            : 'bg-[#18181B] hover:bg-[#C2593F] text-white cursor-pointer'
                        }`}
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>{outOfStock ? 'Out of Stock' : 'Move to Bag'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
}
