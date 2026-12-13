import { CheckoutButton } from "@/components/CheckoutButton";
import { SubscribeForm } from "@/components/SubscribeForm";

export const metadata = {
  title: "Investor Offer Toolkit",
  description:
    "Deal analyzer spreadsheets, repair estimator, offer letter templates, and rental underwriting worksheets. One payment, $29.",
};

const INCLUDED = [
  { title: "Deal analyzer workbook", body: "Max offer, flip profit, and rental underwriting in one sheet with the same formulas as the calculators." },
  { title: "Repair estimator", body: "Room-by-room cost ranges so the repair number in your offer is defensible, not guessed." },
  { title: "Offer letter templates", body: "Cash, seller-financing, and subject-to letters with clean escalation and proof-of-funds slots." },
  { title: "Rental underwriting worksheet", body: "Vacancy, maintenance, management, and reserves modeled the conservative way." },
  { title: "Due-diligence checklist", body: "Title, taxes, insurance, permits, and utilities — the checks that kill bad deals early." },
];

export default function ToolkitPage() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-display max-w-3xl text-4xl font-semibold">The Investor Offer Toolkit</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        The calculators screen the deal. The Toolkit is how you underwrite it
        fully, document the repairs, and put the offer in writing.
      </p>
      <div className="mt-10 divide-y divide-slate-200 border-y border-slate-200">
        {INCLUDED.map((item, i) => (
          <div key={item.title} className="flex items-baseline gap-6 py-5">
            <span className="font-display text-lg text-emerald-600">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="text-slate-600">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-10 bg-emerald-950 p-8 text-white">
        <p className="font-display text-3xl font-semibold">$29, once.</p>
        <p className="mt-2 max-w-xl text-emerald-100/80">
          No subscription. Download the pack, keep it forever, get every future
          update free. Delivered by email right after checkout.
        </p>
        <div className="mt-6">
          <CheckoutButton />
        </div>
        <p className="mt-4 text-sm text-emerald-100/60">
          Checkout opens at launch. Join the list and you will get it first:
        </p>
        <div className="mt-3">
          <SubscribeForm source="toolkit" />
        </div>
      </div>
    </div>
  );
}
