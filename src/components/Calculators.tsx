"use client";

import { useMemo, type ReactNode } from "react";
import { Answer, CalculatorLayout, Field, Note, Parts, Row } from "@/components/calculator-parts";
import {
  maxAllowableOffer,
  flipProfit,
  rentalCashFlow,
  loanPayment,
  formatUsd,
} from "@/lib/calc";
import { useNumbers } from "@/components/use-numbers";

export function OfferCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ arv: 300000, repairs: 40000, rule: 70, closing: 5000 });
  const { arv, repairs, rule, closing } = values;
  const r = useMemo(() => {
    try {
      return maxAllowableOffer({ arv: arv || 0, repairs: repairs || 0, rulePct: Math.min(100, Number.isFinite(rule) ? rule : 70), closingCosts: closing || 0 });
    } catch {
      return null;
    }
  }, [arv, repairs, rule, closing]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="After-repair value (ARV)" prefix="$" value={arv} onChange={set("arv")} step={5000} />
          <Field label="Repair estimate" prefix="$" value={repairs} onChange={set("repairs")} step={1000} />
          <Field label="Rule" suffix="%" value={rule} onChange={set("rule")} />
          <Field label="Closing costs" prefix="$" value={closing} onChange={set("closing")} step={500} />
        </>
      }
    >
      {r ? (
        <>
          <Answer label="Maximum offer" value={formatUsd(Math.max(0, r.maxOffer))} />
          {r.maxOffer < 0 ? (
            <Note>At this rule the deal cannot work. The repairs and closing costs eat the whole margin.</Note>
          ) : (
            <Parts
              parts={[
                { label: "Your offer", amount: r.maxOffer, tone: "one" },
                { label: "Repairs", amount: repairs || 0, tone: "two" },
                { label: "Closing costs", amount: closing || 0, tone: "three" },
                { label: "Kept back by the rule", amount: (arv || 0) - r.discountedArv, tone: "four" },
              ]}
            />
          )}
          <div className="mt-4">
            <Row label="All-in at max offer" value={formatUsd(r.totalIn)} />
            <Row label="Discounted ARV" value={formatUsd(r.discountedArv)} />
          </div>
        </>
      ) : (
        <Note>Enter valid numbers to price the offer.</Note>
      )}
    </CalculatorLayout>
  );
}

export function FlipCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ purchase: 150000, repairs: 40000, months: 6, holding: 1200, selling: 8, arv: 260000 });
  const { purchase, repairs, months, holding, selling, arv } = values;
  const r = useMemo(() => {
    try {
      return flipProfit({
        purchase: purchase || 0,
        repairs: repairs || 0,
        holdingMonths: Math.max(0, Math.trunc(months) || 0),
        holdingMonthly: holding || 0,
        sellingPct: Math.min(100, Math.max(0, selling || 0)),
        arv: arv || 0,
      });
    } catch {
      return null;
    }
  }, [purchase, repairs, months, holding, selling, arv]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Purchase price" prefix="$" value={purchase} onChange={set("purchase")} step={5000} />
          <Field label="Repairs" prefix="$" value={repairs} onChange={set("repairs")} step={1000} />
          <Field label="Holding months" value={months} onChange={set("months")} />
          <Field label="Holding cost per month" prefix="$" value={holding} onChange={set("holding")} step={100} />
          <Field label="Selling costs" suffix="%" value={selling} onChange={set("selling")} />
          <Field label="Sale price (ARV)" prefix="$" value={arv} onChange={set("arv")} step={5000} />
        </>
      }
    >
      {r ? (
        <>
          <Answer label={r.profit < 0 ? "Loss" : "Profit"} value={formatUsd(r.profit)} />
          {r.profit < 0 && <Note>The costs are higher than the sale price.</Note>}
          <Parts
            parts={[
              ...(r.profit < 0 ? [] : [{ label: "Profit", amount: r.profit, tone: "one" as const }]),
              { label: "Purchase", amount: purchase || 0, tone: "four" },
              { label: "Repairs and holding", amount: r.totalCosts - r.sellingCosts - (purchase || 0), tone: "two" },
              { label: "Selling costs", amount: r.sellingCosts, tone: "three" },
            ]}
          />
          <Row label="Total costs" value={formatUsd(r.totalCosts)} />
          <Row label="Return on cash in" value={r.roiPct === null ? "—" : `${r.roiPct}%`} />
        </>
      ) : (
        <Note>Enter valid numbers to run the flip.</Note>
      )}
    </CalculatorLayout>
  );
}

const RENTAL_ASSUMPTIONS = { maintenancePct: 5, managementPct: 8, closingCosts: 5000 };

export function RentalCalculator({ intro }: { intro?: ReactNode }) {
  const { values, set, share } = useNumbers({ price: 250000, rent: 2000, vacancy: 5, taxes: 250, insurance: 100, down: 62500, loanRate: 7, loanYears: 30 });
  const { price, rent, vacancy, taxes, insurance, down, loanRate, loanYears } = values;
  const loan = Math.max(0, (price || 0) - (down || 0));
  const r = useMemo(() => {
    try {
      const mortgage = loan === 0 ? 0 : loanPayment(loan, loanRate || 0, Number.isFinite(loanYears) ? loanYears : 30);
      const cashFlow = rentalCashFlow({
        price: price || 0,
        monthlyRent: rent || 0,
        vacancyPct: Math.min(100, Math.max(0, vacancy || 0)),
        taxesMonthly: taxes || 0,
        insuranceMonthly: insurance || 0,
        maintenancePct: RENTAL_ASSUMPTIONS.maintenancePct,
        managementPct: RENTAL_ASSUMPTIONS.managementPct,
        mortgageMonthly: mortgage,
        downPayment: down || 0,
        closingCosts: RENTAL_ASSUMPTIONS.closingCosts,
      });
      return { ...cashFlow, mortgage };
    } catch {
      return null;
    }
  }, [price, rent, vacancy, taxes, insurance, loan, loanRate, loanYears, down]);
  return (
    <CalculatorLayout
      intro={intro}
      share={share}
      fields={
        <>
          <Field label="Purchase price" prefix="$" value={price} onChange={set("price")} step={5000} />
          <Field label="Monthly rent" prefix="$" value={rent} onChange={set("rent")} step={50} />
          <Field label="Vacancy" suffix="%" value={vacancy} onChange={set("vacancy")} />
          <Field label="Taxes per month" prefix="$" value={taxes} onChange={set("taxes")} step={25} />
          <Field label="Insurance per month" prefix="$" value={insurance} onChange={set("insurance")} step={25} />
          <Field label="Down payment" prefix="$" value={down} onChange={set("down")} step={5000} />
          <Field label="Interest rate" suffix="%" value={loanRate} onChange={set("loanRate")} step={0.125} />
          <Field label="Loan length" suffix="years" value={loanYears} onChange={set("loanYears")} />
        </>
      }
    >
      {r ? (
        <>
          <Answer label="Cash flow per month" value={formatUsd(r.monthlyCashFlow)} />
          {r.monthlyCashFlow < 0 && <Note>The rent does not cover the costs and the mortgage.</Note>}
          <Parts
            parts={[
              ...(r.monthlyCashFlow < 0 ? [] : [{ label: "Cash flow", amount: r.monthlyCashFlow, tone: "one" as const }]),
              { label: "Mortgage", amount: r.mortgage, tone: "four" },
              { label: "Operating expenses", amount: r.operatingExpenses, tone: "two" },
              { label: "Vacancy", amount: (rent || 0) - r.effectiveRent, tone: "three" },
            ]}
          />
          <Row label="Loan amount" value={formatUsd(loan)} />
          <Row label="Cash flow per year" value={formatUsd(r.annualCashFlow)} />
          <Row label="Cap rate" value={r.capRatePct === null ? "—" : `${r.capRatePct}%`} />
          <Row label="Cash-on-cash" value={r.cashOnCashPct === null ? "—" : `${r.cashOnCashPct}%`} />
          <Row label="Net operating income per month" value={formatUsd(r.noi)} />
          <Note>
            Assumes {RENTAL_ASSUMPTIONS.maintenancePct}% of rent for maintenance,{" "}
            {RENTAL_ASSUMPTIONS.managementPct}% for management, and{" "}
            {formatUsd(RENTAL_ASSUMPTIONS.closingCosts)} closing costs added to your cash in.
          </Note>
        </>
      ) : (
        <Note>Enter valid numbers to run the rental.</Note>
      )}
    </CalculatorLayout>
  );
}
