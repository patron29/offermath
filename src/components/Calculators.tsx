"use client";

import { useId, useMemo, useState } from "react";
import {
  maxAllowableOffer,
  flipProfit,
  rentalCashFlow,
  formatUsd,
} from "@/lib/calc";

function Field({
  label,
  value,
  onChange,
  prefix,
  suffix,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  prefix?: string;
  suffix?: string;
  step?: number;
}) {
  // Next keeps recently visited pages in the DOM, so label-based ids would repeat.
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
        {label}
      </label>
      <div className="mt-1 flex items-center border border-slate-300 bg-white px-3 focus-within:border-slate-900">
        {prefix && <span className="pr-1 text-slate-400">{prefix}</span>}
        <input
          id={id}
          type="number"
          inputMode="decimal"
          step={step}
          value={Number.isFinite(value) ? value : ""}
          onChange={(e) => onChange(e.target.valueAsNumber)}
          className="w-full py-2.5 text-base font-medium outline-none"
        />
        {suffix && <span className="pl-1 text-slate-400">{suffix}</span>}
      </div>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className="flex items-baseline justify-between border-b border-slate-100 py-2 last:border-0">
      <span className="text-sm text-slate-500">{label}</span>
      <span className={strong ? "font-display text-2xl font-semibold text-slate-950" : "text-base font-semibold"}>
        {value}
      </span>
    </div>
  );
}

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
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-4">
        <Field label="After-repair value (ARV)" prefix="$" value={arv} onChange={setArv} step={5000} />
        <Field label="Repair estimate" prefix="$" value={repairs} onChange={setRepairs} step={1000} />
        <Field label="Rule" suffix="%" value={rule} onChange={setRule} />
        <Field label="Closing costs" prefix="$" value={closing} onChange={setClosing} step={500} />
      </div>
      <div className="bg-slate-50 p-5">
        {r ? (
          <>
            <Row label="Maximum offer" value={formatUsd(Math.max(0, r.maxOffer))} strong />
            <Row label="All-in at max offer" value={formatUsd(r.totalIn)} />
            <Row label="Discounted ARV" value={formatUsd(r.discountedArv)} />
            {r.maxOffer < 0 && (
              <p className="pt-2 text-sm font-medium text-red-700">
                At this rule the deal cannot work — the repairs eat the whole margin.
              </p>
            )}
          </>
        ) : (
          <p className="text-sm text-slate-500">Enter valid numbers to price the offer.</p>
        )}
      </div>
    </div>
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
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Purchase price" prefix="$" value={purchase} onChange={setPurchase} step={5000} />
        <Field label="Repairs" prefix="$" value={repairs} onChange={setRepairs} step={1000} />
        <Field label="Holding months" value={months} onChange={setMonths} />
        <Field label="Holding cost / month" prefix="$" value={holding} onChange={setHolding} step={100} />
        <Field label="Selling costs" suffix="%" value={selling} onChange={setSelling} />
        <Field label="Sale price (ARV)" prefix="$" value={arv} onChange={setArv} step={5000} />
      </div>
      <div className="bg-slate-50 p-5">
        {r ? (
          <>
            <Row label="Profit" value={formatUsd(r.profit)} strong />
            <Row label="Total costs" value={formatUsd(r.totalCosts)} />
            <Row label="Selling costs" value={formatUsd(r.sellingCosts)} />
            <Row label="Return on cash in" value={r.roiPct === null ? "—" : `${r.roiPct}%`} />
          </>
        ) : (
          <p className="text-sm text-slate-500">Enter valid numbers to run the flip.</p>
        )}
      </div>
    </div>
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
    <div className="grid gap-8 md:grid-cols-2">
      <div className="grid grid-cols-2 gap-4">
        <Field label="Purchase price" prefix="$" value={price} onChange={setPrice} step={5000} />
        <Field label="Monthly rent" prefix="$" value={rent} onChange={setRent} step={50} />
        <Field label="Vacancy" suffix="%" value={vacancy} onChange={setVacancy} />
        <Field label="Taxes / month" prefix="$" value={taxes} onChange={setTaxes} step={25} />
        <Field label="Insurance / month" prefix="$" value={insurance} onChange={setInsurance} step={25} />
        <Field label="Mortgage / month" prefix="$" value={mortgage} onChange={setMortgage} step={50} />
        <Field label="Down payment" prefix="$" value={down} onChange={setDown} step={5000} />
      </div>
      <div className="bg-slate-50 p-5">
        {r ? (
          <>
            <Row label="Cash flow / month" value={formatUsd(r.monthlyCashFlow)} strong />
            <Row label="Cash flow / year" value={formatUsd(r.annualCashFlow)} />
            <Row label="Cap rate" value={r.capRatePct === null ? "—" : `${r.capRatePct}%`} />
            <Row label="Cash-on-cash" value={r.cashOnCashPct === null ? "—" : `${r.cashOnCashPct}%`} />
            <Row label="NOI / month" value={formatUsd(r.noi)} />
            <p className="pt-2 text-sm text-slate-600">
              Assumes {RENTAL_ASSUMPTIONS.maintenancePct}% of rent for maintenance,{" "}
              {RENTAL_ASSUMPTIONS.managementPct}% for management, and{" "}
              {formatUsd(RENTAL_ASSUMPTIONS.closingCosts)} closing costs added to your
              cash in.
            </p>
          </>
        ) : (
          <p className="text-sm text-slate-500">Enter valid numbers to run the rental.</p>
        )}
      </div>
    </div>
  );
}
