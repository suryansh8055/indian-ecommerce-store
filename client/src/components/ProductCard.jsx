import { useState } from "react";
import { Link } from "react-router-dom";
import { Check, Package, ShoppingCart } from "lucide-react";
import { useCart } from "../context/CartContext";
import { formatINR } from "../utils/formatters";

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();
  const [added, setAdded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const imageUrl = product.images?.[0];
  const isOutOfStock = product.stock <= 0;

  const handleAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (isOutOfStock) return;
    addToCart(product, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/product/${product._id}`} className="relative block aspect-4/3 overflow-hidden bg-stone-100">
        {imageUrl && !imgError ? (
          <img
            src={imageUrl}
            alt={product.title}
            onError={() => setImgError(true)}
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-stone-400">
            <Package className="h-10 w-10" />
            <span className="text-xs font-medium">No Image</span>
          </div>
        )}

        {isOutOfStock ? (
          <span className="absolute top-3 left-3 rounded-full bg-rose-600 px-2.5 py-1 text-[11px] font-semibold text-white">
            Out of Stock
          </span>
        ) : product.stock <= 5 ? (
          <span className="absolute top-3 left-3 rounded-full bg-amber-500 px-2.5 py-1 text-[11px] font-semibold text-white">
            Only {product.stock} left
          </span>
        ) : null}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <span className="text-xs font-semibold tracking-wide text-emerald-700 uppercase">
          {product.category}
        </span>

        <Link
          to={`/product/${product._id}`}
          className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 transition group-hover:text-emerald-700 sm:text-base"
        >
          {product.title}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="text-lg font-bold text-slate-900">
            {formatINR(product.price)}
          </span>

          <button
            type="button"
            disabled={isOutOfStock}
            onClick={handleAdd}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition ${
              isOutOfStock
                ? "cursor-not-allowed bg-stone-100 text-stone-400"
                : added
                ? "bg-emerald-600 text-white"
                : "bg-slate-900 text-white hover:bg-emerald-700"
            }`}
          >
            {added ? (
              <>
                <Check className="h-3.5 w-3.5" />
                Added
              </>
            ) : (
              <>
                <ShoppingCart className="h-3.5 w-3.5" />
                Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
