import PolicyLayout from "../components/PolicyLayout";
import { BUSINESS_INFO } from "../utils/businessInfo";

const PrivacyPolicyPage = () => {
  return (
    <PolicyLayout
      title="Privacy Policy"
      subtitle={`This Privacy Policy describes how ${BUSINESS_INFO.legalName} ("${BUSINESS_INFO.brandName}", "we", "our") collects, uses, and protects your personal information when you visit or purchase from our store.`}
      currentPath="/privacy-policy"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">1. Information We Collect</h2>
        <p>
          When you register an account, browse our catalog, or place an order, we collect
          information necessary to fulfill your purchase, including:
        </p>
        <ul className="list-disc space-y-1 pl-5 text-slate-600">
          <li>Full name, email address, and 10-digit mobile number.</li>
          <li>Shipping and billing addresses, including city, state, and 6-digit PIN code.</li>
          <li>Order history, transaction reference IDs, and customer support communications.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">
          2. Payment Processing &amp; Security (Razorpay)
        </h2>
        <p>
          Online payments (UPI, Credit/Debit Cards, and Netbanking) are processed securely
          through <strong>Razorpay</strong>, a PCI-DSS compliant payment gateway. We do not
          store your card numbers, CVV, bank credentials, or UPI PINs on our servers. All
          payment signatures are cryptographically verified before confirming an order.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">3. How We Use Your Information</h2>
        <ul className="list-disc space-y-1 pl-5 text-slate-600">
          <li>To process, confirm, pack, and deliver your orders (COD and prepaid).</li>
          <li>To send order status updates, invoices, and delivery notifications.</li>
          <li>To verify payments, prevent fraud, and resolve disputes or refund requests.</li>
          <li>To improve our storefront experience and customer service.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">4. Sharing of Information</h2>
        <p>
          We never sell or rent your personal data to third parties. Your data is shared
          strictly on a need-to-know basis with trusted service providers such as courier
          partners (for delivery), Razorpay (for online payments), and regulatory authorities
          when required under Indian law.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">
          5. Browser Storage &amp; Session Tokens
        </h2>
        <p>
          We use browser <code>localStorage</code> strictly to maintain your shopping cart
          and authenticated session token (JWT). You may clear your browser storage at any
          time.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">
          6. Contact &amp; Grievance Redressal
        </h2>
        <p>
          If you have questions regarding this Privacy Policy or wish to update or delete
          your personal data, please contact us:
        </p>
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

export default PrivacyPolicyPage;
