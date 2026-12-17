import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
import { BUSINESS_INFO } from "../utils/businessInfo";

const POLICY_LINKS = [
  { to: "/privacy-policy", label: "Privacy Policy" },
  { to: "/terms-and-conditions", label: "Terms & Conditions" },
  { to: "/refund-policy", label: "Cancellation & Refund Policy" },
  { to: "/contact-us", label: "Contact Us" },
];

const PolicyLayout = ({ title, subtitle, currentPath, children }) => {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 transition hover:text-emerald-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Home
      </Link>

      <article className="mt-6 rounded-3xl border border-stone-200 bg-white p-6 shadow-sm sm:p-10">
        <header className="border-b border-stone-200 pb-6">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <FileText className="h-3.5 w-3.5" />
            Store Policy &amp; Compliance
          </span>
          <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            {title}
          </h1>
          {subtitle && (
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{subtitle}</p>
          )}
          <p className="mt-3 text-xs font-medium text-slate-500">
            Last updated: {BUSINESS_INFO.lastUpdated} &bull; Operated by{" "}
            <span className="font-semibold text-slate-700">
              {BUSINESS_INFO.legalName}
            </span>
          </p>
        </header>

        <div className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700 sm:text-[15px]">
          {children}
        </div>

        <footer className="mt-10 border-t border-stone-200 pt-6">
          <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
            Related Policies &amp; Support
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {POLICY_LINKS.filter((link) => link.to !== currentPath).map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className="rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </footer>
      </article>
    </div>
  );
};

export default PolicyLayout;
