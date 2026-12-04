import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { INITIAL_PRODUCTS } from '../data/products';
import { DEMO_CUSTOMER, INITIAL_DEMO_ORDERS } from '../data/seedOrders';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { calculateOrderTotals } from '../utils/formatters';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [products, setProducts] = useLocalStorage('bv_products_v1', INITIAL_PRODUCTS);
  const [cart, setCart] = useLocalStorage('bv_cart_v1', []);
  const [wishlist, setWishlist] = useLocalStorage('bv_wishlist_v1', []);
  const [promoCode, setPromoCode] = useLocalStorage('bv_promo_v1', '');
  const [user, setUser] = useLocalStorage('bv_user_v1', null);
  const [registeredUsers, setRegisteredUsers] = useLocalStorage('bv_users_v1', [
    { ...DEMO_CUSTOMER, password: 'demo123' },
  ]);
  const [orders, setOrders] = useLocalStorage('bv_orders_v1', INITIAL_DEMO_ORDERS);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'default') => {
    const id = Date.now();
    setToast({ id, message, tone });
    window.setTimeout(() => {
      setToast((current) => (current?.id === id ? null : current));
    }, 3000);
  }, []);

  const addToCart = useCallback(
    (product, options = {}) => {
      const color = options.color || product.colors?.[0]?.name || 'Standard';
      const size = options.size || product.sizes?.[0] || 'One Size';
      const qtyToAdd = options.quantity || 1;
      const itemKey = `${product.id}__${color}__${size}`;

      const liveProduct = products.find((p) => p.id === product.id) || product;
      if (liveProduct.stock <= 0) {
        showToast('This item is currently out of stock.', 'error');
        return false;
      }

      let added = true;
      setCart((prev) => {
        const existing = prev.find((item) => item.key === itemKey);
        const totalExistingForProduct = prev
          .filter((item) => item.productId === product.id)
          .reduce((sum, item) => sum + item.quantity, 0);

        if (totalExistingForProduct + qtyToAdd > liveProduct.stock) {
          added = false;
          return prev;
        }

        if (existing) {
          return prev.map((item) =>
            item.key === itemKey
              ? { ...item, quantity: item.quantity + qtyToAdd }
              : item
          );
        }

        return [
          ...prev,
          {
            key: itemKey,
            productId: product.id,
            title: product.title,
            category: product.category,
            price: liveProduct.price,
            originalPrice: liveProduct.originalPrice,
            image: liveProduct.images?.[0] || '',
            color,
            size,
            quantity: qtyToAdd,
          },
        ];
      });

      if (!added) {
        showToast(`Only ${liveProduct.stock} units available in stock.`, 'error');
        return false;
      }

      showToast(`${product.title} added to bag`);
      return true;
    },
    [products, setCart, showToast]
  );

  const updateCartQuantity = useCallback(
    (key, delta) => {
      setCart((prev) => {
        const target = prev.find((item) => item.key === key);
        if (!target) return prev;

        const nextQty = target.quantity + delta;
        if (nextQty <= 0) {
          return prev.filter((item) => item.key !== key);
        }

        const liveProduct = products.find((p) => p.id === target.productId);
        const maxStock = liveProduct ? liveProduct.stock : 99;
        const otherVariantsQty = prev
          .filter((item) => item.productId === target.productId && item.key !== key)
          .reduce((sum, item) => sum + item.quantity, 0);

        if (otherVariantsQty + nextQty > maxStock) {
          showToast(`Only ${maxStock} units available in stock.`, 'error');
          return prev;
        }

        return prev.map((item) =>
          item.key === key ? { ...item, quantity: nextQty } : item
        );
      });
    },
    [products, setCart, showToast]
  );

  const removeFromCart = useCallback(
    (key) => {
      setCart((prev) => prev.filter((item) => item.key !== key));
    },
    [setCart]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode('');
  }, [setCart, setPromoCode]);

  const toggleWishlist = useCallback(
    (productId) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          showToast('Removed from saved items');
          return prev.filter((id) => id !== productId);
        }
        showToast('Saved to wishlist');
        return [...prev, productId];
      });
    },
    [setWishlist, showToast]
  );

  const isWishlisted = useCallback(
    (productId) => wishlist.includes(productId),
    [wishlist]
  );

  const loginDemoCustomer = useCallback(() => {
    setUser(DEMO_CUSTOMER);
    setIsAuthOpen(false);
    showToast(`Signed in as ${DEMO_CUSTOMER.name}`);
  }, [setUser, showToast]);

  const loginWithEmail = useCallback(
    (email, password) => {
      const normalized = email.trim().toLowerCase();
      const matched = registeredUsers.find(
        (u) => u.email.toLowerCase() === normalized && u.password === password
      );
      if (!matched) {
        return { ok: false, error: 'Invalid email or password.' };
      }
      const { password: _removed, ...safeUser } = matched;
      setUser(safeUser);
      setIsAuthOpen(false);
      showToast(`Welcome back, ${safeUser.name}`);
      return { ok: true };
    },
    [registeredUsers, setUser, showToast]
  );

  const signupCustomer = useCallback(
    ({ name, email, phone, password }) => {
      const normalized = email.trim().toLowerCase();
      if (registeredUsers.some((u) => u.email.toLowerCase() === normalized)) {
        return { ok: false, error: 'An account with this email already exists.' };
      }
      const newUser = {
        id: `usr-${Date.now()}`,
        name: name.trim(),
        email: normalized,
        phone: phone.trim(),
        defaultAddress: {
          fullName: name.trim(),
          phone: phone.trim(),
          email: normalized,
          addressLine: '',
          city: '',
          state: 'Karnataka',
          pincode: '',
        },
      };
      setRegisteredUsers((prev) => [...prev, { ...newUser, password }]);
      setUser(newUser);
      setIsAuthOpen(false);
      showToast(`Account created for ${newUser.name}`);
      return { ok: true };
    },
    [registeredUsers, setRegisteredUsers, setUser, showToast]
  );

  const logout = useCallback(() => {
    setUser(null);
    showToast('Signed out');
  }, [setUser, showToast]);

  const placeOrder = useCallback(
    ({ shippingAddress, deliveryMethod, paymentMethod }) => {
      const totals = calculateOrderTotals(cart, promoCode, deliveryMethod);
      const orderNum = Math.floor(10000 + Math.random() * 90000);
      const newOrder = {
        id: `ORD-${orderNum}`,
        userId: user?.id || 'guest',
        createdAt: new Date().toISOString(),
        status: 'Confirmed',
        deliveryMethod,
        paymentMethod,
        shippingAddress,
        items: cart.map((item) => ({
          productId: item.productId,
          title: item.title,
          image: item.image,
          color: item.color,
          size: item.size,
          price: item.price,
          quantity: item.quantity,
        })),
        totals: {
          subtotal: totals.subtotal,
          discount: totals.discount,
          promoCode: totals.appliedPromo?.code || null,
          gst: totals.gst,
          shipping: totals.shipping,
          total: totals.total,
        },
      };

      // Deduct stock per ordered product
      setProducts((prevProducts) =>
        prevProducts.map((prod) => {
          const orderedQty = cart
            .filter((item) => item.productId === prod.id)
            .reduce((sum, item) => sum + item.quantity, 0);
          if (orderedQty === 0) return prod;
          return {
            ...prod,
            stock: Math.max(0, prod.stock - orderedQty),
          };
        })
      );

      setOrders((prev) => [newOrder, ...prev]);
      clearCart();
      return newOrder;
    },
    [cart, promoCode, user, setProducts, setOrders, clearCart]
  );

  const addProduct = useCallback(
    (payload) => {
      const newProduct = {
        id: `bv-cust-${Date.now().toString().slice(-5)}`,
        slug: payload.title
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)/g, ''),
        title: payload.title.trim(),
        subtitle: payload.subtitle?.trim() || 'Studio edition · Dispatches in 24h',
        category: payload.category,
        price: Number(payload.price),
        originalPrice: Number(payload.originalPrice) || Number(payload.price),
        rating: 4.8,
        reviewCount: 1,
        stock: Number(payload.stock),
        featuredRank: 0,
        badge: 'New Arrival',
        images: [payload.image.trim()],
        colors: [{ name: payload.color?.trim() || 'Default Finish', hex: '#27272A' }],
        sizes: [payload.size?.trim() || 'Standard'],
        description:
          payload.description?.trim() ||
          'Crafted for everyday utility with durable materials and clean proportions.',
        specs: [
          { label: 'Category', value: payload.category },
          { label: 'Warranty', value: '1 Year Standard Warranty' },
        ],
        reviews: [],
      };
      setProducts((prev) => [newProduct, ...prev]);
      showToast(`${newProduct.title} added to catalogue`);
      return newProduct;
    },
    [setProducts, showToast]
  );

  const updateProductStock = useCallback(
    (productId, nextStock) => {
      const parsed = Math.max(0, Number(nextStock) || 0);
      setProducts((prev) =>
        prev.map((p) => (p.id === productId ? { ...p, stock: parsed } : p))
      );
    },
    [setProducts]
  );

  const deleteProduct = useCallback(
    (productId) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      setCart((prev) => prev.filter((item) => item.productId !== productId));
      setWishlist((prev) => prev.filter((id) => id !== productId));
      showToast('Product removed from storefront');
    },
    [setProducts, setCart, setWishlist, showToast]
  );

  const resetDemoCatalog = useCallback(() => {
    setProducts(INITIAL_PRODUCTS);
    showToast('Storefront catalogue restored to defaults');
  }, [setProducts, showToast]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartTotals = useMemo(
    () => calculateOrderTotals(cart, promoCode, 'standard'),
    [cart, promoCode]
  );

  const visibleOrders = useMemo(() => {
    if (!user) {
      return orders.filter((o) => o.userId === 'guest');
    }
    return orders.filter((o) => o.userId === user.id || o.userId === 'guest');
  }, [orders, user]);

  const value = {
    products,
    cart,
    cartCount,
    cartTotals,
    wishlist,
    promoCode,
    setPromoCode,
    user,
    orders: visibleOrders,
    allOrders: orders,
    isCartOpen,
    setIsCartOpen,
    isWishlistOpen,
    setIsWishlistOpen,
    isAuthOpen,
    setIsAuthOpen,
    toast,
    showToast,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    isWishlisted,
    loginDemoCustomer,
    loginWithEmail,
    signupCustomer,
    logout,
    placeOrder,
    addProduct,
    updateProductStock,
    deleteProduct,
    resetDemoCatalog,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used inside StoreProvider');
  }
  return ctx;
}
