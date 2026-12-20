import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  OfferCalculator,
  FlipCalculator,
  RentalCalculator,
} from "@/components/Calculators";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";

interface CalcDef {
  title: string;
  description: string;
  intro: string;
  how: string[];
  Component: () => React.JSX.Element;
}

const CALCS: Record<string, CalcDef> = {
  "max-offer": {
    title: "Maximum Allowable Offer Calculator (70% Rule)",
    description:
      "Calculate your maximum offer on a flip: ARV times your rule percentage, minus repairs and closing costs.",
    intro:
      "The 70% rule is a starting filter, not a religion. This calculator shows the max offer at any rule percentage, with closing costs counted before you fall in love with a house.",
    how: [
      "Discount the ARV by your rule percentage (70% is the classic flip filter).",
      "Subtract the full repair estimate — the honest one, not the hopeful one.",
      "Subtract closing costs. What remains is the ceiling for your offer.",
    ],
    Component: OfferCalculator,
  },
  "flip-profit": {
    title: "Flip Profit Calculator",
    description:
      "Real flip profit after purchase, repairs, monthly holding costs, and selling costs as a percentage of the sale price.",
    intro:
      "Gross spread is not profit. Holding months and an 8% selling load quietly eat five figures. This is the number after all of it.",
    how: [
      "Selling costs are modeled as a percentage of the sale price (agent, closing, concessions).",
      "Holding cost multiplies by every month you own it — speed is money.",
      "Return is measured against cash actually in: purchase plus repairs plus holding.",
    ],
    Component: FlipCalculator,
  },
  "rental-cash-flow": {
    title: "Rental Cash Flow Calculator",
    description:
      "Monthly cash flow, cap rate, and cash-on-cash return for a rental property, with vacancy, maintenance, and management included.",
    intro:
      "Rent minus mortgage is not cash flow. Vacancy, maintenance, and management come out first. This underwrites the property the way it will actually perform.",
    how: [
      "Effective rent discounts the headline rent by your vacancy assumption.",
      "Operating expenses exclude the mortgage; NOI is what the property itself earns.",
      "Cap rate ignores financing. Cash-on-cash judges your actual dollars in.",
    ],
    Component: RentalCalculator,
  },
};

export function generateStaticParams() {
  return Object.keys(CALCS).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const calc = CALCS[slug];
  if (!calc) return {};
  return { title: calc.title, description: calc.description };
}

export default async function CalculatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const calc = CALCS[slug];
  if (!calc) notFound();
  const { Component } = calc;
  return (
    <div className="mx-auto max-w-6xl px-5 py-12">
      <Link href="/calculators" className="text-sm font-medium text-emerald-700 hover:text-emerald-600">
        ← All calculators
      </Link>
      <h1 className="font-display mt-3 text-4xl font-semibold">{calc.title}</h1>
      <p className="mt-3 max-w-3xl text-lg text-slate-600">{calc.intro}</p>
      <div className="mt-8 border border-slate-200 p-6">
        <Component />
      </div>
      <section className="mt-12 max-w-3xl">
        <h2 className="font-display text-2xl font-semibold">How it works</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-5 text-slate-700">
          {calc.how.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </section>
      {signupsOpen() && (
        <section className="mt-12 border-t border-slate-200 pt-8">
          <h2 className="font-display text-2xl font-semibold">One deal-math tip a week, free</h2>
          <div className="mt-4">
            <SubscribeForm source={`calc-${slug}`} />
          </div>
        </section>
      )}
    </div>
  );
}
