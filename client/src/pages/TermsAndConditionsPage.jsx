import PolicyLayout from "../components/PolicyLayout";
import { BUSINESS_INFO } from "../utils/businessInfo";

const TermsAndConditionsPage = () => {
  return (
    <PolicyLayout
      title="Terms & Conditions"
      subtitle={`Please read these Terms & Conditions carefully before accessing or placing an order with ${BUSINESS_INFO.brandName}, operated by ${BUSINESS_INFO.legalName}.`}
      currentPath="/terms-and-conditions"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">1. Acceptance of Terms</h2>
        <p>
          By browsing this website, creating an account, or placing an order, you agree to
          be bound by these Terms &amp; Conditions, our Privacy Policy, and our Cancellation
          &amp; Refund Policy.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">2. Account &amp; Eligibility</h2>
        <p>
          You must provide accurate name, contact, and shipping information when registering
          or checking out. You are responsible for maintaining the confidentiality of your
          account credentials and all activities under your account.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">3. Products &amp; Pricing in INR</h2>
        <p>
          All product prices are listed in Indian Rupees (₹ INR). While we strive to ensure
          product descriptions, images, stock counts, and prices are accurate, we reserve
          the right to correct typographical errors or cancel orders affected by incorrect
          pricing or stock unavailability, with a full refund issued for any prepaid order.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">4. Orders &amp; Payment Methods</h2>
        <ul className="list-disc space-y-1 pl-5 text-slate-600">
          <li>
            <strong>Online Payments:</strong> Processed via Razorpay (UPI, Credit/Debit
            Cards, Netbanking). Orders are confirmed only upon successful payment signature
            verification.
          </li>
          <li>
            <strong>Cash on Delivery (COD):</strong> Payable in cash or UPI at the time of
            delivery. We reserve the right to verify COD orders via phone/WhatsApp before
            dispatch.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">5. Shipping &amp; Delivery</h2>
        <p>
          Orders are generally dispatched within 1–2 business days and delivered across
          serviceable Indian PIN codes within 3–7 business days depending on destination
          and courier availability.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">6. Limitation of Liability</h2>
        <p>
          To the fullest extent permitted by applicable Indian law,{" "}
          {BUSINESS_INFO.legalName} shall not be liable for any indirect, incidental, or
          consequential damages arising from your use of the site or delay in delivery due
          to circumstances beyond reasonable control.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">
          7. Governing Law &amp; Jurisdiction
        </h2>
        <p>
          These Terms &amp; Conditions are governed by the laws of India. Any disputes
          shall be subject to the exclusive jurisdiction of the competent courts in{" "}
          {BUSINESS_INFO.jurisdictionCity}.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">8. Business Details</h2>
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-xs sm:text-sm">
          <p className="font-bold text-slate-900">{BUSINESS_INFO.legalName}</p>
          <p className="mt-1 text-slate-600">Address: {BUSINESS_INFO.address}</p>
          <p className="text-slate-600">Email: {BUSINESS_INFO.supportEmail}</p>
          <p className="text-slate-600">Phone: {BUSINESS_INFO.supportPhone}</p>
        </div>
      </section>
    </PolicyLayout>
  );
};

export default TermsAndConditionsPage;
