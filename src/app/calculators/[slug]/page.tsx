import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  OfferCalculator,
  FlipCalculator,
  RentalCalculator,
} from "@/components/Calculators";
import { CalculatorList } from "@/components/CalculatorList";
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
      "The mortgage is the price minus your down payment, at a fixed rate: principal and interest only. A down payment of the full price means no loan.",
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
    <>
      <div className="bg-field text-on-field">
        <div className="wrap pt-3 pb-12 md:pb-16">
          <Link href="/calculators" className="link inline-flex min-h-11 items-center">
            All calculators
          </Link>
          <h1 className="mt-2 max-w-4xl text-4xl md:text-6xl">{calc.title}</h1>
          <p className="mt-4 mb-8 max-w-3xl text-lg md:mb-10">{calc.intro}</p>
          <Component />
        </div>
      </div>
      <div className="wrap grid gap-14 py-14 md:gap-20 md:py-20">
        <section className="max-w-3xl">
          <h2 className="text-3xl">How it works</h2>
          <ol className="mt-5 list-decimal space-y-3 pl-6">
            {calc.how.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
        {signupsOpen() && (
          <section>
            <h2 className="text-3xl">One deal-math tip a week, free</h2>
            <div className="mt-5">
              <SubscribeForm source={`calc-${slug}`} />
            </div>
          </section>
        )}
        <section>
          <h2 className="mb-6 text-3xl">More calculators</h2>
          <CalculatorList except={`/calculators/${slug}`} />
        </section>
      </div>
    </>
  );
}
