import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Heart,
  Minus,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getDiscountPercent } from '../utils/formatters';
import ImageWithFallback from '../components/ImageWithFallback';

export default function ProductDetailPage({ productId, onBack, onOpenCart }) {
  const { products, addToCart, toggleWishlist, isWishlisted } = useStore();
  const product = products.find((p) => p.id === productId);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setActiveImageIdx(0);
      setSelectedColor(product.colors?.[0]?.name || 'Standard');
      setSelectedSize(product.sizes?.[0] || 'One Size');
      setQuantity(1);
    }
  }, [product]);

  if (!product) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-4">
        <p className="text-zinc-600">This product is no longer available.</p>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#18181B] text-white text-sm font-medium cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Return to Catalogue
        </button>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);
  const discount = getDiscountPercent(product.price, product.originalPrice);
  const outOfStock = product.stock <= 0;

  const handleAddToBag = () => {
    const ok = addToCart(product, {
      color: selectedColor,
      size: selectedSize,
      quantity,
    });
    if (ok) {
      onOpenCart();
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-[#18181B] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to {product.category}</span>
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Image gallery */}
        <div className="lg:col-span-7 space-y-3">
          <div className="aspect-[4/3] bg-[#F4F1EA] border border-zinc-200 rounded-lg overflow-hidden">
            <ImageWithFallback
              src={product.images?.[activeImageIdx] || product.images?.[0]}
              alt={product.title}
              fallbackLabel={product.title}
              className="w-full h-full object-cover object-center"
            />
          </div>

          {product.images?.length > 1 && (
            <div className="grid grid-cols-4 gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`aspect-[4/3] rounded-md overflow-hidden border transition-all cursor-pointer ${
                    activeImageIdx === idx
                      ? 'border-[#18181B] ring-1 ring-[#18181B]'
                      : 'border-zinc-200 opacity-75 hover:opacity-100'
                  }`}
                >
                  <ImageWithFallback
                    src={img}
                    alt={`${product.title} view ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Details & purchase controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-2 border-b border-zinc-200 pb-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#C2593F]">
                {product.category}
              </span>
              <span
                className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                  outOfStock
                    ? 'bg-zinc-100 border-zinc-300 text-zinc-600'
                    : product.stock <= 5
                    ? 'bg-[#C2593F]/10 border-[#C2593F]/30 text-[#C2593F]'
                    : 'bg-[#16654E]/10 border-[#16654E]/30 text-[#16654E]'
                }`}
              >
                {outOfStock
                  ? 'Out of stock'
                  : product.stock <= 5
                  ? `Only ${product.stock} left in stock`
                  : `In stock (${product.stock} units)`}
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B] tracking-tight">
              {product.title}
            </h1>
            <p className="text-sm text-zinc-600">{product.subtitle}</p>

            <div className="flex items-center gap-3 pt-1">
              <div className="inline-flex items-center gap-1 text-sm font-medium text-[#18181B]">
                <Star className="w-4 h-4 fill-[#C2593F] text-[#C2593F]" />
                <span>{product.rating.toFixed(1)}</span>
              </div>
              <span className="text-xs text-zinc-400">·</span>
              <span className="text-xs text-zinc-600">
                {product.reviewCount} verified reviews
              </span>
            </div>

            <div className="flex items-baseline gap-3 pt-3">
              <span className="font-display text-2xl font-bold text-[#18181B]">
                {formatINR(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-sm text-zinc-400 line-through">
                    {formatINR(product.originalPrice)}
                  </span>
                  <span className="text-xs font-semibold text-[#16654E]">
                    Save {discount}%
                  </span>
                </>
              )}
            </div>
            <p className="text-[11px] text-zinc-500">
              GST breakdown calculated transparently at checkout.
            </p>
          </div>

          <p className="text-sm text-zinc-700 leading-relaxed">
            {product.description}
          </p>

          {/* Color variant selector */}
          {product.colors?.length > 0 && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-zinc-500">
                  Finish / Colour
                </span>
                <span className="font-medium text-[#18181B]">
                  {selectedColor}
                </span>
              </div>
              <div className="flex flex-wrap gap-2.5">
                {product.colors.map((c) => {
                  const active = selectedColor === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => setSelectedColor(c.name)}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#18181B] bg-white text-[#18181B]'
                          : 'border-zinc-200 bg-transparent text-zinc-600 hover:border-zinc-300'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full border border-zinc-300"
                        style={{ backgroundColor: c.hex }}
                      />
                      <span>{c.name}</span>
                      {active && <Check className="w-3.5 h-3.5 text-[#C2593F]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Size / Edition selector */}
          {product.sizes?.length > 0 && (
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Size / Variant
              </span>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => {
                  const active = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`px-3.5 py-2 rounded-md border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-[#18181B] bg-[#18181B] text-[#FAF9F6]'
                          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Quantity + CTAs */}
          <div className="pt-2 space-y-3">
            <div className="flex items-center gap-3">
              <div className="inline-flex items-center border border-zinc-300 rounded-md bg-white h-11">
                <button
                  type="button"
                  disabled={outOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3 h-full text-zinc-600 hover:text-[#18181B] disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-9 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || quantity >= product.stock}
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  aria-label="Increase quantity"
                  className="px-3 h-full text-zinc-600 hover:text-[#18181B] disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={handleAddToBag}
                className={`flex-1 h-11 rounded-md text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
                  outOfStock
                    ? 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                    : 'bg-[#18181B] hover:bg-[#C2593F] text-[#FAF9F6] cursor-pointer'
                }`}
              >
                <ShoppingBag className="w-4 h-4" />
                <span>{outOfStock ? 'Currently Out of Stock' : 'Add to Bag'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label="Save to wishlist"
                className={`h-11 px-4 rounded-md border inline-flex items-center justify-center gap-2 text-sm font-medium transition-colors cursor-pointer ${
                  wishlisted
                    ? 'border-[#C2593F] bg-[#C2593F]/10 text-[#C2593F]'
                    : 'border-zinc-300 bg-white text-zinc-700 hover:border-[#18181B]'
                }`}
              >
                <Heart
                  className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`}
                />
                <span className="hidden sm:inline">
                  {wishlisted ? 'Saved' : 'Save'}
                </span>
              </button>
            </div>
          </div>

          {/* Delivery assurances */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-zinc-200 text-xs text-zinc-600">
            <div className="flex items-start gap-2">
              <Truck className="w-4 h-4 text-[#16654E] shrink-0 mt-0.5" />
              <span>Dispatches in 24h from Bengaluru</span>
            </div>
            <div className="flex items-start gap-2">
              <RotateCcw className="w-4 h-4 text-[#16654E] shrink-0 mt-0.5" />
              <span>14-day easy returns &amp; swaps</span>
            </div>
            <div className="flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#16654E] shrink-0 mt-0.5" />
              <span>GST tax invoice included</span>
            </div>
          </div>
        </div>
      </div>

      {/* Specs & Reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 mt-14 pt-10 border-t border-zinc-200">
        <div className="lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-[#18181B] mb-4">
            Specifications
          </h2>
          <div className="bg-white border border-zinc-200 rounded-lg divide-y divide-zinc-200">
            {product.specs?.map((spec) => (
              <div
                key={spec.label}
                className="px-4 py-3 flex items-start justify-between gap-4 text-sm"
              >
                <span className="text-zinc-500 shrink-0">{spec.label}</span>
                <span className="text-[#18181B] font-medium text-right">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-[#18181B]">
              Customer Reviews
            </h2>
            <span className="text-xs text-zinc-500">
              {product.rating.toFixed(1)} average · {product.reviewCount} ratings
            </span>
          </div>

          {product.reviews?.length > 0 ? (
            <div className="space-y-4">
              {product.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-white border border-zinc-200 rounded-lg p-5 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < rev.rating
                              ? 'fill-[#C2593F] text-[#C2593F]'
                              : 'text-zinc-300'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-zinc-400">{rev.date}</span>
                  </div>
                  <h3 className="font-display font-semibold text-sm text-[#18181B]">
                    {rev.title}
                  </h3>
                  <p className="text-sm text-zinc-600 leading-relaxed">
                    {rev.comment}
                  </p>
                  <p className="text-xs text-zinc-500 pt-1">
                    {rev.author} · {rev.city} ·{' '}
                    <span className="text-[#16654E] font-medium">
                      Verified Buyer
                    </span>
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-white border border-zinc-200 rounded-lg p-6 text-sm text-zinc-500">
              No written reviews yet for this new release.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
