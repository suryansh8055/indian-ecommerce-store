import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  Banknote,
  CreditCard,
  Loader2,
  Lock,
  MapPin,
  ShoppingBag,
} from "lucide-react";
import api from "../utils/api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { formatINR, getErrorMessage, INDIAN_STATES } from "../utils/formatters";
import { loadRazorpayScript } from "../utils/loadRazorpay";

const EMPTY_ADDRESS = {
  name: "",
  phone: "",
  addressLine: "",
  city: "",
  state: "",
  pincode: "",
};

const CheckoutPage = () => {
  const { user } = useAuth();
  const { items, subtotal, totalItems, clearCart } = useCart();
  const navigate = useNavigate();

  const [address, setAddress] = useState(EMPTY_ADDRESS);
  const [paymentMethod, setPaymentMethod] = useState("ONLINE");
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    const saved = user.addresses || [];
    const defaultAddr = saved.find((a) => a.isDefault) || saved[0];

    if (defaultAddr) {
      setAddress({
        name: defaultAddr.name || user.name || "",
        phone: defaultAddr.phone || "",
        addressLine: defaultAddr.addressLine || "",
        city: defaultAddr.city || "",
        state: defaultAddr.state || "",
        pincode: defaultAddr.pincode || "",
      });
    } else if (user.name) {
      setAddress((prev) => ({ ...prev, name: prev.name || user.name }));
    }
  }, [user]);

  if (items.length === 0 && !verifying) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <ShoppingBag className="mx-auto h-12 w-12 text-stone-400" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Add items to your cart before proceeding to checkout.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-block rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
        >
          Explore Products
        </Link>
      </div>
    );
  }

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setAddress((prev) => ({ ...prev, [name]: value }));
  };

  const applySavedAddress = (savedAddr) => {
    setAddress({
      name: savedAddr.name || "",
      phone: savedAddr.phone || "",
      addressLine: savedAddr.addressLine || "",
      city: savedAddr.city || "",
      state: savedAddr.state || "",
      pincode: savedAddr.pincode || "",
    });
    setError("");
  };

  const validateAddress = () => {
    const name = address.name.trim();
    const addressLine = address.addressLine.trim();
    const city = address.city.trim();
    const state = address.state.trim();
    const pincode = address.pincode.trim();

    let phone = address.phone.replace(/[\s-]/g, "");
    if (phone.startsWith("+91") && phone.length === 13) {
      phone = phone.slice(3);
    }

    if (!name || !addressLine || !city || !state) {
      return { error: "Please fill in all required shipping address fields." };
    }
    if (!/^[0-9]{10}$/.test(phone)) {
      return { error: "Please enter a valid 10-digit Indian mobile number." };
    }
    if (!/^[1-9][0-9]{5}$/.test(pincode)) {
      return { error: "Please enter a valid 6-digit Indian PIN code." };
    }

    return {
      normalized: { name, phone, addressLine, city, state, pincode },
    };
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    const { error: validationError, normalized } = validateAddress();
    if (validationError) {
      setError(validationError);
      return;
    }

    const orderItems = items.map((item) => ({
      productId: item.productId,
      qty: item.qty,
    }));

    setSubmitting(true);

    try {
      if (paymentMethod === "COD") {
        const { data } = await api.post("/orders/cod", {
          items: orderItems,
          shippingAddress: normalized,
        });
        navigate("/order-confirmation", {
          replace: true,
          state: { order: data.order },
        });
        clearCart();
        return;
      }

      // Online Payment via Razorpay
      const scriptReady = await loadRazorpayScript();
      if (!scriptReady || !window.Razorpay) {
        throw new Error(
          "Could not load Razorpay Checkout. Please check your internet connection."
        );
      }

      const { data: rzpData } = await api.post("/orders/razorpay/create", {
        items: orderItems,
      });

      const razorpayKeyId =
        import.meta.env.VITE_RAZORPAY_KEY_ID || rzpData.keyId;

      if (!razorpayKeyId) {
        throw new Error(
          "Razorpay Key ID is missing. Please configure VITE_RAZORPAY_KEY_ID."
        );
      }

      const rzpOptions = {
        key: razorpayKeyId,
        amount: rzpData.amount,
        currency: rzpData.currency || "INR",
        name: "BharatBazaar",
        description: `Order payment for ${totalItems} item(s)`,
        order_id: rzpData.razorpayOrderId,
        prefill: {
          name: normalized.name,
          email: user?.email || "",
          contact: normalized.phone,
        },
        notes: {
          city: normalized.city,
          pincode: normalized.pincode,
        },
        theme: {
          color: "#047857",
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
        handler: async (response) => {
          try {
            setVerifying(true);
            const { data: verifyData } = await api.post("/orders/razorpay/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              items: orderItems,
              shippingAddress: normalized,
            });
            navigate("/order-confirmation", {
              replace: true,
              state: { order: verifyData.order },
            });
            clearCart();
          } catch (verifyErr) {
            setError(
              getErrorMessage(
                verifyErr,
                "Payment verification failed. Please contact support if amount was debited."
              )
            );
            setSubmitting(false);
            setVerifying(false);
          }
        },
      };

      const razorpayInstance = new window.Razorpay(rzpOptions);
      razorpayInstance.on("payment.failed", (resp) => {
        setError(
          resp?.error?.description ||
            "Online payment failed. Please retry or choose Cash on Delivery."
        );
        setSubmitting(false);
      });
      razorpayInstance.open();
    } catch (err) {
      setError(getErrorMessage(err, "Unable to process checkout. Please try again."));
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        Checkout
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Enter your Indian delivery address and select a payment method.
      </p>

      {error && (
        <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {verifying && (
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          <Loader2 className="h-5 w-5 animate-spin" />
          Verifying Razorpay payment signature and confirming your order...
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="mt-8 grid gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Saved Addresses Selector */}
          {user?.addresses?.length > 0 && (
            <div className="rounded-2xl border border-stone-200 bg-white p-5">
              <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <MapPin className="h-4 w-4 text-emerald-700" />
                Saved Addresses
              </h2>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {user.addresses.map((saved, idx) => (
                  <button
                    key={saved._id || idx}
                    type="button"
                    onClick={() => applySavedAddress(saved)}
                    className="rounded-xl border border-stone-200 p-3 text-left text-xs transition hover:border-emerald-600 hover:bg-emerald-50/40"
                  >
                    <p className="font-bold text-slate-900">{saved.name}</p>
                    <p className="mt-0.5 text-slate-600">{saved.addressLine}</p>
                    <p className="text-slate-600">
                      {saved.city}, {saved.state} - {saved.pincode}
                    </p>
                    <p className="mt-1 font-medium text-slate-700">Ph: {saved.phone}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Shipping Address Form */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Shipping Address</h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  value={address.name}
                  onChange={handleFieldChange}
                  placeholder="Aarav Sharma"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-700">
                  10-digit Mobile Number *
                </label>
                <input
                  type="tel"
                  name="phone"
                  required
                  maxLength={13}
                  value={address.phone}
                  onChange={handleFieldChange}
                  placeholder="9876543210"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700">
                  Address (House No., Street, Locality) *
                </label>
                <input
                  type="text"
                  name="addressLine"
                  required
                  value={address.addressLine}
                  onChange={handleFieldChange}
                  placeholder="Flat 402, Green Park Residency, MG Road"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  City *
                </label>
                <input
                  type="text"
                  name="city"
                  required
                  value={address.city}
                  onChange={handleFieldChange}
                  placeholder="Bengaluru"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  State *
                </label>
                <select
                  name="state"
                  required
                  value={address.state}
                  onChange={handleFieldChange}
                  className="mt-1.5 w-full rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                >
                  <option value="">Select State / UT</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-1">
                <label className="block text-xs font-semibold text-slate-700">
                  6-digit Pincode *
                </label>
                <input
                  type="text"
                  name="pincode"
                  required
                  maxLength={6}
                  value={address.pincode}
                  onChange={handleFieldChange}
                  placeholder="560001"
                  className="mt-1.5 w-full rounded-xl border border-stone-200 px-3.5 py-2.5 text-sm focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* Payment Method Selector */}
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <h2 className="text-lg font-bold text-slate-900">Payment Method</h2>

            <div className="mt-4 space-y-3">
              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                  paymentMethod === "ONLINE"
                    ? "border-emerald-700 bg-emerald-50/50 ring-2 ring-emerald-700/15"
                    : "border-stone-200 hover:border-stone-300"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="ONLINE"
                  checked={paymentMethod === "ONLINE"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 h-4 w-4 accent-emerald-700"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      Online Payment (UPI / Cards / Netbanking)
                    </span>
                    <CreditCard className="h-5 w-5 text-emerald-700" />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Instant &amp; encrypted payment powered by Razorpay. Supports Google
                    Pay, PhonePe, Paytm, Credit/Debit Cards, and Netbanking.
                  </p>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-2xl border p-4 transition ${
                  paymentMethod === "COD"
                    ? "border-emerald-700 bg-emerald-50/50 ring-2 ring-emerald-700/15"
                    : "border-stone-200 hover:border-stone-300"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={(e) => setPaymentMethod(e.target.value)}
                  className="mt-1 h-4 w-4 accent-emerald-700"
                />
                <div className="flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-slate-900">
                      Cash on Delivery (COD)
                    </span>
                    <Banknote className="h-5 w-5 text-amber-600" />
                  </div>
                  <p className="mt-1 text-xs text-slate-600">
                    Pay in cash or UPI at the time of delivery at your doorstep.
                  </p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* Order Summary Sidebar */}
        <div className="h-fit rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          <div className="mt-4 divide-y divide-stone-100">
            {items.map((item) => (
              <div key={item.productId} className="flex justify-between gap-3 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">Qty: {item.qty}</p>
                </div>
                <span className="shrink-0 font-semibold text-slate-900">
                  {formatINR(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>

          <div className="mt-4 space-y-2 border-t border-stone-200 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Items ({totalItems})</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Delivery</span>
              <span className="font-semibold text-emerald-700">FREE</span>
            </div>
            <div className="flex justify-between pt-2 text-base font-extrabold text-slate-900">
              <span>Total Payable</span>
              <span>{formatINR(subtotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || verifying}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {paymentMethod === "ONLINE" ? "Opening Razorpay..." : "Placing Order..."}
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                {paymentMethod === "ONLINE"
                  ? `Pay ${formatINR(subtotal)} Online`
                  : `Place COD Order (${formatINR(subtotal)})`}
              </>
            )}
          </button>

          <p className="mt-3 text-center text-[11px] text-slate-500">
            Order totals are strictly verified against live catalog prices on our server.
          </p>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
