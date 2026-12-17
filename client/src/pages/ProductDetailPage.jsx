import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Banknote,
  Check,
  Minus,
  Package,
  Plus,
  ShieldCheck,
  ShoppingCart,
} from "lucide-react";
import api from "../utils/api";
import { useCart } from "../context/CartContext";
import { formatINR, getErrorMessage } from "../utils/formatters";

const ProductDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState(null);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/products/${id}`);
        if (active) {
          setProduct(data.product);
          setSelectedImageIdx(0);
          setQty(1);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Unable to load product details."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProduct();
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="aspect-square animate-pulse rounded-3xl bg-stone-200" />
          <div className="space-y-4">
            <div className="h-6 w-32 animate-pulse rounded bg-stone-200" />
            <div className="h-10 w-3/4 animate-pulse rounded bg-stone-200" />
            <div className="h-8 w-40 animate-pulse rounded bg-stone-200" />
            <div className="h-32 animate-pulse rounded bg-stone-200" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-medium text-rose-700">
          {error || "Product not found."}
        </p>
        <Link
          to="/products"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Products
        </Link>
      </div>
    );
  }

  const images = Array.isArray(product.images) ? product.images : [];
  const activeImage = images[selectedImageIdx];
  const isOutOfStock = !product.isActive || product.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, qty);
    navigate("/checkout");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/products"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Products
      </Link>

      <div className="mt-6 grid gap-8 lg:grid-cols-2 lg:gap-12">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="aspect-square overflow-hidden rounded-3xl border border-stone-200 bg-white">
            {activeImage ? (
              <img
                src={activeImage}
                alt={product.title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-400">
                <Package className="h-16 w-16" />
                <span className="text-sm font-medium">No product image</span>
              </div>
            )}
          </div>

          {images.length > 1 && (
            <div className="grid grid-cols-5 gap-3">
              {images.map((url, idx) => (
                <button
                  key={`${url}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`aspect-square overflow-hidden rounded-xl border-2 bg-white transition ${
                    selectedImageIdx === idx
                      ? "border-emerald-700 ring-2 ring-emerald-700/20"
                      : "border-stone-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img
                    src={url}
                    alt={`${product.title} view ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="flex flex-col">
          <Link
            to={`/products?category=${encodeURIComponent(product.category)}`}
            className="w-fit rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold tracking-wide text-emerald-800 uppercase"
          >
            {product.category}
          </Link>

          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {product.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold text-slate-900">
              {formatINR(product.price)}
            </span>
            <span className="text-xs font-medium text-slate-500">
              Inclusive of all taxes
            </span>
          </div>

          {/* Stock Status */}
          <div className="mt-4">
            {isOutOfStock ? (
              <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700 ring-1 ring-rose-200">
                Out of Stock
              </span>
            ) : product.stock <= 5 ? (
              <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800 ring-1 ring-amber-200">
                Hurry! Only {product.stock} left in stock
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-emerald-200">
                In Stock ({product.stock} available)
              </span>
            )}
          </div>

          <p className="mt-6 whitespace-pre-line text-sm leading-relaxed text-slate-600 sm:text-base">
            {product.description}
          </p>

          {/* Quantity & Actions */}
          <div className="mt-8 space-y-4 border-t border-stone-200 pt-6">
            {!isOutOfStock && (
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-slate-700">Quantity</span>
                <div className="inline-flex items-center rounded-xl border border-stone-200 bg-white">
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={qty <= 1}
                    onClick={() => setQty((prev) => Math.max(1, prev - 1))}
                    className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-10 text-center text-sm font-bold text-slate-900">
                    {qty}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={qty >= product.stock}
                    onClick={() => setQty((prev) => Math.min(product.stock, prev + 1))}
                    className="p-2.5 text-slate-600 hover:text-slate-900 disabled:opacity-40"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                disabled={isOutOfStock}
                onClick={handleAddToCart}
                className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition ${
                  isOutOfStock
                    ? "cursor-not-allowed bg-stone-200 text-stone-400"
                    : addedFeedback
                    ? "bg-emerald-600 text-white"
                    : "bg-slate-900 text-white hover:bg-emerald-700"
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" />
                    Added to Cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="h-4 w-4" />
                    {isOutOfStock ? "Currently Unavailable" : "Add to Cart"}
                  </>
                )}
              </button>

              {!isOutOfStock && (
                <button
                  type="button"
                  onClick={handleBuyNow}
                  className="inline-flex flex-1 items-center justify-center rounded-xl bg-amber-400 px-6 py-3.5 text-sm font-bold text-slate-950 transition hover:bg-amber-300"
                >
                  Buy Now
                </button>
              )}
            </div>

            {addedFeedback && (
              <Link
                to="/cart"
                className="inline-block text-sm font-semibold text-emerald-700 underline underline-offset-4"
              >
                View Cart &amp; Checkout
              </Link>
            )}
          </div>

          {/* Payment Assurance */}
          <div className="mt-6 grid grid-cols-1 gap-3 rounded-2xl border border-stone-200 bg-white p-4 text-xs text-slate-600 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>Razorpay UPI, Cards &amp; Netbanking</span>
            </div>
            <div className="flex items-center gap-2">
              <Banknote className="h-4 w-4 shrink-0 text-amber-600" />
              <span>Cash on Delivery (COD) eligible</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
