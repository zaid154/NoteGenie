// FLOW: App.jsx route renders this page (Refund & Billing Policy). Public legal page linked
// from the footer. Covers paid study-material purchases, AI plan billing, and refund handling.

import { Link } from "react-router-dom";
// No MarketingShell

export default function Refund() {
  return (
    <div className="relative min-h-[80vh] py-6 sm:py-10">
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        <div className="rounded-3xl bg-surface p-8 shadow-sm border border-line sm:p-14">
          <article className="prose prose-slate max-w-none dark:prose-invert">
            <h1 className="text-3xl font-display font-bold text-ink mb-2">Refund &amp; Billing Policy</h1>
            <p className="text-muted text-sm mt-0 mb-8">Last updated: June 2026</p>
            
            <p>
              This policy explains how billing works for paid study material and AI plans on NoteGenie,
              and when refunds apply. Most material in our store is free; this policy only concerns paid
              purchases.
            </p>

            <h2>Payments</h2>
            <p>
              Paid resources and AI plans are billed in INR through Razorpay (UPI, cards, net banking).
              Prices are shown before checkout. Once a payment succeeds, access is granted instantly and a
              record appears in your <strong>Billing → Purchase history</strong>.
            </p>

            <h2>Digital goods &amp; refunds</h2>
            <p>
              Study materials are digital downloads delivered immediately, so purchases are generally
              non-refundable once the file has been downloaded. We will, however, issue a refund or
              replacement if:
            </p>
            <ul>
              <li>You were charged but did not receive access to the resource.</li>
              <li>The file is corrupted, unreadable, or materially different from its description.</li>
              <li>You were charged more than once for the same item.</li>
            </ul>

            <h2>AI plans</h2>
            <p>
              Pro and Team plans activate for 30 days and do not auto-renew. If you believe a plan charge
              was made in error, contact us within 7 days and we will review it.
            </p>

            <h2>How to request a refund</h2>
            <p>
              Email us or use the contact page with your registered email and the order details from your
              billing history. We aim to respond within 2–3 business days. Approved refunds are returned to
              the original payment method.
            </p>

            <div className="not-prose mt-12 pt-8 border-t border-line flex flex-wrap gap-6">
              <Link to="/contact" className="font-semibold text-store-600 hover:text-store-700 transition-colors">Contact support →</Link>
              <Link to="/terms" className="font-semibold text-store-600 hover:text-store-700 transition-colors">Terms of Service →</Link>
              <Link to="/privacy" className="font-semibold text-store-600 hover:text-store-700 transition-colors">Privacy Policy →</Link>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
