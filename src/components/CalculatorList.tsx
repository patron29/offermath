import Link from "next/link";

const CALCS = [
  {
    href: "/calculators/max-offer",
    title: "Maximum Offer (70% Rule)",
    body: "The highest price that still leaves a flip margin, closing included.",
  },
  {
    href: "/calculators/flip-profit",
    title: "Flip Profit",
    body: "Profit after repairs, holding months, and selling costs.",
  },
  {
    href: "/calculators/rental-cash-flow",
    title: "Rental Cash Flow",
    body: "Monthly cash flow, cap rate, and cash-on-cash with vacancy included.",
  },
];

/** Links to the calculators, without the one that is already open. */
export function CalculatorList({ except }: { except?: string }) {
  return (
    <ul className="border-t border-line">
      {CALCS.filter((c) => c.href !== except).map((c) => (
        <li key={c.href} className="border-b border-line">
          <Link href={c.href} className="group block py-5 md:grid md:grid-cols-[2fr_3fr] md:items-baseline md:gap-8 md:py-6">
            <span className="font-display block text-2xl underline-offset-4 group-hover:underline">{c.title}</span>
            <span className="block text-muted">{c.body}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
