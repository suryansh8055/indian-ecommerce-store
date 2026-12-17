import { Link, useLocation } from "react-router-dom";
import { ArrowRight, CheckCircle2, MapPin, Package } from "lucide-react";
import { formatDateIN, formatINR } from "../utils/formatters";

const OrderConfirmationPage = () => {
  const location = useLocation();
  const order = location.state?.order;

  if (!order) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
        <h1 className="mt-4 text-2xl font-extrabold text-slate-900">
          Order Confirmation
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          View your latest order details and live delivery status in My Orders.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/my-orders"
            className="rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Go to My Orders
          </Link>
          <Link
            to="/products"
            className="rounded-full border border-stone-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Thank you! Your order is placed.
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Order ID: <span className="font-mono font-semibold text-slate-900">{order._id}</span>
          </p>
          {order.createdAt && (
            <p className="mt-1 text-xs text-slate-500">
              Placed on {formatDateIN(order.createdAt)}
            </p>
          )}
        </div>

        {/* Status Summary */}
        <div className="mt-8 grid gap-4 rounded-2xl bg-stone-50 p-4 text-sm sm:grid-cols-3">
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Payment Method</p>
            <p className="mt-1 font-bold text-slate-900">
              {order.paymentMethod === "ONLINE" ? "Online (Razorpay)" : "Cash on Delivery"}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Payment Status</p>
            <p
              className={`mt-1 font-bold ${
                order.paymentStatus === "PAID" ? "text-emerald-700" : "text-amber-700"
              }`}
            >
              {order.paymentStatus}
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-500 uppercase">Order Status</p>
            <p className="mt-1 font-bold text-slate-900">{order.orderStatus}</p>
          </div>
        </div>

        {order.razorpayPaymentId && (
          <p className="mt-3 text-xs text-slate-500">
            Razorpay Payment Reference:{" "}
            <span className="font-mono font-semibold text-slate-700">
              {order.razorpayPaymentId}
            </span>
          </p>
        )}

        {/* Shipping Address */}
        <div className="mt-6 rounded-2xl border border-stone-200 p-4">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <MapPin className="h-4 w-4 text-emerald-700" />
            Delivery Address
          </h2>
          <p className="mt-2 text-sm font-semibold text-slate-800">
            {order.shippingAddress?.name}
          </p>
          <p className="text-sm text-slate-600">{order.shippingAddress?.addressLine}</p>
          <p className="text-sm text-slate-600">
            {order.shippingAddress?.city}, {order.shippingAddress?.state} -{" "}
            {order.shippingAddress?.pincode}
          </p>
          <p className="mt-1 text-xs font-medium text-slate-600">
            Phone: {order.shippingAddress?.phone}
          </p>
        </div>

        {/* Items */}
        <div className="mt-6">
          <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
            <Package className="h-4 w-4 text-emerald-700" />
            Items Ordered
          </h2>
          <div className="mt-3 divide-y divide-stone-100 rounded-2xl border border-stone-200">
            {order.items?.map((item, idx) => (
              <div
                key={`${item.productId}-${idx}`}
                className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">
                    {formatINR(item.price)} × {item.qty}
                  </p>
                </div>
                <span className="font-bold text-slate-900">
                  {formatINR(item.price * item.qty)}
                </span>
              </div>
            ))}
            <div className="flex items-center justify-between bg-stone-50 px-4 py-3.5 text-base font-extrabold text-slate-900">
              <span>Total Amount</span>
              <span>{formatINR(order.totalAmount)}</span>
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            to="/my-orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-6 py-3 text-sm font-bold text-white hover:bg-emerald-800"
          >
            Track in My Orders
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center justify-center rounded-xl border border-stone-200 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-stone-50"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderConfirmationPage;
