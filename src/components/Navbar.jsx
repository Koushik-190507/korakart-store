import { Heart, Search, ShoppingBag, User, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Navbar({
  currentPage,
  onNavigate,
  searchQuery,
  onSearchChange,
}) {
  const {
    cartCount,
    wishlist,
    user,
    setIsCartOpen,
    setIsWishlistOpen,
    setIsAuthOpen,
  } = useStore();

  const handleSearchInput = (e) => {
    onSearchChange(e.target.value);
    if (currentPage !== 'shop') {
      onNavigate('shop');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6] border-b border-zinc-200">
      <div className="bg-[#18181B] text-[#FAF9F6] text-[11px] sm:text-xs tracking-wide py-2 px-4 text-center">
        <span>
          Free pan-India delivery above ₹1,999 · Use code{' '}
          <strong className="font-semibold text-[#E89984]">WELCOME10</strong> for
          10% off
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-8">
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="flex items-center gap-2 text-left group cursor-pointer"
            >
              <span className="font-display font-bold text-lg sm:text-xl tracking-tight text-[#18181B]">
                BANYAN &amp; VOLT
              </span>
              <span className="w-2 h-2 rounded-full bg-[#C2593F] inline-block transition-transform group-hover:scale-125" />
            </button>

            <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className={`cursor-pointer transition-colors ${
                  currentPage === 'shop' || currentPage === 'product'
                    ? 'text-[#18181B] underline underline-offset-8 decoration-[#C2593F] decoration-2'
                    : 'text-zinc-600 hover:text-[#18181B]'
                }`}
              >
                Catalogue
              </button>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className={`cursor-pointer transition-colors ${
                  currentPage === 'orders'
                    ? 'text-[#18181B] underline underline-offset-8 decoration-[#C2593F] decoration-2'
                    : 'text-zinc-600 hover:text-[#18181B]'
                }`}
              >
                My Orders
              </button>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className={`cursor-pointer transition-colors ${
                  currentPage === 'admin'
                    ? 'text-[#18181B] underline underline-offset-8 decoration-[#C2593F] decoration-2'
                    : 'text-zinc-500 hover:text-[#18181B]'
                }`}
              >
                Store Manager
              </button>
            </nav>
          </div>

          <div className="hidden lg:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearchInput}
                placeholder="Search headphones, leather sleeves, khadi..."
                aria-label="Search products"
                className="w-full h-10 pl-10 pr-9 text-sm bg-white border border-zinc-200 rounded-md text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:border-[#18181B] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#18181B] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setIsWishlistOpen(true)}
              aria-label="Open wishlist"
              className="relative p-2 rounded-md border border-transparent hover:border-zinc-200 hover:bg-white text-zinc-700 hover:text-[#18181B] transition-colors cursor-pointer"
            >
              <Heart className="w-5 h-5 stroke-[1.75]" />
              {wishlist.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C2593F] text-white text-[10px] font-semibold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="flex items-center gap-2 h-9 px-3 rounded-md border border-zinc-200 bg-white hover:border-zinc-300 text-xs sm:text-sm font-medium text-[#18181B] transition-colors cursor-pointer"
            >
              <User className="w-4 h-4 text-zinc-600 stroke-[1.75]" />
              <span className="hidden sm:inline">
                {user ? user.name.split(' ')[0] : 'Sign In'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              aria-label="Open shopping bag"
              className="relative flex items-center gap-2 h-9 px-3.5 rounded-md bg-[#18181B] hover:bg-zinc-800 text-[#FAF9F6] text-xs sm:text-sm font-medium transition-colors cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4 stroke-[1.75]" />
              <span>Bag</span>
              {cartCount > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 rounded-full bg-[#C2593F] text-white text-[11px] font-semibold leading-none">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile navigation & search strip */}
        <div className="lg:hidden pb-3 space-y-2.5">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchInput}
              placeholder="Search products..."
              aria-label="Search products"
              className="w-full h-9 pl-9 pr-8 text-sm bg-white border border-zinc-200 rounded-md text-[#18181B] placeholder:text-zinc-400 focus:outline-none focus:border-[#18181B]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#18181B]"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="flex md:hidden items-center gap-4 text-xs font-medium pt-0.5">
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className={
                currentPage === 'shop' || currentPage === 'product'
                  ? 'text-[#18181B] font-semibold underline underline-offset-4 decoration-[#C2593F]'
                  : 'text-zinc-600'
              }
            >
              Catalogue
            </button>
            <button
              type="button"
              onClick={() => onNavigate('orders')}
              className={
                currentPage === 'orders'
                  ? 'text-[#18181B] font-semibold underline underline-offset-4 decoration-[#C2593F]'
                  : 'text-zinc-600'
              }
            >
              My Orders
            </button>
            <button
              type="button"
              onClick={() => onNavigate('admin')}
              className={
                currentPage === 'admin'
                  ? 'text-[#18181B] font-semibold underline underline-offset-4 decoration-[#C2593F]'
                  : 'text-zinc-500'
              }
            >
              Store Manager
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
