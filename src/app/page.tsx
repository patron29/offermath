import Link from "next/link";
import { OfferCalculator } from "@/components/Calculators";
import { CalculatorList } from "@/components/CalculatorList";
import { SubscribeForm } from "@/components/SubscribeForm";
import { signupsOpen } from "@/lib/subscribers";
import { toolkitSales } from "@/lib/toolkit";

export const metadata = {
  title: "OfferMath: Real Estate Deal Calculators",
  description:
    "Free real-estate deal calculators: maximum allowable offer (70% rule), flip profit after holding and selling costs, and rental cash flow with cap rate and cash-on-cash.",
};

export default function HomePage() {
  const onSale = toolkitSales() !== null;
  return (
    <>
      <section className="bg-field text-on-field">
        <div className="wrap pt-6 pb-12 md:pt-10 md:pb-16">
          <OfferCalculator
            intro={
              <>
                <h1 className="text-[min(3rem,12.3vw)] lg:text-6xl">Price the offer before you make it.</h1>
                <p className="mt-4 mb-8 text-lg">
                OfferMath runs conservative numbers on a deal in seconds, with repairs, holding,
                selling costs, and vacancy counted.
                </p>
              </>
            }
          />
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
            {onSale ? "See the Toolkit ($29)" : "Preview the Toolkit"}
          </Link>
        </div>
      </section>
    </>
  );
}
