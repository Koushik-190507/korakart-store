import { useState } from 'react';
import { LogOut, Package, Sparkles, UserCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function AuthModal({ onNavigateOrders }) {
  const {
    user,
    isAuthOpen,
    setIsAuthOpen,
    loginDemoCustomer,
    loginWithEmail,
    signupCustomer,
    logout,
  } = useStore();

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
  });
  const [error, setError] = useState('');

  if (!isAuthOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (mode === 'login') {
      if (!form.email.trim() || !form.password) {
        setError('Please enter your email and password.');
        return;
      }
      const res = loginWithEmail(form.email, form.password);
      if (!res.ok) setError(res.error);
    } else {
      if (!form.name.trim() || !form.email.trim() || !form.password) {
        setError('Please fill in your name, email, and password.');
        return;
      }
      if (!/^\d{10}$/.test(form.phone.trim())) {
        setError('Please enter a valid 10-digit Indian mobile number.');
        return;
      }
      const res = signupCustomer(form);
      if (!res.ok) setError(res.error);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-black/45"
        onClick={() => setIsAuthOpen(false)}
      />

      <div className="relative w-full max-w-md bg-[#FAF9F6] border border-zinc-200 rounded-xl shadow-xl overflow-hidden">
        <div className="px-6 py-4 bg-white border-b border-zinc-200 flex items-center justify-between">
          <h2 className="font-display font-semibold text-base text-[#18181B]">
            {user ? 'Customer Account' : 'Sign in to Banyan & Volt'}
          </h2>
          <button
            type="button"
            onClick={() => setIsAuthOpen(false)}
            aria-label="Close account modal"
            className="p-1.5 rounded-md text-zinc-500 hover:text-[#18181B] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {user ? (
          <div className="p-6 space-y-5">
            <div className="bg-white border border-zinc-200 rounded-lg p-4 space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#16654E]">
                <UserCheck className="w-4 h-4" />
                <span>Signed in</span>
              </div>
              <p className="font-display font-semibold text-lg text-[#18181B]">
                {user.name}
              </p>
              <p className="text-xs text-zinc-500">{user.email}</p>
              {user.phone && (
                <p className="text-xs text-zinc-500">+91 {user.phone}</p>
              )}
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => {
                  setIsAuthOpen(false);
                  onNavigateOrders();
                }}
                className="flex-1 h-10 rounded-md bg-[#18181B] hover:bg-[#C2593F] text-white text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Package className="w-4 h-4" />
                <span>My Orders</span>
              </button>
              <button
                type="button"
                onClick={logout}
                className="px-4 h-10 rounded-md border border-zinc-300 bg-white hover:bg-zinc-100 text-sm font-medium text-zinc-700 inline-flex items-center gap-1.5 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {/* Quick 1-click Demo Customer Login */}
            <div className="bg-[#F4F1EA] border border-zinc-200 rounded-lg p-3.5 space-y-2.5">
              <p className="text-xs text-zinc-600">
                Testing checkout or order history? Sign in instantly with our
                pre-filled customer profile:
              </p>
              <button
                type="button"
                onClick={loginDemoCustomer}
                className="w-full h-10 rounded-md bg-[#16654E] hover:bg-[#12523F] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Demo Customer Login (Aarav Mehta)</span>
              </button>
            </div>

            <div className="flex border-b border-zinc-200 text-sm font-medium">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className={`flex-1 pb-2.5 border-b-2 transition-colors cursor-pointer ${
                  mode === 'login'
                    ? 'border-[#18181B] text-[#18181B]'
                    : 'border-transparent text-zinc-500'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setError('');
                }}
                className={`flex-1 pb-2.5 border-b-2 transition-colors cursor-pointer ${
                  mode === 'signup'
                    ? 'border-[#18181B] text-[#18181B]'
                    : 'border-transparent text-zinc-500'
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3.5">
              {mode === 'signup' && (
                <>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={form.name}
                      onChange={(e) =>
                        setForm({ ...form, name: e.target.value })
                      }
                      placeholder="Priya Nair"
                      className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Mobile Number (10 digits)
                    </label>
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) =>
                        setForm({ ...form, phone: e.target.value })
                      }
                      placeholder="9845012345"
                      className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.in"
                  className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder="••••••••"
                  className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                />
              </div>

              {error && <p className="text-xs text-[#C2593F]">{error}</p>}

              <button
                type="submit"
                className="w-full h-10 rounded-md bg-[#18181B] hover:bg-[#C2593F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                {mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
