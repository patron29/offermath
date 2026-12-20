import Link from "next/link";
import { OfferCalculator } from "@/components/Calculators";
import { CalculatorList } from "@/components/CalculatorList";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";

export const metadata = {
  title: "OfferMath — Real Estate Deal Calculators",
  description:
    "Free real-estate deal calculators: maximum allowable offer (70% rule), flip profit after holding and selling costs, and rental cash flow with cap rate and cash-on-cash.",
};

export default function HomePage() {
  const onSale = toolkitSales() !== null;
  return (
    <>
      <section className="bg-field text-on-field">
        <div className="wrap pt-8 pb-12 md:pt-14 md:pb-16">
          <h1 className="max-w-3xl text-[min(3rem,12.3vw)] md:text-7xl">Price the offer before you make it.</h1>
          <p className="mt-4 mb-8 max-w-2xl text-lg md:mb-10 md:text-xl">
            Deals die from optimistic math. OfferMath runs the conservative numbers — repairs, holding, selling costs, vacancy — in seconds.
          </p>
          <OfferCalculator />
          {signupsOpen() && (
            <div className="mt-10">
              <SubscribeForm source="hero" />
            </div>
          )}
        </div>
      </section>

      <section className="wrap py-14 md:py-20">
        <h2 className="mb-6 text-4xl">Three numbers decide the deal</h2>
        <CalculatorList />
      </section>

      <section className="bg-soft">
        <div className="wrap py-14 md:py-20">
          <h2 className="max-w-3xl text-4xl">The Investor Offer Toolkit: underwrite every deal the same way.</h2>
          <p className="mt-4 max-w-2xl">
            Deal analyzer, repair estimator, offer letters, and rental underwriting worksheets.{" "}
            {onSale ? "One payment, yours forever." : "Not on sale yet."}
          </p>
          <Link href="/toolkit" className="btn mt-7">
            {onSale ? "See the Toolkit — $29" : "Preview the Toolkit"}
          </Link>
        </div>
      </section>
    </>
  );
}
