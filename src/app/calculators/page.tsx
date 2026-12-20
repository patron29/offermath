import Link from "next/link";

export const metadata = {
  title: "All Calculators",
  description:
    "Every free OfferMath calculator: maximum offer, flip profit, and rental cash flow.",
};

const CALCS = [
  { href: "/calculators/max-offer", title: "Maximum Offer (70% Rule)", body: "The highest price that still leaves a flip margin, closing included." },
  { href: "/calculators/flip-profit", title: "Flip Profit", body: "Profit after repairs, holding months, and selling costs — not before." },
  { href: "/calculators/rental-cash-flow", title: "Rental Cash Flow", body: "Monthly cash flow, cap rate, and cash-on-cash with vacancy baked in." },
];

export default function CalculatorsIndex() {
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <h1 className="font-display text-4xl font-semibold">Calculators</h1>
      <p className="mt-3 max-w-2xl text-lg text-slate-600">
        Three numbers decide the deal. Run yours before you offer.
      </p>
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
  );
}
