import { CheckoutButton } from "@/components/CheckoutButton";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";

export function generateMetadata() {
  return {
    title: "Investor Offer Toolkit",
    description:
      `Deal analyzer spreadsheets, repair estimator, offer letter templates, and rental underwriting worksheets. ${toolkitSales() ? "One payment, $29." : "Not on sale yet."}`,
  };
}

const INCLUDED = [
  { title: "Deal analyzer workbook", body: "Max offer, flip profit, and rental underwriting in one sheet with the same formulas as the calculators." },
  { title: "Repair estimator", body: "Room-by-room cost ranges so the repair number in your offer is defensible, not guessed." },
  { title: "Offer letter templates", body: "Cash, seller-financing, and subject-to letters with clean escalation and proof-of-funds slots." },
  { title: "Rental underwriting worksheet", body: "Vacancy, maintenance, management, and reserves modeled the conservative way." },
  { title: "Due-diligence checklist", body: "Title, taxes, insurance, permits, and utilities — the checks that kill bad deals early." },
];

export default function ToolkitPage() {
  const onSale = toolkitSales() !== null;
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
            <span className="font-display text-lg text-emerald-700">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h2 className="text-lg font-semibold">{item.title}</h2>
              <p className="text-slate-600">{item.body}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-10 bg-emerald-950 p-8 text-white">
        {onSale ? (
          <>
            <p className="font-display text-3xl font-semibold">$29, once.</p>
            <p className="mt-2 max-w-xl text-emerald-100/80">
              No subscription. Download the pack and keep it forever. The
              download link is shown and emailed to you after checkout.
            </p>
            <div className="mt-6">
              <CheckoutButton />
            </div>
          </>
        ) : (
          <>
            <p className="font-display text-3xl font-semibold">Not on sale yet.</p>
            <p className="mt-2 max-w-xl text-emerald-100/80">
              The list above is what the pack is planned to contain. Nothing can
              be bought today.
            </p>
            {signupsOpen() && (
              <>
                <p className="mt-6 text-sm text-emerald-100/80">
                  Join the list to hear when it opens:
                </p>
                <div className="mt-3">
                  <SubscribeForm source="toolkit" />
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}
