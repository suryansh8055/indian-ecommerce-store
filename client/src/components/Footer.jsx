import { Link } from "react-router-dom";
import { Banknote, ShieldCheck, Truck } from "lucide-react";
import { BUSINESS_INFO } from "../utils/businessInfo";

const Footer = () => {
  return (
    <footer className="mt-auto border-t border-stone-200 bg-slate-950 text-stone-300">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
          <div className="space-y-3 lg:col-span-2">
            <Link
              to="/"
              className="inline-flex items-center rounded-xl bg-white px-3 py-1.5 shadow-sm transition hover:opacity-95"
            >
              <img
                src="/logo.jpg"
                alt="BharatBazaar"
                className="h-10 w-auto object-contain"
              />
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-stone-400">
              Curated everyday essentials, electronics, fashion, and homeware delivered across
              India with seamless Razorpay UPI/Card checkout and Cash on Delivery (COD).
            </p>
            <p className="text-xs text-stone-400">
              Operated by{" "}
              <span className="font-medium text-stone-200">Bharat Bazaar Pvt.Ltd.</span>
            </p>
            <div className="flex flex-wrap gap-3 pt-1 text-xs text-stone-300">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 ring-1 ring-slate-800">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Razorpay Secured
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 ring-1 ring-slate-800">
                <Banknote className="h-3.5 w-3.5 text-amber-400" />
                COD Available
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1 ring-1 ring-slate-800">
                <Truck className="h-3.5 w-3.5 text-sky-400" />
                Pan-India Shipping
              </span>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wider text-white uppercase">
              Shop
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-stone-400">
              <li>
                <Link to="/products" className="transition hover:text-white">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?category=Electronics" className="transition hover:text-white">
                  Electronics
                </Link>
              </li>
              <li>
                <Link to="/products?category=Fashion" className="transition hover:text-white">
                  Fashion
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=Home%20%26%20Kitchen"
                  className="transition hover:text-white"
                >
                  Home &amp; Kitchen
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wider text-white uppercase">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-stone-400">
              <li>
                <Link to="/cart" className="transition hover:text-white">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/my-orders" className="transition hover:text-white">
                  My Orders
                </Link>
              </li>
              <li>
                <Link to="/profile" className="transition hover:text-white">
                  Profile &amp; Addresses
                </Link>
              </li>
              <li>
                <Link to="/login" className="transition hover:text-white">
                  Sign In
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wider text-white uppercase">
              Policies &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-stone-400">
              <li>
                <Link to="/privacy-policy" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms-and-conditions" className="transition hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/refund-policy" className="transition hover:text-white">
                  Cancellation &amp; Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/contact-us" className="transition hover:text-white">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-slate-800 pt-6 text-xs text-stone-500 sm:flex-row">
          <p>
            &copy; {new Date().getFullYear()} {BUSINESS_INFO.legalName}. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/privacy-policy" className="hover:text-stone-300">
              Privacy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-stone-300">
              Terms
            </Link>
            <Link to="/refund-policy" className="hover:text-stone-300">
              Refunds
            </Link>
            <Link to="/contact-us" className="hover:text-stone-300">
              Contact
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
