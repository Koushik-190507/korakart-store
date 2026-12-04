import { useState } from 'react';
import { StoreProvider, useStore } from './context/StoreContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import WishlistDrawer from './components/WishlistDrawer';
import AuthModal from './components/AuthModal';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import AdminPage from './pages/AdminPage';

function ToastBanner() {
  const { toast } = useStore();
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] pointer-events-none">
      <div
        className={`px-4 py-2.5 rounded-lg border shadow-md text-xs sm:text-sm font-medium ${
          toast.tone === 'error'
            ? 'bg-[#C2593F] border-[#A6462E] text-white'
            : 'bg-[#18181B] border-zinc-800 text-[#FAF9F6]'
        }`}
      >
        {toast.message}
      </div>
    </div>
  );
}

function StoreShell() {
  const { setIsCartOpen } = useStore();
  const [currentPage, setCurrentPage] = useState('shop');
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const navigateTo = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openProductDetail = (productId) => {
    setSelectedProductId(productId);
    setCurrentPage('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#18181B]">
      <Navbar
        currentPage={currentPage}
        onNavigate={navigateTo}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="flex-1">
        {currentPage === 'shop' && (
          <ShopPage
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onClearSearch={() => setSearchQuery('')}
            onOpenDetail={openProductDetail}
          />
        )}

        {currentPage === 'product' && (
          <ProductDetailPage
            productId={selectedProductId}
            onBack={() => navigateTo('shop')}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}

        {currentPage === 'checkout' && (
          <CheckoutPage
            onBackToShop={() => navigateTo('shop')}
            onViewOrders={() => navigateTo('orders')}
          />
        )}

        {currentPage === 'orders' && (
          <OrdersPage onBrowseShop={() => navigateTo('shop')} />
        )}

        {currentPage === 'admin' && (
          <AdminPage onOpenDetail={openProductDetail} />
        )}
      </main>

      <Footer
        onNavigate={navigateTo}
        onSelectCategory={setSelectedCategory}
      />

      <CartDrawer onCheckout={() => navigateTo('checkout')} />
      <WishlistDrawer onOpenDetail={openProductDetail} />
      <AuthModal onNavigateOrders={() => navigateTo('orders')} />
      <ToastBanner />
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StoreShell />
    </StoreProvider>
  );
}
