import PolicyLayout from "../components/PolicyLayout";
import { BUSINESS_INFO } from "../utils/businessInfo";

const RefundPolicyPage = () => {
  return (
    <PolicyLayout
      title="Cancellation & Refund Policy"
      subtitle={`Transparent guidelines on order cancellations, returns, and Razorpay / COD refunds at ${BUSINESS_INFO.brandName}.`}
      currentPath="/refund-policy"
    >
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">1. Order Cancellation</h2>
        <p>
          You may request cancellation of an order before it is marked{" "}
          <strong>SHIPPED</strong>. Once dispatched, an order cannot be cancelled directly
          and will follow our return policy after delivery.
        </p>
        <p>
          To cancel an order, contact our support team immediately at{" "}
          <span className="font-semibold text-slate-900">{BUSINESS_INFO.supportEmail}</span>{" "}
          or <span className="font-semibold text-slate-900">{BUSINESS_INFO.supportPhone}</span>{" "}
          with your Order ID.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">2. Returns &amp; Replacements</h2>
        <p>
          We accept return or replacement requests within <strong>7 days of delivery</strong>{" "}
          only if the item received is damaged, defective, expired, or significantly
          different from the product description.
        </p>
        <ul className="list-disc space-y-1 pl-5 text-slate-600">
          <li>Items must be unused, unwashed, and in original packaging with all tags intact.</li>
          <li>Please share an unboxing photo/video showing the damage or wrong item delivered.</li>
          <li>Personal care, innerwear, and perishable goods are non-returnable unless damaged on arrival.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">3. Refund Processing Timeline</h2>
        <ul className="list-disc space-y-1.5 pl-5 text-slate-600">
          <li>
            <strong>Online Payments (Razorpay — UPI / Cards / Netbanking):</strong> Approved
            refunds are initiated within 48 hours and credited automatically to your
            original payment method within <strong>5–7 business days</strong>, subject to
            bank/UPI settlement timelines.
          </li>
          <li>
            <strong>Cash on Delivery (COD) Orders:</strong> Approved refunds for returned
            COD orders are transferred via UPI or NEFT/IMPS bank transfer within{" "}
            <strong>5–7 business days</strong> after verifying your bank/UPI details and
            receiving the returned product.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">
          4. Failed Transactions (Amount Debited)
        </h2>
        <p>
          If your payment was debited via UPI, card, or netbanking but the order was not
          confirmed due to a network interruption, Razorpay automatically reconciles and
          refunds the amount back to your source account within 5–7 business days. Reach out
          with your payment reference if you need assistance.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-slate-900">5. Refund Support Contact</h2>
        <div className="rounded-2xl border border-stone-200 bg-stone-50 p-4 text-xs sm:text-sm">
          <p className="font-bold text-slate-900">{BUSINESS_INFO.legalName}</p>
          <p className="mt-1 text-slate-600">Address: {BUSINESS_INFO.address}</p>
          <p className="text-slate-600">Email: {BUSINESS_INFO.supportEmail}</p>
          <p className="text-slate-600">Phone: {BUSINESS_INFO.supportPhone}</p>
          <p className="text-slate-600">Support Hours: {BUSINESS_INFO.supportHours}</p>
        </div>
      </section>
    </PolicyLayout>
  );
};

export default RefundPolicyPage;
