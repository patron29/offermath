import Link from "next/link";
import { OfferCalculator } from "@/components/Calculators";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";

export const metadata = {
  title: "OfferMath — Real Estate Deal Calculators",
  description:
    "Free real-estate deal calculators: maximum allowable offer (70% rule), flip profit after holding and selling costs, and rental cash flow with cap rate and cash-on-cash.",
};

const CALCS = [
  {
    href: "/calculators/max-offer",
    title: "Maximum Offer (70% Rule)",
    body: "The highest price that still leaves a flip margin, closing included.",
  },
  {
    href: "/calculators/flip-profit",
    title: "Flip Profit",
    body: "Profit after repairs, holding months, and selling costs — not before.",
  },
  {
    href: "/calculators/rental-cash-flow",
    title: "Rental Cash Flow",
    body: "Monthly cash flow, cap rate, and cash-on-cash with vacancy baked in.",
  },
];

export default function HomePage() {
  const onSale = toolkitSales() !== null;
  return (
    <div>
      <section className="border-b border-emerald-100 bg-emerald-950 text-white">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <h1 className="font-display max-w-3xl text-5xl leading-[1.05] font-semibold">
            Price the offer before you <span className="text-emerald-300">make</span> it.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-emerald-100/80">
            Deals die from optimistic math. OfferMath runs the conservative
            numbers — repairs, holding, selling costs, vacancy — in seconds.
          </p>
          {signupsOpen() && (
            <div className="mt-8">
              <SubscribeForm source="hero" />
            </div>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-14">
        <div className="flex items-baseline justify-between">
          <h2 className="font-display text-3xl font-semibold">Start with your max offer</h2>
          <Link href="/calculators" className="text-sm font-medium text-emerald-700 hover:text-emerald-600">
            All calculators →
          </Link>
        </div>
        <div className="mt-8 border border-slate-200 p-6">
          <OfferCalculator />
        </div>
      </section>

      <section className="border-y border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="font-display text-3xl font-semibold">Three numbers decide the deal</h2>
          <div className="mt-8 divide-y divide-slate-200 border-y border-slate-200">
            {CALCS.map((c, i) => (
              <Link key={c.href} href={c.href} className="group flex items-baseline gap-6 py-5">
                <span className="font-display text-lg text-emerald-700">{String(i + 1).padStart(2, "0")}</span>
                <span className="flex-1">
                  <span className="block text-lg font-semibold group-hover:underline">{c.title}</span>
                  <span className="block text-slate-600">{c.body}</span>
                </span>
                <span aria-hidden className="text-slate-400 group-hover:text-slate-900">→</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-emerald-950 text-white">
        <div className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="font-display max-w-2xl text-3xl font-semibold">
            The Investor Offer Toolkit: underwrite every deal the same way.
          </h2>
          <p className="mt-3 max-w-2xl text-emerald-100/80">
            Deal analyzer, repair estimator, offer letters, and rental
            underwriting worksheets.{" "}
            {onSale ? "One payment, yours forever." : "Not on sale yet."}
          </p>
          <Link
            href="/toolkit"
            className="mt-6 inline-block bg-emerald-700 px-6 py-3 font-semibold text-white hover:bg-emerald-600"
          >
            {onSale ? "See the Toolkit — $29" : "Preview the Toolkit"}
          </Link>
        </div>
      </section>
    </div>
  );
}
