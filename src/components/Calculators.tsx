"use client";

import { useMemo, useState } from "react";
import { Answer, CalculatorLayout, Field, Note, Parts, Row } from "@/components/calculator-parts";
import {
  maxAllowableOffer,
  flipProfit,
  rentalCashFlow,
  formatUsd,
} from "@/lib/calc";

export function OfferCalculator() {
  const [arv, setArv] = useState(300000);
  const [repairs, setRepairs] = useState(40000);
  const [rule, setRule] = useState(70);
  const [closing, setClosing] = useState(5000);
  const r = useMemo(() => {
    try {
      return maxAllowableOffer({ arv: arv || 0, repairs: repairs || 0, rulePct: Math.min(100, Math.max(1, rule || 70)), closingCosts: closing || 0 });
    } catch {
      return null;
    }
  }, [arv, repairs, rule, closing]);
  return (
    <CalculatorLayout
      fields={
        <>
          <Field label="After-repair value (ARV)" prefix="$" value={arv} onChange={setArv} step={5000} />
          <Field label="Repair estimate" prefix="$" value={repairs} onChange={setRepairs} step={1000} />
          <Field label="Rule" suffix="%" value={rule} onChange={setRule} />
          <Field label="Closing costs" prefix="$" value={closing} onChange={setClosing} step={500} />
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

export function FlipCalculator() {
  const [purchase, setPurchase] = useState(150000);
  const [repairs, setRepairs] = useState(40000);
  const [months, setMonths] = useState(6);
  const [holding, setHolding] = useState(1200);
  const [selling, setSelling] = useState(8);
  const [arv, setArv] = useState(260000);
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
      fields={
        <>
          <Field label="Purchase price" prefix="$" value={purchase} onChange={setPurchase} step={5000} />
          <Field label="Repairs" prefix="$" value={repairs} onChange={setRepairs} step={1000} />
          <Field label="Holding months" value={months} onChange={setMonths} />
          <Field label="Holding cost per month" prefix="$" value={holding} onChange={setHolding} step={100} />
          <Field label="Selling costs" suffix="%" value={selling} onChange={setSelling} />
          <Field label="Sale price (ARV)" prefix="$" value={arv} onChange={setArv} step={5000} />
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

export function RentalCalculator() {
  const [price, setPrice] = useState(250000);
  const [rent, setRent] = useState(2000);
  const [vacancy, setVacancy] = useState(5);
  const [taxes, setTaxes] = useState(250);
  const [insurance, setInsurance] = useState(100);
  const [mortgage, setMortgage] = useState(1100);
  const [down, setDown] = useState(50000);
  const r = useMemo(() => {
    try {
      return rentalCashFlow({
        price: price || 0,
        monthlyRent: rent || 0,
        vacancyPct: Math.min(100, Math.max(0, vacancy || 0)),
        taxesMonthly: taxes || 0,
        insuranceMonthly: insurance || 0,
        maintenancePct: RENTAL_ASSUMPTIONS.maintenancePct,
        managementPct: RENTAL_ASSUMPTIONS.managementPct,
        mortgageMonthly: mortgage || 0,
        downPayment: down || 0,
        closingCosts: RENTAL_ASSUMPTIONS.closingCosts,
      });
    } catch {
      return null;
    }
  }, [price, rent, vacancy, taxes, insurance, mortgage, down]);
  return (
    <CalculatorLayout
      fields={
        <>
          <Field label="Purchase price" prefix="$" value={price} onChange={setPrice} step={5000} />
          <Field label="Monthly rent" prefix="$" value={rent} onChange={setRent} step={50} />
          <Field label="Vacancy" suffix="%" value={vacancy} onChange={setVacancy} />
          <Field label="Taxes per month" prefix="$" value={taxes} onChange={setTaxes} step={25} />
          <Field label="Insurance per month" prefix="$" value={insurance} onChange={setInsurance} step={25} />
          <Field label="Mortgage per month" prefix="$" value={mortgage} onChange={setMortgage} step={50} />
          <Field label="Down payment" prefix="$" value={down} onChange={setDown} step={5000} />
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
              { label: "Mortgage", amount: mortgage || 0, tone: "four" },
              { label: "Operating expenses", amount: r.operatingExpenses, tone: "two" },
              { label: "Vacancy", amount: (rent || 0) - r.effectiveRent, tone: "three" },
            ]}
          />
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
