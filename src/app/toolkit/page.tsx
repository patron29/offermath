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
    <>
      <div className="bg-field text-on-field">
        <div className="wrap pt-8 pb-12 md:pt-14 md:pb-16">
          <h1 className="max-w-3xl text-[min(3rem,12.3vw)] md:text-7xl">The Investor Offer Toolkit</h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">
            The calculators screen the deal. The Toolkit is how you underwrite it fully, document the repairs, and put the offer in writing.
          </p>
        </div>
      </div>

      <ul className="wrap py-10 md:py-14">
        {INCLUDED.map((item) => (
          <li key={item.title} className="border-b border-line py-5 md:grid md:grid-cols-[2fr_3fr] md:gap-8">
            <h2 className="font-sans text-xl leading-snug">{item.title}</h2>
            <p className="text-muted">{item.body}</p>
          </li>
        ))}
      </ul>

      <div className="bg-ink text-white">
        <div className="wrap py-14 md:py-20">
          {onSale ? (
            <>
              <p className="font-display text-5xl">$29, once.</p>
              <p className="mt-4 mb-7 max-w-xl">
                No subscription. Download the pack and keep it forever. The
                download link is shown and emailed to you after checkout.
              </p>
              <CheckoutButton />
            </>
          ) : (
            <>
              <p className="font-display text-5xl">Not on sale yet.</p>
              <p className="mt-4 max-w-xl">
                The list above is what the pack is planned to contain. Nothing can
                be bought today.
              </p>
              {signupsOpen() && (
                <>
                  <p className="mt-8 mb-3">Join the list to hear when it opens:</p>
                  <SubscribeForm source="toolkit" />
                </>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
