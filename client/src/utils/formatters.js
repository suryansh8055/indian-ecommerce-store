export const formatINR = (amount) => {
  const num = Number(amount) || 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(num) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(num);
};

export const formatDateIN = (dateValue) => {
  if (!dateValue) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(dateValue));
};

export const getErrorMessage = (error, fallback = "Something went wrong. Please try again.") => {
  return error?.response?.data?.message || error?.message || fallback;
};

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
];

export const FEATURED_CATEGORIES = [
  {
    name: "Electronics",
    description: "Audio, wearables & smart accessories",
    accent: "from-emerald-50 to-teal-100 text-emerald-800 border-emerald-200",
  },
  {
    name: "Fashion",
    description: "Ethnic wear, kurtas & everyday apparel",
    accent: "from-amber-50 to-orange-100 text-amber-900 border-amber-200",
  },
  {
    name: "Home & Kitchen",
    description: "Cookware, decor & daily essentials",
    accent: "from-sky-50 to-cyan-100 text-sky-900 border-sky-200",
  },
  {
    name: "Beauty",
    description: "Ayurvedic skincare & grooming",
    accent: "from-rose-50 to-pink-100 text-rose-900 border-rose-200",
  },
  {
    name: "Footwear",
    description: "Sneakers, mojaris & daily comfort",
    accent: "from-indigo-50 to-violet-100 text-indigo-900 border-indigo-200",
  },
  {
    name: "Books",
    description: "Bestsellers, study & stationery",
    accent: "from-stone-100 to-zinc-200 text-slate-900 border-stone-300",
  },
];
