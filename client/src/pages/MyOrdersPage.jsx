import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Package, ShoppingBag } from "lucide-react";
import api from "../utils/api";
import { formatDateIN, formatINR, getErrorMessage } from "../utils/formatters";

const ORDER_STATUS_STYLES = {
  PLACED: "bg-sky-50 text-sky-700 ring-sky-200",
  SHIPPED: "bg-amber-50 text-amber-800 ring-amber-200",
  DELIVERED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  CANCELLED: "bg-rose-50 text-rose-700 ring-rose-200",
};

const PAYMENT_STATUS_STYLES = {
  PAID: "bg-emerald-50 text-emerald-700",
  PENDING: "bg-amber-50 text-amber-800",
  FAILED: "bg-rose-50 text-rose-700",
};

const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/orders/my-orders");
        if (active) {
          setOrders(data.orders || []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Unable to fetch your orders."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrders();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        My Orders
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Track your shipments, payment status, and past purchases.
      </p>

      {loading ? (
        <div className="mt-6 space-y-4">
          {Array.from({ length: 3 }).map((_, idx) => (
            <div
              key={idx}
              className="h-44 animate-pulse rounded-2xl border border-stone-200 bg-stone-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-700">
          {error}
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-10 rounded-3xl border border-stone-200 bg-white px-6 py-14 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-stone-400" />
          <h2 className="mt-4 text-lg font-bold text-slate-900">No orders placed yet</h2>
          <p className="mt-1 text-sm text-slate-600">
            When you place an order via Razorpay or COD, it will appear here.
          </p>
          <Link
            to="/products"
            className="mt-6 inline-block rounded-full bg-emerald-700 px-6 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          {orders.map((order) => (
            <div
              key={order._id}
              className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm"
            >
              {/* Order Header */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-stone-50 px-5 py-3.5 text-xs sm:text-sm">
                <div className="space-y-0.5">
                  <p className="font-mono text-xs text-slate-500">
                    Order #{order._id}
                  </p>
                  <p className="text-xs text-slate-600">
                    {formatDateIN(order.createdAt)}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                      PAYMENT_STATUS_STYLES[order.paymentStatus] || "bg-stone-100 text-slate-700"
                    }`}
                  >
                    {order.paymentMethod} • {order.paymentStatus}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ring-1 ${
                      ORDER_STATUS_STYLES[order.orderStatus] || "bg-stone-100 text-slate-700"
                    }`}
                  >
                    {order.orderStatus}
                  </span>
                </div>
              </div>

              {/* Order Body */}
              <div className="grid gap-6 p-5 md:grid-cols-3">
                <div className="space-y-3 md:col-span-2">
                  {order.items?.map((item, idx) => {
                    const thumb = item.productId?.images?.[0];
                    const prodId = item.productId?._id || item.productId;
                    return (
                      <div key={`${prodId}-${idx}`} className="flex items-center gap-3">
                        <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={item.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-stone-400">
                              <Package className="h-5 w-5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-semibold text-slate-900">
                            {item.title}
                          </p>
                          <p className="text-xs text-slate-500">
                            {formatINR(item.price)} × {item.qty}
                          </p>
                        </div>
                        <span className="text-sm font-bold text-slate-900">
                          {formatINR(item.price * item.qty)}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-col justify-between rounded-xl bg-stone-50 p-4 text-xs text-slate-600">
                  <div>
                    <p className="flex items-center gap-1.5 font-bold text-slate-800">
                      <MapPin className="h-3.5 w-3.5 text-emerald-700" />
                      Shipping To
                    </p>
                    <p className="mt-1.5 font-semibold text-slate-900">
                      {order.shippingAddress?.name}
                    </p>
                    <p>{order.shippingAddress?.addressLine}</p>
                    <p>
                      {order.shippingAddress?.city}, {order.shippingAddress?.state} -{" "}
                      {order.shippingAddress?.pincode}
                    </p>
                    <p className="mt-1">Ph: {order.shippingAddress?.phone}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-stone-200 pt-3 text-sm font-extrabold text-slate-900">
                    <span>Total</span>
                    <span>{formatINR(order.totalAmount)}</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyOrdersPage;
