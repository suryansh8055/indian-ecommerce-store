import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Minus, Package, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/formatters";

const CartPage = () => {
  const { items, subtotal, totalItems, updateQty, removeFromCart } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-stone-100 text-stone-400">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Your cart is empty</h1>
        <p className="mt-2 text-sm text-slate-600">
          Add products you love and check out seamlessly with UPI, Cards, or Cash on Delivery.
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-emerald-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
        >
          Browse Products
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
        Shopping Cart ({totalItems} {totalItems === 1 ? "item" : "items"})
      </h1>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.productId}
              className="flex flex-col gap-4 rounded-2xl border border-stone-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/product/${item.productId}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-stone-100"
              >
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-stone-400">
                    <Package className="h-7 w-7" />
                  </div>
                )}
              </Link>

              <div className="flex flex-1 flex-col gap-1">
                <Link
                  to={`/product/${item.productId}`}
                  className="text-base font-bold text-slate-900 hover:text-emerald-700"
                >
                  {item.title}
                </Link>
                {item.category && (
                  <span className="text-xs font-medium text-slate-500">
                    {item.category}
                  </span>
                )}
                <span className="mt-1 text-sm font-semibold text-slate-700">
                  {formatINR(item.price)} each
                </span>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50">
                  <button
                    type="button"
                    aria-label={`Decrease quantity of ${item.title}`}
                    disabled={item.qty <= 1}
                    onClick={() => updateQty(item.productId, item.qty - 1)}
                    className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-8 text-center text-sm font-bold text-slate-900">
                    {item.qty}
                  </span>
                  <button
                    type="button"
                    aria-label={`Increase quantity of ${item.title}`}
                    disabled={item.stock ? item.qty >= item.stock : false}
                    onClick={() => updateQty(item.productId, item.qty + 1)}
                    className="p-2 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                <div className="min-w-24 text-right">
                  <p className="text-base font-bold text-slate-900">
                    {formatINR(item.price * item.qty)}
                  </p>
                </div>

                <button
                  type="button"
                  aria-label={`Remove ${item.title}`}
                  onClick={() => removeFromCart(item.productId)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary Card */}
        <div className="h-fit rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          <div className="mt-5 space-y-3 border-b border-stone-200 pb-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal ({totalItems} items)</span>
              <span className="font-semibold text-slate-900">{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Shipping</span>
              <span className="font-semibold text-emerald-700">FREE</span>
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between text-base font-extrabold text-slate-900">
            <span>Total</span>
            <span>{formatINR(subtotal)}</span>
          </div>

          <button
            type="button"
            onClick={() => navigate("/checkout")}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-emerald-800"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </button>

          <Link
            to="/products"
            className="mt-3 block text-center text-xs font-semibold text-slate-600 hover:text-emerald-700"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
