export default function Footer({ onNavigate, onSelectCategory }) {
  return (
    <footer className="border-t border-zinc-200 bg-[#F4F1EA] mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-lg tracking-tight text-[#18181B]">
                BANYAN &amp; VOLT
              </span>
              <span className="w-2 h-2 rounded-full bg-[#C2593F]" />
            </div>
            <p className="text-sm text-zinc-600 max-w-md leading-relaxed">
              Independent Indian hardware, everyday carry, and studio apparel.
              Designed in Indiranagar, Bengaluru and shipped directly from our
              own warehouse with zero middlemen markups.
            </p>
            <p className="text-xs text-zinc-500 pt-1">
              Support: hello@banyanandvolt.in · Mon–Sat, 10 AM – 7 PM IST
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-4">
              Departments
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-700">
              {['Audio & Tech', 'Everyday Carry', 'Home Workspace', 'Apparel'].map(
                (cat) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        onSelectCategory(cat);
                        onNavigate('shop');
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="hover:text-[#C2593F] transition-colors cursor-pointer"
                    >
                      {cat}
                    </button>
                  </li>
                )
              )}
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-4">
              Store &amp; Account
            </h3>
            <ul className="space-y-2.5 text-sm text-zinc-700">
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('orders');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#C2593F] transition-colors cursor-pointer"
                >
                  Track My Orders
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('checkout');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#C2593F] transition-colors cursor-pointer"
                >
                  Checkout
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('admin');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="hover:text-[#C2593F] transition-colors cursor-pointer"
                >
                  Store Manager
                </button>
              </li>
              <li className="text-xs text-zinc-500 pt-2">
                Promo Codes: <span className="font-mono text-zinc-700">WELCOME10</span>,{' '}
                <span className="font-mono text-zinc-700">BANYAN15</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-zinc-200/80 mt-10 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-zinc-500">
          <p>© {new Date().getFullYear()} Banyan &amp; Volt Retail Pvt. Ltd. All prices in INR.</p>
          <p>GST invoices issued on every order · UPI, Cards &amp; COD supported</p>
        </div>
      </div>
    </footer>
  );
}
