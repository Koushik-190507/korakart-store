import { Package, Sparkles } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR } from '../utils/formatters';
import ImageWithFallback from '../components/ImageWithFallback';

const STATUS_STYLES = {
  Confirmed: 'bg-[#16654E]/10 text-[#16654E] border-[#16654E]/30',
  Packed: 'bg-[#C2593F]/10 text-[#C2593F] border-[#C2593F]/30',
  Shipped: 'bg-zinc-900 text-[#FAF9F6] border-zinc-900',
};

export default function OrdersPage({ onBrowseShop }) {
  const { user, orders, setIsAuthOpen, loginDemoCustomer } = useStore();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#18181B]">
            My Orders
          </h1>
          <p className="text-sm text-zinc-600 mt-1">
            {user
              ? `Showing order history for ${user.name} (${user.email})`
              : 'Sign in to view saved account orders, or place an order to see it tracked here.'}
          </p>
        </div>

        {!user && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={loginDemoCustomer}
              className="px-4 h-9 rounded-md bg-[#16654E] hover:bg-[#12523F] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Demo Customer Login</span>
            </button>
            <button
              type="button"
              onClick={() => setIsAuthOpen(true)}
              className="px-4 h-9 rounded-md border border-zinc-300 bg-white text-xs font-medium text-[#18181B] cursor-pointer"
            >
              Sign In
            </button>
          </div>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-zinc-200 rounded-xl py-16 px-4 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-[#F4F1EA] border border-zinc-200 flex items-center justify-center mx-auto">
            <Package className="w-5 h-5 text-zinc-500" />
          </div>
          <h2 className="font-display font-semibold text-base text-[#18181B]">
            No orders found yet
          </h2>
          <p className="text-sm text-zinc-500 max-w-md mx-auto">
            Use the Demo Customer Login above to inspect sample order history, or
            complete a checkout to create a live order.
          </p>
          <button
            type="button"
            onClick={onBrowseShop}
            className="mt-2 px-5 py-2.5 rounded-md bg-[#18181B] text-white text-xs font-semibold cursor-pointer"
          >
            Explore Products
          </button>
        </div>
      ) : (
        <div className="space-y-5">
          {orders.map((order) => {
            const dateStr = new Date(order.createdAt).toLocaleDateString(
              'en-IN',
              {
                day: '2-digit',
                month: 'short',
                year: 'numeric',
              }
            );
            const badgeStyle =
              STATUS_STYLES[order.status] ||
              'bg-zinc-100 text-zinc-700 border-zinc-200';

            return (
              <article
                key={order.id}
                className="bg-white border border-zinc-200 rounded-xl overflow-hidden"
              >
                <div className="px-5 py-4 bg-[#FAF9F6] border-b border-zinc-200 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-6 text-xs">
                    <div>
                      <span className="text-zinc-500 block">Order ID</span>
                      <span className="font-mono font-semibold text-sm text-[#18181B]">
                        #{order.id}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Placed On</span>
                      <span className="font-medium text-[#18181B]">
                        {dateStr}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Payment</span>
                      <span className="font-medium text-[#18181B]">
                        {order.paymentMethod}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 block">Total</span>
                      <span className="font-display font-bold text-sm text-[#18181B]">
                        {formatINR(order.totals.total)}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold border ${badgeStyle}`}
                  >
                    {order.status}
                  </span>
                </div>

                <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-6">
                  <div className="md:col-span-8 divide-y divide-zinc-100">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${item.productId}-${idx}`}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <div className="w-14 h-14 rounded-md bg-[#F4F1EA] border border-zinc-100 overflow-hidden shrink-0">
                            <ImageWithFallback
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-display font-semibold text-sm text-[#18181B] truncate">
                              {item.title}
                            </p>
                            <p className="text-xs text-zinc-500 mt-0.5">
                              {item.color} · {item.size} · Qty {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-[#18181B] shrink-0">
                          {formatINR(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="md:col-span-4 bg-[#FAF9F6] border border-zinc-200 rounded-lg p-4 text-xs space-y-2 h-fit">
                    <p className="font-semibold uppercase tracking-wider text-zinc-500">
                      Ship To
                    </p>
                    <p className="font-medium text-[#18181B]">
                      {order.shippingAddress.fullName}
                    </p>
                    <p className="text-zinc-600 leading-relaxed">
                      {order.shippingAddress.addressLine},{' '}
                      {order.shippingAddress.city}, {order.shippingAddress.state}{' '}
                      — {order.shippingAddress.pincode}
                    </p>
                    <div className="pt-2 border-t border-zinc-200 space-y-1 text-zinc-600">
                      <div className="flex justify-between">
                        <span>GST (18%)</span>
                        <span>{formatINR(order.totals.gst)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Shipping</span>
                        <span>
                          {order.totals.shipping === 0
                            ? 'Free'
                            : formatINR(order.totals.shipping)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
