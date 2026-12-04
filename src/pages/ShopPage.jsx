import { useMemo, useState } from 'react';
import { ArrowRight, SlidersHorizontal, X } from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';
import ProductCard from '../components/ProductCard';
import ImageWithFallback from '../components/ImageWithFallback';

export default function ShopPage({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onClearSearch,
  onOpenDetail,
}) {
  const { products } = useStore();

  const maxCatalogPrice = useMemo(() => {
    const highest = Math.max(...products.map((p) => p.price), 10000);
    return Math.ceil(highest / 500) * 500;
  }, [products]);

  const [maxPrice, setMaxPrice] = useState(12000);
  const [sortBy, setSortBy] = useState('featured');
  const [inStockOnly, setInStockOnly] = useState(false);

  const effectiveMaxPrice = Math.min(Math.max(maxPrice, 1000), maxCatalogPrice);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = products.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) {
        return false;
      }
      if (item.price > effectiveMaxPrice) {
        return false;
      }
      if (inStockOnly && item.stock <= 0) {
        return false;
      }
      if (q) {
        const haystack = `${item.title} ${item.subtitle} ${item.category} ${item.description}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'rating') {
      return [...list].sort(
        (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount
      );
    }
    return [...list].sort(
      (a, b) => (a.featuredRank ?? 99) - (b.featuredRank ?? 99)
    );
  }, [products, selectedCategory, effectiveMaxPrice, inStockOnly, searchQuery, sortBy]);

  const heroProduct = products[0];

  const resetFilters = () => {
    onSelectCategory('All');
    setMaxPrice(maxCatalogPrice);
    setInStockOnly(false);
    setSortBy('featured');
    onClearSearch();
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    effectiveMaxPrice < maxCatalogPrice ||
    inStockOnly ||
    Boolean(searchQuery.trim());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
      {/* Editorial Hero */}
      {!searchQuery && selectedCategory === 'All' && (
        <section className="bg-white border border-zinc-200 rounded-xl overflow-hidden mb-10">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#C2593F]">
                  <span>Bengaluru Studio · Season 04</span>
                </div>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#18181B] leading-[1.12] tracking-tight">
                  Honest hardware, carry goods &amp; daily layers.
                </h1>
                <p className="text-sm sm:text-base text-zinc-600 max-w-xl leading-relaxed">
                  Built in small batches using anodized aluminium, handspun
                  khadi, and waxed cotton canvas. Fairly priced in INR with
                  transparent GST and doorstep warranty across India.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('catalogue-section');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#18181B] hover:bg-[#C2593F] text-[#FAF9F6] text-sm font-medium transition-colors cursor-pointer"
                >
                  <span>Browse Catalogue</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Audio & Tech')}
                  className="px-4 py-2.5 rounded-md border border-zinc-300 bg-[#FAF9F6] hover:border-[#18181B] text-sm font-medium text-[#18181B] transition-colors cursor-pointer"
                >
                  Audio &amp; Tech
                </button>
                <button
                  type="button"
                  onClick={() => onSelectCategory('Everyday Carry')}
                  className="px-4 py-2.5 rounded-md border border-zinc-300 bg-[#FAF9F6] hover:border-[#18181B] text-sm font-medium text-[#18181B] transition-colors cursor-pointer"
                >
                  Everyday Carry
                </button>
              </div>
            </div>

            {heroProduct && (
              <div
                onClick={() => onOpenDetail(heroProduct.id)}
                className="lg:col-span-5 bg-[#F4F1EA] border-t lg:border-t-0 lg:border-l border-zinc-200 relative group cursor-pointer min-h-[260px]"
              >
                <ImageWithFallback
                  src={heroProduct.images?.[0]}
                  alt={heroProduct.title}
                  className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.02]"
                />
                <div className="absolute bottom-4 left-4 right-4 bg-white/95 border border-zinc-200 rounded-lg p-3.5 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider font-semibold text-[#C2593F]">
                      Featured Release
                    </p>
                    <p className="font-display font-semibold text-sm text-[#18181B]">
                      {heroProduct.title}
                    </p>
                  </div>
                  <span className="font-display font-bold text-sm text-[#18181B] shrink-0">
                    {formatINR(heroProduct.price)}
                  </span>
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Catalogue Header & Filter Controls */}
      <section id="catalogue-section" className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-zinc-200">
          {/* Category Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => onSelectCategory(category)}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#18181B] border-[#18181B] text-[#FAF9F6]'
                      : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-400'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Price slider + In Stock + Sort */}
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-3 bg-white border border-zinc-200 rounded-md px-3 py-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-zinc-500" />
              <label
                htmlFor="price-range"
                className="text-xs text-zinc-600 whitespace-nowrap"
              >
                Max:{' '}
                <strong className="text-[#18181B] font-semibold">
                  {formatINR(effectiveMaxPrice)}
                </strong>
              </label>
              <input
                id="price-range"
                type="range"
                min={1000}
                max={maxCatalogPrice}
                step={250}
                value={effectiveMaxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="bv-slider w-24 sm:w-28"
              />
            </div>

            <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-zinc-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="rounded border-zinc-300 text-[#18181B] focus:ring-[#18181B]"
              />
              <span>In stock only</span>
            </label>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="h-9 px-3 rounded-md border border-zinc-200 bg-white text-xs sm:text-sm text-[#18181B] focus:outline-none focus:border-[#18181B] cursor-pointer"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Status bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
          <div className="flex items-center gap-2">
            <span>
              Showing <strong className="text-[#18181B]">{filteredProducts.length}</strong>{' '}
              {filteredProducts.length === 1 ? 'product' : 'products'}
            </span>
            {searchQuery.trim() && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-white border border-zinc-200 text-[#18181B]">
                Query: &ldquo;{searchQuery}&rdquo;
                <button
                  type="button"
                  onClick={onClearSearch}
                  className="text-zinc-400 hover:text-[#18181B] cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            )}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="text-xs font-medium text-[#C2593F] hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onOpenDetail={onOpenDetail}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white border border-zinc-200 rounded-lg py-16 px-4 text-center space-y-3">
            <p className="font-display font-semibold text-base text-[#18181B]">
              No products match your current filters
            </p>
            <p className="text-sm text-zinc-500 max-w-md mx-auto">
              Try widening your price ceiling or clearing your search term to
              view the full Banyan &amp; Volt catalogue.
            </p>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-2 px-4 py-2 rounded-md bg-[#18181B] text-[#FAF9F6] text-xs font-medium cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
