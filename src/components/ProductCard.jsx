import { Heart, ShoppingBag, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountPercent } from '../utils/formatters';
import ImageWithFallback from './ImageWithFallback';

export default function ProductCard({ product, onOpenDetail }) {
  const { addToCart, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;
  const lowStock = product.stock > 0 && product.stock <= 5;

  const handleQuickAdd = (e) => {
    e.stopPropagation();
    addToCart(product);
  };

  const handleWishlistClick = (e) => {
    e.stopPropagation();
    toggleWishlist(product.id);
  };

  return (
    <article
      onClick={() => onOpenDetail(product.id)}
      className="group bg-white border border-zinc-200 rounded-lg overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-zinc-300 hover:shadow-sm cursor-pointer"
    >
      <div>
        <div className="relative aspect-[4/3] bg-[#F4F1EA] overflow-hidden border-b border-zinc-100">
          <ImageWithFallback
            src={product.images?.[0]}
            alt={product.title}
            fallbackLabel={product.category}
            className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
          />

          <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
            {discount > 0 && (
              <span className="px-2 py-0.5 rounded bg-[#16654E] text-white text-[11px] font-semibold tracking-wide">
                {discount}% OFF
              </span>
            )}
            {outOfStock ? (
              <span className="px-2 py-0.5 rounded bg-zinc-900 text-white text-[11px] font-medium">
                Out of Stock
              </span>
            ) : lowStock ? (
              <span className="px-2 py-0.5 rounded bg-[#C2593F] text-white text-[11px] font-medium">
                Only {product.stock} left
              </span>
            ) : product.badge ? (
              <span className="px-2 py-0.5 rounded bg-white/95 border border-zinc-200 text-[#18181B] text-[11px] font-medium">
                {product.badge}
              </span>
            ) : null}
          </div>

          <button
            type="button"
            onClick={handleWishlistClick}
            aria-label={wishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
            className={`absolute top-3 right-3 w-8 h-8 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
              wishlisted
                ? 'bg-[#C2593F] border-[#C2593F] text-white'
                : 'bg-white border-zinc-200 text-zinc-600 hover:text-[#C2593F] hover:border-zinc-300'
            }`}
          >
            <Heart
              className={`w-4 h-4 stroke-[1.8] ${wishlisted ? 'fill-current' : ''}`}
            />
          </button>
        </div>

        <div className="p-4 space-y-2">
          <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
            <span className="uppercase tracking-wider font-medium">
              {product.category}
            </span>
            <span className="inline-flex items-center gap-1 text-[#18181B] font-medium">
              <Star className="w-3.5 h-3.5 fill-[#C2593F] text-[#C2593F]" />
              {product.rating.toFixed(1)}
              <span className="text-zinc-400 font-normal">
                ({product.reviewCount})
              </span>
            </span>
          </div>

          <div>
            <h3 className="font-display font-semibold text-[15px] text-[#18181B] leading-snug group-hover:text-[#C2593F] transition-colors line-clamp-1">
              {product.title}
            </h3>
            <p className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
              {product.subtitle}
            </p>
          </div>

          {product.colors?.length > 0 && (
            <div className="flex items-center gap-1.5 pt-1">
              {product.colors.map((c) => (
                <span
                  key={c.name}
                  title={c.name}
                  className="w-3.5 h-3.5 rounded-full border border-zinc-300 inline-block"
                  style={{ backgroundColor: c.hex }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="px-4 pb-4 pt-2 flex items-center justify-between gap-3 border-t border-zinc-100 mt-1">
        <div className="flex items-baseline gap-2">
          <span className="font-display font-semibold text-base text-[#18181B]">
            {formatINR(product.price)}
          </span>
          {product.originalPrice > product.price && (
            <span className="text-xs text-zinc-400 line-through">
              {formatINR(product.originalPrice)}
            </span>
          )}
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={handleQuickAdd}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
            outOfStock
              ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed'
              : 'bg-[#18181B] text-[#FAF9F6] hover:bg-[#C2593F] cursor-pointer'
          }`}
        >
          <ShoppingBag className="w-3.5 h-3.5" />
          <span>{outOfStock ? 'Sold Out' : 'Add'}</span>
        </button>
      </div>
    </article>
  );
}
