import { Link } from "react-router-dom";
import {
  Building2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { BUSINESS_INFO } from "../utils/businessInfo";

const ContactUsPage = () => {
  const whatsappText = encodeURIComponent(
    `Hello ${BUSINESS_INFO.brandName} Support, I need help with an order.`
  );
  const whatsappUrl = `https://wa.me/${BUSINESS_INFO.whatsappNumber}?text=${whatsappText}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <ShieldCheck className="h-3.5 w-3.5" />
            Customer Support
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            Contact Us
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 sm:text-base">
            Have a question about an order, Razorpay payment, COD delivery, or refund? Reach
            out to our support team directly via phone, email, or WhatsApp.
          </p>
        </div>

        {/* Contact Details Grid */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Building2 className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Business Name</h2>
                <p className="mt-1 text-sm font-semibold text-slate-800">
                  {BUSINESS_INFO.legalName}
                </p>
                <p className="text-xs text-slate-500">Storefront: {BUSINESS_INFO.brandName}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Registered Address</h2>
                <p className="mt-1 text-sm text-slate-700">{BUSINESS_INFO.address}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Phone className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Phone Support</h2>
                <a
                  href={`tel:${BUSINESS_INFO.supportPhoneHref}`}
                  className="mt-1 inline-block text-sm font-semibold text-emerald-700 hover:underline"
                >
                  {BUSINESS_INFO.supportPhone}
                </a>
                <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {BUSINESS_INFO.supportHours}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-stone-200 bg-stone-50 p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">Email Support</h2>
                <a
                  href={`mailto:${BUSINESS_INFO.supportEmail}`}
                  className="mt-1 inline-block text-sm font-semibold text-emerald-700 hover:underline"
                >
                  {BUSINESS_INFO.supportEmail}
                </a>
                <p className="mt-1 text-xs text-slate-500">
                  We usually respond within 24 business hours.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* WhatsApp CTA */}
        <div className="mt-8 flex flex-col items-start justify-between gap-4 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Need quick assistance on WhatsApp?
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Chat directly with our support team for order tracking, cancellations, or
              product inquiries.
            </p>
          </div>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-slate-950 shadow-xs transition hover:brightness-95"
          >
            <MessageCircle className="h-5 w-5" />
            Chat on WhatsApp
          </a>
        </div>

        {/* Helpful Links */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-6 text-xs text-slate-500">
          <p>
            Looking for an existing order? Visit{" "}
            <Link to="/my-orders" className="font-semibold text-emerald-700 hover:underline">
              My Orders
            </Link>
            .
          </p>
          <div className="flex flex-wrap gap-4 font-semibold text-slate-600">
            <Link to="/privacy-policy" className="hover:text-emerald-700">
              Privacy Policy
            </Link>
            <Link to="/terms-and-conditions" className="hover:text-emerald-700">
              Terms &amp; Conditions
            </Link>
            <Link to="/refund-policy" className="hover:text-emerald-700">
              Cancellation &amp; Refund Policy
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactUsPage;
