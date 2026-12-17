import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Filter, PackageSearch, Search, X } from "lucide-react";
import api from "../utils/api";
import { FEATURED_CATEGORIES, getErrorMessage } from "../utils/formatters";
import ProductCard from "../components/ProductCard";

const ProductsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const urlSearch = searchParams.get("search") || "";
  const urlCategory = searchParams.get("category") || "all";
  const urlSort = searchParams.get("sort") || "newest";
  const urlPage = Math.max(1, parseInt(searchParams.get("page") || "1", 10) || 1);

  const [searchInput, setSearchInput] = useState(urlSearch);
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, limit: 12, pages: 1 });
  const [discoveredCategories, setDiscoveredCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setSearchInput(urlSearch);
  }, [urlSearch]);

  useEffect(() => {
    let active = true;
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params = {
          page: urlPage,
          limit: 12,
          sort: urlSort,
        };
        if (urlSearch.trim()) params.search = urlSearch.trim();
        if (urlCategory && urlCategory !== "all") params.category = urlCategory;

        const { data } = await api.get("/products", { params });
        if (!active) return;

        const fetchedProducts = data.products || [];
        setProducts(fetchedProducts);
        setPagination(data.pagination || { total: 0, page: 1, limit: 12, pages: 1 });
        setError("");

        const catsFromFetch = fetchedProducts.map((p) => p.category).filter(Boolean);
        if (catsFromFetch.length > 0) {
          setDiscoveredCategories((prev) =>
            Array.from(new Set([...prev, ...catsFromFetch]))
          );
        }
      } catch (err) {
        if (active) {
          setError(getErrorMessage(err, "Failed to fetch products."));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();
    return () => {
      active = false;
    };
  }, [urlSearch, urlCategory, urlSort, urlPage]);

  const categoryOptions = useMemo(() => {
    const base = FEATURED_CATEGORIES.map((c) => c.name);
    const merged = new Set([...base, ...discoveredCategories]);
    if (urlCategory && urlCategory !== "all") {
      merged.add(urlCategory);
    }
    return ["all", ...Array.from(merged)];
  }, [discoveredCategories, urlCategory]);

  const updateParams = (updates) => {
    const next = new URLSearchParams(searchParams);
    Object.entries(updates).forEach(([key, value]) => {
      if (!value || value === "all" || (key === "page" && value === 1)) {
        next.delete(key);
      } else {
        next.set(key, String(value));
      }
    });
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParams({ search: searchInput.trim(), page: 1 });
  };

  const clearFilters = () => {
    setSearchInput("");
    setSearchParams({});
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Shop Catalog
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            {loading
              ? "Loading products..."
              : `Showing ${products.length} of ${pagination.total} products in ₹ (INR)`}
          </p>
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <form onSubmit={handleSearchSubmit} className="relative flex-1 sm:w-72">
            <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search products..."
              aria-label="Search catalog"
              className="w-full rounded-xl border border-stone-200 bg-white py-2 pr-16 pl-9 text-sm text-slate-900 focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/20 focus:outline-none"
            />
            <button
              type="submit"
              className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-800"
            >
              Find
            </button>
          </form>

          <select
            value={urlSort}
            onChange={(e) => updateParams({ sort: e.target.value, page: 1 })}
            aria-label="Sort products"
            className="rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 focus:border-emerald-600 focus:outline-none"
          >
            <option value="newest">Newest First</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Category Pills */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500 uppercase">
          <Filter className="h-3.5 w-3.5" />
          Category:
        </span>
        {categoryOptions.map((cat) => {
          const isSelected = urlCategory.toLowerCase() === cat.toLowerCase();
          return (
            <button
              key={cat}
              type="button"
              onClick={() => updateParams({ category: cat, page: 1 })}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                isSelected
                  ? "bg-emerald-700 text-white shadow-sm"
                  : "border border-stone-200 bg-white text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
              }`}
            >
              {cat === "all" ? "All Categories" : cat}
            </button>
          );
        })}

        {(urlSearch || (urlCategory && urlCategory !== "all")) && (
          <button
            type="button"
            onClick={clearFilters}
            className="ml-auto inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
          >
            <X className="h-3.5 w-3.5" />
            Clear Filters
          </button>
        )}
      </div>

      {/* Product Grid */}
      {loading ? (
        <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-stone-100"
            />
          ))}
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center text-sm text-rose-700">
          {error}
        </div>
      ) : products.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl border border-stone-200 bg-white px-6 py-14 text-center">
          <PackageSearch className="h-12 w-12 text-stone-400" />
          <h2 className="mt-3 text-lg font-bold text-slate-900">No products found</h2>
          <p className="mt-1 max-w-sm text-sm text-slate-500">
            Try a different search keyword or reset the selected category filter.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-5 rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-800"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div className="mt-10 flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => updateParams({ page: pagination.page - 1 })}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Previous
              </button>
              <span className="px-3 text-sm font-medium text-slate-600">
                Page {pagination.page} of {pagination.pages}
              </span>
              <button
                type="button"
                disabled={pagination.page >= pagination.pages}
                onClick={() => updateParams({ page: pagination.page + 1 })}
                className="rounded-xl border border-stone-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ProductsPage;
