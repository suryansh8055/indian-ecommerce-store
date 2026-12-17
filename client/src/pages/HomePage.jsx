import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Banknote, ShieldCheck, Sparkles, Truck } from "lucide-react";
import api from "../utils/api";
import { FEATURED_CATEGORIES, getErrorMessage } from "../utils/formatters";
import ProductCard from "../components/ProductCard";

const HomePage = () => {
  const [latestProducts, setLatestProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const fetchLatest = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/products", {
          params: { limit: 8, sort: "newest" },
        });
        if (active) {
          setLatestProducts(data.products || []);
          setError("");
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Unable to load latest products."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchLatest();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-14 pb-16">
      {/* Hero Banner - Indian Tricolor Theme */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FF9933] via-white to-[#138808] text-slate-900">
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-2xl space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/80 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-orange-700 shadow-sm ring-1 ring-orange-200">
              <Sparkles className="h-3.5 w-3.5" />
              Made for India • Instant UPI &amp; COD Available
            </span>

            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-5xl">
              Everyday Quality, Delivered Across{" "}
              <span className="text-blue-900">Bharat</span>.
            </h1>

            <p className="text-base leading-relaxed font-medium text-slate-800 sm:text-lg">
              Discover curated electronics, handcrafted fashion, and home essentials in ₹
              INR. Pay seamlessly via Razorpay UPI, Cards &amp; Netbanking or choose Cash on
              Delivery at your doorstep.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-blue-900 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-800"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/products?category=Electronics"
                className="inline-flex items-center gap-2 rounded-full border border-slate-900/20 bg-white/80 px-6 py-3 text-sm font-semibold text-slate-900 shadow-sm backdrop-blur-sm transition hover:bg-white"
              >
                Explore Electronics
              </Link>
            </div>
          </div>

          {/* Trust Highlights */}
          <div className="mt-12 grid gap-4 sm:grid-cols-3">
            <div className="flex items-center gap-3 rounded-2xl bg-white/85 p-4 shadow-sm backdrop-blur-sm ring-1 ring-slate-900/10">
              <ShieldCheck className="h-6 w-6 shrink-0 text-emerald-700" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Razorpay Verified</p>
                <p className="text-xs text-slate-600">UPI, RuPay, Visa &amp; Netbanking</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/85 p-4 shadow-sm backdrop-blur-sm ring-1 ring-slate-900/10">
              <Banknote className="h-6 w-6 shrink-0 text-orange-600" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Cash on Delivery</p>
                <p className="text-xs text-slate-600">Pay comfortably when it arrives</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-2xl bg-white/85 p-4 shadow-sm backdrop-blur-sm ring-1 ring-slate-900/10">
              <Truck className="h-6 w-6 shrink-0 text-blue-800" />
              <div>
                <p className="text-sm font-semibold text-slate-900">Pan-India Delivery</p>
                <p className="text-xs text-slate-600">Delivering to 19,000+ PIN codes</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Featured Categories
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Browse top collections handpicked for your home and lifestyle.
            </p>
          </div>
          <Link
            to="/products"
            className="hidden items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800 sm:inline-flex"
          >
            View All <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {FEATURED_CATEGORIES.map((cat) => (
            <Link
              key={cat.name}
              to={`/products?category=${encodeURIComponent(cat.name)}`}
              className={`group flex flex-col justify-between rounded-2xl border bg-gradient-to-br p-4 transition hover:-translate-y-0.5 hover:shadow-md ${cat.accent}`}
            >
              <div>
                <h3 className="text-sm font-bold sm:text-base">{cat.name}</h3>
                <p className="mt-1 text-xs opacity-80">{cat.description}</p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold">
                Explore
                <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Products Grid */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Latest Arrivals
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Freshly added products ready for express dispatch.
            </p>
          </div>
          <Link
            to="/products"
            className="inline-flex items-center gap-1 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
          >
            See More <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-stone-100"
              />
            ))}
          </div>
        ) : error ? (
          <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
            {error}
          </div>
        ) : latestProducts.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-stone-200 bg-white p-10 text-center">
            <p className="text-base font-semibold text-slate-800">
              No products listed yet.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Add products from the Admin dashboard or seed your MongoDB catalog to see them here.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {latestProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default HomePage;