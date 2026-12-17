import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ClipboardList,
  ImagePlus,
  Loader2,
  Package,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  X,
} from "lucide-react";
import api from "../utils/api";
import {
  FEATURED_CATEGORIES,
  formatDateIN,
  formatINR,
  getErrorMessage,
} from "../utils/formatters";

const EMPTY_PRODUCT_FORM = {
  title: "",
  description: "",
  price: "",
  stock: "",
  category: FEATURED_CATEGORIES[0].name,
  isActive: true,
};

const ORDER_STATUSES = ["PLACED", "SHIPPED", "DELIVERED", "CANCELLED"];

const ORDER_STATUS_BADGE = {
  PLACED: "bg-sky-50 text-sky-700 ring-sky-200",
  SHIPPED: "bg-amber-50 text-amber-800 ring-amber-200",
  DELIVERED: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  CANCELLED: "bg-rose-50 text-rose-700 ring-rose-200",
};

const PAYMENT_STATUS_BADGE = {
  PAID: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  PENDING: "bg-amber-50 text-amber-800 ring-amber-200",
  FAILED: "bg-rose-50 text-rose-700 ring-rose-200",
};

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState(null);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Modal state for Add / Edit Product
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);
  const [retainedImages, setRetainedImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const [prodRes, ordRes] = await Promise.all([
        api.get("/products", { params: { limit: 100 } }),
        api.get("/orders/admin", { params: { limit: 100 } }),
      ]);
      setProducts(prodRes.data.products || []);
      setOrders(ordRes.data.orders || []);
      setError("");
    } catch (err) {
      setError(getErrorMessage(err, "Failed to load admin data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredOrders = useMemo(() => {
    if (orderStatusFilter === "ALL") return orders;
    return orders.filter((o) => o.orderStatus === orderStatusFilter);
  }, [orders, orderStatusFilter]);

  const openAddModal = () => {
    setEditingProduct(null);
    setForm(EMPTY_PRODUCT_FORM);
    setRetainedImages([]);
    setSelectedFiles([]);
    setError("");
    setIsModalOpen(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);
    setForm({
      title: product.title || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      stock: String(product.stock ?? ""),
      category: product.category || FEATURED_CATEGORIES[0].name,
      isActive: product.isActive !== false,
    });
    setRetainedImages(Array.isArray(product.images) ? [...product.images] : []);
    setSelectedFiles([]);
    setError("");
    setIsModalOpen(true);
  };

  const closeModal = () => {
    if (submitting) return;
    setIsModalOpen(false);
    setEditingProduct(null);
    setForm(EMPTY_PRODUCT_FORM);
    setRetainedImages([]);
    setSelectedFiles([]);
  };

  const handleRemoveRetainedImage = (urlToRemove) => {
    setRetainedImages((prev) => prev.filter((url) => url !== urlToRemove));
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("description", form.description.trim());
      formData.append("price", form.price);
      formData.append("stock", form.stock);
      formData.append("category", form.category.trim());
      formData.append("isActive", String(form.isActive));

      if (editingProduct) {
        formData.append("existingImages", JSON.stringify(retainedImages));
      }

      Array.from(selectedFiles).forEach((file) => {
        formData.append("images", file);
      });

      if (editingProduct) {
        await api.put(`/products/${editingProduct._id}`, formData);
        setSuccessMsg("Product updated successfully.");
      } else {
        await api.post("/products", formData);
        setSuccessMsg("Product added successfully.");
      }

      setIsModalOpen(false);
      setEditingProduct(null);
      setForm(EMPTY_PRODUCT_FORM);
      setRetainedImages([]);
      setSelectedFiles([]);
      await fetchData();
    } catch (err) {
      setError(getErrorMessage(err, "Failed to save product."));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Delete "${product.title}"? This will also remove its images from Cloudinary.`
    );
    if (!confirmed) return;

    setError("");
    setSuccessMsg("");
    try {
      await api.delete(`/products/${product._id}`);
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setSuccessMsg(`Deleted "${product.title}".`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to delete product."));
    }
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    setError("");
    setSuccessMsg("");
    setUpdatingOrderId(orderId);
    try {
      const { data } = await api.put(`/orders/${orderId}/status`, {
        orderStatus: nextStatus,
      });
      setOrders((prev) =>
        prev.map((o) =>
          o._id === orderId ? { ...o, orderStatus: data.order.orderStatus } : o
        )
      );
      setSuccessMsg(`Order #${orderId.slice(-6)} updated to ${nextStatus}.`);
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update order status."));
    } finally {
      setUpdatingOrderId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin Dashboard
          </span>
          <h1 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
            Store Management
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex rounded-xl border border-stone-200 bg-white p-1">
            <button
              type="button"
              onClick={() => setActiveTab("products")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTab === "products"
                  ? "bg-emerald-700 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Package className="h-4 w-4" />
              Products ({products.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("orders")}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition ${
                activeTab === "orders"
                  ? "bg-emerald-700 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <ClipboardList className="h-4 w-4" />
              Orders ({orders.length})
            </button>
          </div>

          {activeTab === "products" && (
            <button
              type="button"
              onClick={openAddModal}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-800"
            >
              <Plus className="h-4 w-4" />
              Add New Product
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          {successMsg}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-8 w-8 animate-spin text-emerald-700" />
        </div>
      ) : activeTab === "products" ? (
        /* Products Management Table */
        <div className="mt-6 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
          {products.length === 0 ? (
            <div className="p-12 text-center">
              <Package className="mx-auto h-10 w-10 text-stone-400" />
              <p className="mt-3 text-base font-bold text-slate-900">
                No products in catalog
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Click &ldquo;Add New Product&rdquo; to upload your first product.
              </p>
              <button
                type="button"
                onClick={openAddModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800"
              >
                <Plus className="h-4 w-4" />
                Add New Product
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
                <thead className="bg-stone-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  <tr>
                    <th className="px-5 py-3.5">Product</th>
                    <th className="px-5 py-3.5">Category</th>
                    <th className="px-5 py-3.5">Price (₹)</th>
                    <th className="px-5 py-3.5">Stock</th>
                    <th className="px-5 py-3.5">Status</th>
                    <th className="px-5 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {products.map((product) => (
                    <tr key={product._id} className="hover:bg-stone-50/70">
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-stone-100">
                            {product.images?.[0] ? (
                              <img
                                src={product.images[0]}
                                alt={product.title}
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-stone-400">
                                <Package className="h-5 w-5" />
                              </div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-xs truncate font-bold text-slate-900">
                              {product.title}
                            </p>
                            <p className="max-w-xs truncate text-xs text-slate-500">
                              {product.description}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                        {product.category}
                      </td>
                      <td className="px-5 py-4 font-bold whitespace-nowrap text-slate-900">
                        {formatINR(product.price)}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            product.stock <= 0
                              ? "bg-rose-50 text-rose-700"
                              : product.stock <= 5
                              ? "bg-amber-50 text-amber-800"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {product.stock} in stock
                        </span>
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                            product.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-stone-100 text-slate-600"
                          }`}
                        >
                          {product.isActive ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditModal(product)}
                            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-stone-100"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(product)}
                            className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Orders Management Table */
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {["ALL", ...ORDER_STATUSES].map((status) => (
              <button
                key={status}
                type="button"
                onClick={() => setOrderStatusFilter(status)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  orderStatusFilter === status
                    ? "bg-emerald-700 text-white"
                    : "border border-stone-200 bg-white text-slate-600 hover:border-emerald-600"
                }`}
              >
                {status === "ALL" ? `All (${orders.length})` : status}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
            {filteredOrders.length === 0 ? (
              <div className="p-12 text-center text-sm text-slate-500">
                No orders match the selected filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-stone-200 text-left text-sm">
                  <thead className="bg-stone-50 text-xs font-bold tracking-wider text-slate-500 uppercase">
                    <tr>
                      <th className="px-4 py-3.5">Order ID</th>
                      <th className="px-4 py-3.5">Customer &amp; Phone</th>
                      <th className="px-4 py-3.5">Shipping Address</th>
                      <th className="px-4 py-3.5">Items</th>
                      <th className="px-4 py-3.5">Total (₹)</th>
                      <th className="px-4 py-3.5">Payment</th>
                      <th className="px-4 py-3.5">Order Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 align-top">
                    {filteredOrders.map((order) => (
                      <tr key={order._id} className="hover:bg-stone-50/60">
                        <td className="px-4 py-4 whitespace-nowrap">
                          <p className="font-mono text-xs font-semibold text-slate-900">
                            {order._id}
                          </p>
                          <p className="mt-1 text-[11px] text-slate-500">
                            {formatDateIN(order.createdAt)}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          <p className="font-semibold text-slate-900">
                            {order.shippingAddress?.name || order.userId?.name || "Customer"}
                          </p>
                          <p className="mt-0.5 text-xs font-medium text-slate-700">
                            Ph: {order.shippingAddress?.phone || "N/A"}
                          </p>
                          {order.userId?.email && (
                            <p className="text-[11px] text-slate-500">
                              {order.userId.email}
                            </p>
                          )}
                        </td>

                        <td className="max-w-xs px-4 py-4 text-xs text-slate-600">
                          <p>{order.shippingAddress?.addressLine}</p>
                          <p className="mt-0.5 font-medium text-slate-700">
                            {order.shippingAddress?.city}, {order.shippingAddress?.state} -{" "}
                            {order.shippingAddress?.pincode}
                          </p>
                        </td>

                        <td className="min-w-48 px-4 py-4 text-xs text-slate-700">
                          <ul className="space-y-1">
                            {order.items?.map((item, idx) => (
                              <li key={`${item.productId?._id || item.productId}-${idx}`}>
                                <span className="font-semibold text-slate-900">
                                  {item.title}
                                </span>{" "}
                                <span className="text-slate-500">
                                  × {item.qty} ({formatINR(item.price)})
                                </span>
                              </li>
                            ))}
                          </ul>
                        </td>

                        <td className="px-4 py-4 font-bold whitespace-nowrap text-slate-900">
                          {formatINR(order.totalAmount)}
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1.5">
                            <span className="inline-flex w-fit rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-800">
                              {order.paymentMethod}
                            </span>
                            <span
                              className={`inline-flex w-fit rounded-full px-2.5 py-0.5 text-[11px] font-bold ring-1 ${
                                PAYMENT_STATUS_BADGE[order.paymentStatus] ||
                                "bg-stone-100 text-slate-700 ring-stone-200"
                              }`}
                            >
                              {order.paymentStatus}
                            </span>
                          </div>
                        </td>

                        <td className="px-4 py-4 whitespace-nowrap">
                          <div className="flex flex-col gap-1.5">
                            <select
                              aria-label={`Update status for order ${order._id}`}
                              value={order.orderStatus}
                              disabled={
                                updatingOrderId === order._id ||
                                order.orderStatus === "CANCELLED" ||
                                order.orderStatus === "DELIVERED"
                              }
                              onChange={(e) =>
                                handleOrderStatusChange(order._id, e.target.value)
                              }
                              className={`rounded-xl border border-stone-200 px-3 py-1.5 text-xs font-bold ring-1 focus:outline-none disabled:cursor-not-allowed disabled:opacity-70 ${
                                ORDER_STATUS_BADGE[order.orderStatus] ||
                                "bg-white text-slate-800 ring-stone-200"
                              }`}
                            >
                              {ORDER_STATUSES.map((status) => (
                                <option key={status} value={status}>
                                  {status}
                                </option>
                              ))}
                            </select>
                            {updatingOrderId === order._id && (
                              <span className="text-[11px] text-slate-500">
                                Updating...
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="product-modal-title"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-stone-200 bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <h2 id="product-modal-title" className="text-lg font-extrabold text-slate-900">
                {editingProduct ? "Edit Product" : "Add New Product"}
              </h2>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="rounded-full p-1.5 text-slate-400 hover:bg-stone-100 hover:text-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                  placeholder="Handloom Cotton Kurta"
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Category *
                </label>
                <input
                  type="text"
                  required
                  list="admin-categories"
                  value={form.category}
                  onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
                <datalist id="admin-categories">
                  {FEATURED_CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name} />
                  ))}
                </datalist>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Price (₹ INR) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={form.price}
                    onChange={(e) => setForm((p) => ({ ...p, price: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Stock Quantity *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={form.stock}
                    onChange={(e) => setForm((p) => ({ ...p, stock: e.target.value }))}
                    className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  placeholder="Describe material, specifications, dimensions, and care..."
                  className="mt-1 w-full rounded-xl border border-stone-200 px-3.5 py-2 text-sm focus:border-emerald-600 focus:outline-none"
                />
              </div>

              {/* Existing images when editing */}
              {editingProduct && retainedImages.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Existing Images
                  </label>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {retainedImages.map((url) => (
                      <div
                        key={url}
                        className="relative h-16 w-16 overflow-hidden rounded-xl border border-stone-200"
                      >
                        <img
                          src={url}
                          alt="Product"
                          className="h-full w-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveRetainedImage(url)}
                          title="Remove image"
                          className="absolute top-1 right-1 rounded-full bg-slate-900/80 p-0.5 text-white hover:bg-rose-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Upload Images to Cloudinary (JPEG, PNG, WebP — max 5)
                </label>
                <label className="mt-1.5 flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-stone-300 bg-stone-50 px-4 py-4 text-center transition hover:border-emerald-600 hover:bg-emerald-50/30">
                  <ImagePlus className="h-6 w-6 text-emerald-700" />
                  <span className="mt-1 text-xs font-semibold text-slate-700">
                    {selectedFiles.length > 0
                      ? `${selectedFiles.length} file(s) selected`
                      : "Click to select product images"}
                  </span>
                  <input
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(e) => setSelectedFiles(e.target.files || [])}
                    className="hidden"
                  />
                </label>
              </div>

              <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, isActive: e.target.checked }))
                  }
                  className="h-4 w-4 accent-emerald-700"
                />
                Active in storefront
              </label>

              <div className="flex justify-end gap-3 border-t border-stone-200 pt-4">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={submitting}
                  className="rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-stone-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingProduct ? "Save Changes" : "Create Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
