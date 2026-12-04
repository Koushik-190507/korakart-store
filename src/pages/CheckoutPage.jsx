import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Loader2,
  Lock,
  QrCode,
  ShieldCheck,
  Smartphone,
  Truck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { INDIAN_STATES } from '../data/seedOrders';
import {
  EXPRESS_SHIPPING_FEE,
  FREE_SHIPPING_THRESHOLD,
  STANDARD_SHIPPING_FEE,
  calculateOrderTotals,
  formatINR,
} from '../utils/formatters';
import ImageWithFallback from '../components/ImageWithFallback';

function UpiQrGraphic() {
  // Deterministic crisp SVG matrix representing a UPI QR code
  const cells = [
    1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,
    1,0,0,0,0,0,1,0,0,1,1,0,1,0,0,0,0,0,1,
    1,0,1,1,1,0,1,0,1,1,0,1,1,0,1,1,1,0,1,
    1,0,1,1,1,0,1,0,1,0,1,0,1,0,1,1,1,0,1,
    1,0,1,1,1,0,1,0,0,1,0,1,1,0,1,1,1,0,1,
    1,0,0,0,0,0,1,0,1,0,1,0,1,0,0,0,0,0,1,
    1,1,1,1,1,1,1,0,1,0,1,0,1,1,1,1,1,1,1,
    0,0,0,0,0,0,0,0,1,1,0,1,0,0,0,0,0,0,0,
    1,0,1,1,0,1,1,1,0,1,1,0,1,0,1,1,0,1,1,
    0,1,0,0,1,0,0,1,1,0,0,1,0,1,0,0,1,0,0,
    1,1,0,1,1,0,1,0,1,1,0,1,1,0,1,1,0,1,1,
    0,0,0,0,0,0,0,0,1,0,1,0,1,0,0,1,0,1,0,
    1,1,1,1,1,1,1,0,0,1,1,0,1,1,0,0,1,0,1,
    1,0,0,0,0,0,1,0,1,0,0,1,0,0,1,1,0,1,0,
    1,0,1,1,1,0,1,0,1,1,0,1,1,0,1,0,1,1,1,
    1,0,1,1,1,0,1,0,0,1,1,0,0,1,0,1,0,0,1,
    1,0,1,1,1,0,1,0,1,0,1,1,1,0,1,1,1,0,0,
    1,0,0,0,0,0,1,0,0,1,0,0,1,0,0,0,1,1,1,
    1,1,1,1,1,1,1,0,1,1,0,1,0,1,1,0,1,0,1,
  ];
  return (
    <svg
      viewBox="0 0 19 19"
      className="w-32 h-32 p-2 bg-white border border-zinc-200 rounded-lg"
      aria-label="UPI QR Code"
    >
      {cells.map((filled, idx) =>
        filled ? (
          <rect
            key={idx}
            x={idx % 19}
            y={Math.floor(idx / 19)}
            width={1}
            height={1}
            fill="#18181B"
          />
        ) : null
      )}
    </svg>
  );
}

export default function CheckoutPage({ onBackToShop, onViewOrders }) {
  const { cart, promoCode, user, placeOrder, setIsAuthOpen } = useStore();

  const [step, setStep] = useState(1);
  const [address, setAddress] = useState({
    fullName: user?.defaultAddress?.fullName || user?.name || '',
    phone: user?.defaultAddress?.phone || user?.phone || '',
    email: user?.defaultAddress?.email || user?.email || '',
    addressLine: user?.defaultAddress?.addressLine || '',
    city: user?.defaultAddress?.city || '',
    state: user?.defaultAddress?.state || 'Karnataka',
    pincode: user?.defaultAddress?.pincode || '',
  });
  const [addressErrors, setAddressErrors] = useState({});

  const [deliveryMethod, setDeliveryMethod] = useState('standard');
  const [paymentMode, setPaymentMode] = useState('upi');
  const [upiApp, setUpiApp] = useState('GPay');
  const [upiId, setUpiId] = useState('');
  const [upiQrConfirmed, setUpiQrConfirmed] = useState(false);

  const [card, setCard] = useState({
    number: '',
    name: '',
    expiry: '',
    cvv: '',
  });
  const [paymentError, setPaymentError] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  useEffect(() => {
    if (user && !address.fullName) {
      setAddress({
        fullName: user.defaultAddress?.fullName || user.name || '',
        phone: user.defaultAddress?.phone || user.phone || '',
        email: user.defaultAddress?.email || user.email || '',
        addressLine: user.defaultAddress?.addressLine || '',
        city: user.defaultAddress?.city || '',
        state: user.defaultAddress?.state || 'Karnataka',
        pincode: user.defaultAddress?.pincode || '',
      });
    }
  }, [user]);

  const totals = calculateOrderTotals(cart, promoCode, deliveryMethod);

  const fillDemoAddress = () => {
    setAddress({
      fullName: 'Aarav Mehta',
      phone: '9820411290',
      email: 'aarav.mehta@example.in',
      addressLine: '402, Palm Crest Apartments, 12th Road, Bandra West',
      city: 'Mumbai',
      state: 'Maharashtra',
      pincode: '400050',
    });
    setAddressErrors({});
  };

  const validateAddress = () => {
    const errors = {};
    if (!address.fullName.trim()) errors.fullName = 'Full name is required';
    if (!/^\d{10}$/.test(address.phone.trim()))
      errors.phone = 'Enter a valid 10-digit mobile number';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address.email.trim()))
      errors.email = 'Enter a valid email address';
    if (address.addressLine.trim().length < 8)
      errors.addressLine = 'Enter street, building, or flat details';
    if (!address.city.trim()) errors.city = 'City is required';
    if (!/^\d{6}$/.test(address.pincode.trim()))
      errors.pincode = 'Enter a valid 6-digit PIN code';

    setAddressErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleNextFromAddress = (e) => {
    e.preventDefault();
    if (validateAddress()) {
      setStep(2);
    }
  };

  const formatCardNumber = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (val) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    }
    return digits;
  };

  const handlePayNow = (e) => {
    e.preventDefault();
    setPaymentError('');

    let paymentLabel = 'Cash on Delivery';

    if (paymentMode === 'upi') {
      const validHandle = /^[a-zA-Z0-9._-]{2,}@[a-zA-Z]{2,}$/.test(
        upiId.trim()
      );
      if (!validHandle && !upiQrConfirmed) {
        setPaymentError(
          'Enter a valid UPI ID (e.g. name@okaxis) or confirm QR approval.'
        );
        return;
      }
      paymentLabel = validHandle
        ? `UPI (${upiApp} · ${upiId.trim()})`
        : `UPI QR (${upiApp})`;
    } else if (paymentMode === 'card') {
      const digits = card.number.replace(/\s/g, '');
      if (digits.length !== 16) {
        setPaymentError('Enter a valid 16-digit card number.');
        return;
      }
      if (!card.name.trim()) {
        setPaymentError('Enter the cardholder name.');
        return;
      }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(card.expiry)) {
        setPaymentError('Enter expiry in MM/YY format.');
        return;
      }
      if (!/^\d{3,4}$/.test(card.cvv)) {
        setPaymentError('Enter a valid 3 or 4 digit CVV.');
        return;
      }
      paymentLabel = `Card ending ${digits.slice(-4)}`;
    }

    setIsProcessing(true);
    window.setTimeout(() => {
      const order = placeOrder({
        shippingAddress: address,
        deliveryMethod,
        paymentMethod: paymentLabel,
      });
      setIsProcessing(false);
      setConfirmedOrder(order);
    }, 1100);
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-zinc-200 rounded-xl p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-4 border-b border-zinc-200 pb-6">
            <div className="w-11 h-11 rounded-full bg-[#16654E]/15 text-[#16654E] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#16654E]">
                Order Confirmed
              </p>
              <h1 className="font-display text-2xl font-bold text-[#18181B]">
                Thank you, {confirmedOrder.shippingAddress.fullName}
              </h1>
              <p className="text-sm text-zinc-600">
                Receipt <strong className="font-mono text-[#18181B]">#{confirmedOrder.id}</strong>{' '}
                has been recorded. Your parcel will dispatch from Bengaluru within 24 hours.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm border-b border-zinc-200 pb-6">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Delivery Address
              </p>
              <p className="font-medium text-[#18181B]">
                {confirmedOrder.shippingAddress.fullName}
              </p>
              <p className="text-zinc-600">
                {confirmedOrder.shippingAddress.addressLine}
              </p>
              <p className="text-zinc-600">
                {confirmedOrder.shippingAddress.city},{' '}
                {confirmedOrder.shippingAddress.state} —{' '}
                {confirmedOrder.shippingAddress.pincode}
              </p>
              <p className="text-zinc-500 text-xs pt-1">
                +91 {confirmedOrder.shippingAddress.phone}
              </p>
            </div>

            <div className="space-y-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Payment Method
                </p>
                <p className="font-medium text-[#18181B] mt-0.5">
                  {confirmedOrder.paymentMethod}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Shipping Speed
                </p>
                <p className="font-medium text-[#18181B] mt-0.5">
                  {confirmedOrder.deliveryMethod === 'express'
                    ? 'Express Air (1–2 Business Days)'
                    : 'Standard Pan-India (3–5 Business Days)'}
                </p>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Items Ordered
            </p>
            <div className="divide-y divide-zinc-100 border border-zinc-200 rounded-lg">
              {confirmedOrder.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${idx}`}
                  className="p-3.5 flex items-center justify-between gap-4 text-sm"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded bg-[#F4F1EA] overflow-hidden shrink-0">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="font-medium text-[#18181B] truncate">
                        {item.title}
                      </p>
                      <p className="text-xs text-zinc-500">
                        {item.color} · {item.size} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-[#18181B] shrink-0">
                    {formatINR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#FAF9F6] border border-zinc-200 rounded-lg p-4 space-y-1.5 text-sm">
            <div className="flex justify-between text-zinc-600">
              <span>Subtotal</span>
              <span>{formatINR(confirmedOrder.totals.subtotal)}</span>
            </div>
            {confirmedOrder.totals.discount > 0 && (
              <div className="flex justify-between text-[#16654E]">
                <span>Promo ({confirmedOrder.totals.promoCode})</span>
                <span>-{formatINR(confirmedOrder.totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-zinc-600">
              <span>GST (18%)</span>
              <span>{formatINR(confirmedOrder.totals.gst)}</span>
            </div>
            <div className="flex justify-between text-zinc-600">
              <span>Shipping</span>
              <span>
                {confirmedOrder.totals.shipping === 0
                  ? 'Free'
                  : formatINR(confirmedOrder.totals.shipping)}
              </span>
            </div>
            <div className="flex justify-between pt-2 border-t border-zinc-200 font-display font-bold text-base text-[#18181B]">
              <span>Total Paid</span>
              <span>{formatINR(confirmedOrder.totals.total)}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={onViewOrders}
              className="px-5 py-2.5 rounded-md bg-[#18181B] hover:bg-[#C2593F] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              View My Orders
            </button>
            <button
              type="button"
              onClick={onBackToShop}
              className="px-5 py-2.5 rounded-md border border-zinc-300 bg-white hover:bg-zinc-50 text-sm font-medium text-[#18181B] cursor-pointer"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-2xl font-bold text-[#18181B]">
          Your bag is empty
        </h1>
        <p className="text-sm text-zinc-600">
          Add items to your bag before heading to checkout.
        </p>
        <button
          type="button"
          onClick={onBackToShop}
          className="px-5 py-2.5 rounded-md bg-[#18181B] text-white text-sm font-medium cursor-pointer"
        >
          Browse Catalogue
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-[#18181B] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return to Catalogue</span>
        </button>

        {!user && (
          <button
            type="button"
            onClick={() => setIsAuthOpen(true)}
            className="text-xs font-medium text-[#C2593F] hover:underline cursor-pointer"
          >
            Sign in or use Demo Customer for faster checkout
          </button>
        )}
      </div>

      {/* Stepper */}
      <div className="flex items-center gap-2 sm:gap-4 mb-8 text-xs sm:text-sm font-medium">
        {[
          { num: 1, label: 'Shipping Address' },
          { num: 2, label: 'Delivery Method' },
          { num: 3, label: 'Payment' },
        ].map((s, idx) => (
          <div key={s.num} className="flex items-center gap-2 sm:gap-4">
            <button
              type="button"
              disabled={s.num > step}
              onClick={() => s.num < step && setStep(s.num)}
              className={`flex items-center gap-2 ${
                step === s.num
                  ? 'text-[#18181B] font-semibold'
                  : s.num < step
                  ? 'text-[#16654E] cursor-pointer'
                  : 'text-zinc-400'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full text-xs flex items-center justify-center border ${
                  step === s.num
                    ? 'bg-[#18181B] border-[#18181B] text-white'
                    : s.num < step
                    ? 'bg-[#16654E] border-[#16654E] text-white'
                    : 'bg-white border-zinc-300 text-zinc-500'
                }`}
              >
                {s.num}
              </span>
              <span>{s.label}</span>
            </button>
            {idx < 2 && <div className="w-6 sm:w-12 h-px bg-zinc-300" />}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-6">
          {/* STEP 1: Shipping Address */}
          {step === 1 && (
            <form
              onSubmit={handleNextFromAddress}
              className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5"
            >
              <div className="flex items-center justify-between gap-4 border-b border-zinc-100 pb-4">
                <h2 className="font-display font-semibold text-lg text-[#18181B]">
                  1. Shipping Address
                </h2>
                <button
                  type="button"
                  onClick={fillDemoAddress}
                  className="text-xs font-medium text-[#16654E] hover:underline cursor-pointer"
                >
                  Auto-fill Sample Address
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={address.fullName}
                    onChange={(e) =>
                      setAddress({ ...address, fullName: e.target.value })
                    }
                    placeholder="Aarav Mehta"
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                  />
                  {addressErrors.fullName && (
                    <p className="text-[11px] text-[#C2593F] mt-1">
                      {addressErrors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Mobile Number (10 digits) *
                  </label>
                  <input
                    type="tel"
                    value={address.phone}
                    onChange={(e) =>
                      setAddress({ ...address, phone: e.target.value })
                    }
                    placeholder="9820411290"
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                  />
                  {addressErrors.phone && (
                    <p className="text-[11px] text-[#C2593F] mt-1">
                      {addressErrors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Email for Invoice *
                  </label>
                  <input
                    type="email"
                    value={address.email}
                    onChange={(e) =>
                      setAddress({ ...address, email: e.target.value })
                    }
                    placeholder="aarav.mehta@example.in"
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                  />
                  {addressErrors.email && (
                    <p className="text-[11px] text-[#C2593F] mt-1">
                      {addressErrors.email}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    Flat, Building, Street / Locality *
                  </label>
                  <input
                    type="text"
                    value={address.addressLine}
                    onChange={(e) =>
                      setAddress({ ...address, addressLine: e.target.value })
                    }
                    placeholder="402, Palm Crest Apartments, 12th Road, Bandra West"
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                  />
                  {addressErrors.addressLine && (
                    <p className="text-[11px] text-[#C2593F] mt-1">
                      {addressErrors.addressLine}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    City *
                  </label>
                  <input
                    type="text"
                    value={address.city}
                    onChange={(e) =>
                      setAddress({ ...address, city: e.target.value })
                    }
                    placeholder="Mumbai"
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                  />
                  {addressErrors.city && (
                    <p className="text-[11px] text-[#C2593F] mt-1">
                      {addressErrors.city}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    State *
                  </label>
                  <select
                    value={address.state}
                    onChange={(e) =>
                      setAddress({ ...address, state: e.target.value })
                    }
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                  >
                    {INDIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-zinc-700 mb-1">
                    PIN Code (6 digits) *
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={address.pincode}
                    onChange={(e) =>
                      setAddress({ ...address, pincode: e.target.value })
                    }
                    placeholder="400050"
                    className="w-full h-10 px-3 text-sm bg-[#FAF9F6] border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                  />
                  {addressErrors.pincode && (
                    <p className="text-[11px] text-[#C2593F] mt-1">
                      {addressErrors.pincode}
                    </p>
                  )}
                </div>
              </div>

              <button
                type="submit"
                className="w-full sm:w-auto px-6 h-11 rounded-md bg-[#18181B] hover:bg-[#C2593F] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                Continue to Delivery Method
              </button>
            </form>
          )}

          {/* STEP 2: Delivery Method */}
          {step === 2 && (
            <div className="bg-white border border-zinc-200 rounded-xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <h2 className="font-display font-semibold text-lg text-[#18181B]">
                  2. Choose Delivery Speed
                </h2>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="text-xs font-medium text-zinc-500 hover:text-[#18181B] cursor-pointer"
                >
                  Edit Address
                </button>
              </div>

              <div className="space-y-3">
                <label
                  className={`flex items-start justify-between gap-4 p-4 rounded-lg border cursor-pointer transition-colors ${
                    deliveryMethod === 'standard'
                      ? 'border-[#18181B] bg-[#FAF9F6]'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === 'standard'}
                      onChange={() => setDeliveryMethod('standard')}
                      className="mt-1 accent-[#18181B]"
                    />
                    <div>
                      <p className="font-display font-semibold text-sm text-[#18181B]">
                        Standard Surface &amp; Air
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Delivered in 3–5 business days via BlueDart / Delhivery.
                      </p>
                    </div>
                  </div>
                  <span className="font-display font-semibold text-sm text-[#16654E]">
                    {totals.subtotal >= FREE_SHIPPING_THRESHOLD
                      ? 'Free'
                      : formatINR(STANDARD_SHIPPING_FEE)}
                  </span>
                </label>

                <label
                  className={`flex items-start justify-between gap-4 p-4 rounded-lg border cursor-pointer transition-colors ${
                    deliveryMethod === 'express'
                      ? 'border-[#18181B] bg-[#FAF9F6]'
                      : 'border-zinc-200 hover:border-zinc-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <input
                      type="radio"
                      name="delivery"
                      checked={deliveryMethod === 'express'}
                      onChange={() => setDeliveryMethod('express')}
                      className="mt-1 accent-[#18181B]"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <p className="font-display font-semibold text-sm text-[#18181B]">
                          Priority Air Express
                        </p>
                        <Truck className="w-3.5 h-3.5 text-[#C2593F]" />
                      </div>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        Guaranteed 1–2 business days across metro cities.
                      </p>
                    </div>
                  </div>
                  <span className="font-display font-semibold text-sm text-[#18181B]">
                    {formatINR(EXPRESS_SHIPPING_FEE)}
                  </span>
                </label>
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 h-11 rounded-md border border-zinc-300 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  className="px-6 h-11 rounded-md bg-[#18181B] hover:bg-[#C2593F] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: Payment Simulation */}
          {step === 3 && (
            <form
              onSubmit={handlePayNow}
              className="bg-white border border-zinc-200 rounded-xl p-6 space-y-6"
            >
              <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-[#16654E]" />
                  <h2 className="font-display font-semibold text-lg text-[#18181B]">
                    3. Payment Method
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-medium text-zinc-500 hover:text-[#18181B] cursor-pointer"
                >
                  Change Delivery
                </button>
              </div>

              {/* Payment mode selector tabs */}
              <div className="grid grid-cols-3 gap-2.5">
                {[
                  { id: 'upi', label: 'UPI / QR', icon: Smartphone },
                  { id: 'card', label: 'Card', icon: CreditCard },
                  { id: 'cod', label: 'Cash on Delivery', icon: Banknote },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPaymentMode(opt.id);
                        setPaymentError('');
                      }}
                      className={`p-3 rounded-lg border text-xs sm:text-sm font-medium flex flex-col sm:flex-row items-center justify-center gap-2 transition-colors cursor-pointer ${
                        active
                          ? 'border-[#18181B] bg-[#18181B] text-[#FAF9F6]'
                          : 'border-zinc-200 bg-[#FAF9F6] text-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {paymentMode === 'upi' && (
                <div className="bg-[#FAF9F6] border border-zinc-200 rounded-lg p-5 space-y-5">
                  <div className="flex flex-col sm:flex-row items-center gap-6">
                    <div className="flex flex-col items-center gap-2 shrink-0">
                      <UpiQrGraphic />
                      <span className="inline-flex items-center gap-1 text-[11px] text-zinc-500">
                        <QrCode className="w-3.5 h-3.5" />
                        Scan with any UPI app
                      </span>
                    </div>

                    <div className="flex-1 w-full space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        Select App or Enter UPI ID
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {['GPay', 'PhonePe', 'Paytm', 'BHIM'].map((app) => (
                          <button
                            key={app}
                            type="button"
                            onClick={() => setUpiApp(app)}
                            className={`px-3 py-1 rounded text-xs font-medium border cursor-pointer ${
                              upiApp === app
                                ? 'border-[#18181B] bg-[#18181B] text-white'
                                : 'border-zinc-300 bg-white text-zinc-700'
                            }`}
                          >
                            {app}
                          </button>
                        ))}
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-zinc-700 mb-1">
                          UPI ID (Virtual Payment Address)
                        </label>
                        <input
                          type="text"
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="aarav.mehta@okaxis"
                          className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                        />
                      </div>

                      <label className="inline-flex items-center gap-2 text-xs text-zinc-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={upiQrConfirmed}
                          onChange={(e) => setUpiQrConfirmed(e.target.checked)}
                          className="rounded border-zinc-300 accent-[#16654E]"
                        />
                        <span>
                          I scanned the QR code and approved {formatINR(totals.total)}
                        </span>
                      </label>
                    </div>
                  </div>
                </div>
              )}

              {paymentMode === 'card' && (
                <div className="bg-[#FAF9F6] border border-zinc-200 rounded-lg p-5 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={card.number}
                      onChange={(e) =>
                        setCard({
                          ...card,
                          number: formatCardNumber(e.target.value),
                        })
                      }
                      placeholder="4532 8910 2345 4821"
                      className="w-full h-10 px-3 text-sm font-mono bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-zinc-700 mb-1">
                      Name on Card
                    </label>
                    <input
                      type="text"
                      value={card.name}
                      onChange={(e) =>
                        setCard({ ...card, name: e.target.value })
                      }
                      placeholder="AARAV MEHTA"
                      className="w-full h-10 px-3 text-sm bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={card.expiry}
                        onChange={(e) =>
                          setCard({
                            ...card,
                            expiry: formatExpiry(e.target.value),
                          })
                        }
                        placeholder="08/29"
                        className="w-full h-10 px-3 text-sm font-mono bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-zinc-700 mb-1">
                        CVV
                      </label>
                      <input
                        type="password"
                        maxLength={4}
                        inputMode="numeric"
                        value={card.cvv}
                        onChange={(e) =>
                          setCard({
                            ...card,
                            cvv: e.target.value.replace(/\D/g, ''),
                          })
                        }
                        placeholder="•••"
                        className="w-full h-10 px-3 text-sm font-mono bg-white border border-zinc-200 rounded-md focus:outline-none focus:border-[#18181B]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {paymentMode === 'cod' && (
                <div className="bg-[#FAF9F6] border border-zinc-200 rounded-lg p-5 space-y-2 text-sm text-zinc-600">
                  <p className="font-medium text-[#18181B]">
                    Pay at your doorstep via Cash or UPI Scan
                  </p>
                  <p className="text-xs leading-relaxed">
                    Available for PIN code{' '}
                    <strong className="text-[#18181B]">{address.pincode}</strong>.
                    Please keep {formatINR(totals.total)} ready when the courier
                    arrives.
                  </p>
                </div>
              )}

              {paymentError && (
                <p className="text-xs font-medium text-[#C2593F]">
                  {paymentError}
                </p>
              )}

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => setStep(2)}
                  className="px-4 h-11 rounded-md border border-zinc-300 text-sm font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer disabled:opacity-50"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="flex-1 h-11 rounded-md bg-[#16654E] hover:bg-[#12523F] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-75"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Confirming Payment...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {paymentMode === 'cod'
                          ? `Place COD Order · ${formatINR(totals.total)}`
                          : `Pay Now · ${formatINR(totals.total)}`}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Sticky Order Summary */}
        <aside className="lg:col-span-5 bg-white border border-zinc-200 rounded-xl p-6 space-y-4 lg:sticky lg:top-24">
          <h2 className="font-display font-semibold text-base text-[#18181B] border-b border-zinc-100 pb-3">
            Order Summary ({cart.reduce((s, i) => s + i.quantity, 0)} items)
          </h2>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {cart.map((item) => (
              <div
                key={item.key}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-12 h-12 rounded bg-[#F4F1EA] border border-zinc-100 overflow-hidden shrink-0">
                    <ImageWithFallback
                      src={item.image}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-[#18181B] truncate">
                      {item.title}
                    </p>
                    <p className="text-xs text-zinc-500">
                      {item.color} · Qty {item.quantity}
                    </p>
                  </div>
                </div>
                <span className="font-medium text-[#18181B] shrink-0">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="border-t border-zinc-200 pt-4 space-y-2 text-sm text-zinc-600">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="text-[#18181B]">{formatINR(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-[#16654E]">
                <span>Promo ({totals.appliedPromo?.code})</span>
                <span>-{formatINR(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>GST (18%)</span>
              <span>{formatINR(totals.gst)}</span>
            </div>
            <div className="flex justify-between">
              <span>
                Shipping ({deliveryMethod === 'express' ? 'Express' : 'Standard'})
              </span>
              <span>
                {totals.shipping === 0 ? 'Free' : formatINR(totals.shipping)}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-zinc-200 font-display font-bold text-base text-[#18181B]">
              <span>Total Payable</span>
              <span>{formatINR(totals.total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
