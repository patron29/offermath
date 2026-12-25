// Pure real-estate deal math shared by the calculators and tests.

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

function assertNonNegative(name: string, value: number): void {
  if (!Number.isFinite(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative number`);
  }
}

export interface MaxOfferInput {
  arv: number;
  repairs: number;
  /** Rule percentage, e.g. 70 for the classic 70% rule. */
  rulePct: number;
  closingCosts: number;
}

export interface MaxOfferResult {
  discountedArv: number;
  maxOffer: number;
  totalIn: number;
}

/** Maximum allowable offer by the ARV rule, closing costs included. */
export function maxAllowableOffer(input: MaxOfferInput): MaxOfferResult {
  assertNonNegative("arv", input.arv);
  assertNonNegative("repairs", input.repairs);
  assertNonNegative("closingCosts", input.closingCosts);
  if (input.rulePct <= 0 || input.rulePct > 100) {
    throw new RangeError("rulePct must be between 1 and 100");
  }
  const discountedArv = (input.arv * input.rulePct) / 100;
  const maxOffer = discountedArv - input.repairs - input.closingCosts;
  return {
    discountedArv: round2(discountedArv),
    maxOffer: round2(maxOffer),
    totalIn: round2(Math.max(0, maxOffer) + input.repairs + input.closingCosts),
  };
}

export interface FlipInput {
  purchase: number;
  repairs: number;
  holdingMonths: number;
  holdingMonthly: number;
  sellingPct: number;
  arv: number;
}

export interface FlipResult {
  sellingCosts: number;
  totalCosts: number;
  profit: number;
  roiPct: number | null;
}

/** Flip profit after holding and selling costs. */
export function flipProfit(input: FlipInput): FlipResult {
  assertNonNegative("purchase", input.purchase);
  assertNonNegative("repairs", input.repairs);
  assertNonNegative("holdingMonthly", input.holdingMonthly);
  assertNonNegative("arv", input.arv);
  if (!Number.isInteger(input.holdingMonths) || input.holdingMonths < 0) {
    throw new RangeError("holdingMonths must be a non-negative integer");
  }
  if (input.sellingPct < 0 || input.sellingPct > 100) {
    throw new RangeError("sellingPct must be between 0 and 100");
  }
  const sellingCosts = (input.arv * input.sellingPct) / 100;
  const totalCosts =
    input.purchase +
    input.repairs +
    input.holdingMonthly * input.holdingMonths +
    sellingCosts;
  const profit = input.arv - totalCosts;
  const invested = input.purchase + input.repairs + input.holdingMonthly * input.holdingMonths;
  return {
    sellingCosts: round2(sellingCosts),
    totalCosts: round2(totalCosts),
    profit: round2(profit),
    roiPct: invested > 0 ? round2((profit / invested) * 100) : null,
  };
}

export interface RentalInput {
  price: number;
  monthlyRent: number;
  vacancyPct: number;
  taxesMonthly: number;
  insuranceMonthly: number;
  maintenancePct: number;
  managementPct: number;
  mortgageMonthly: number;
  downPayment: number;
  closingCosts: number;
}

export interface RentalResult {
  effectiveRent: number;
  operatingExpenses: number;
  noi: number;
  monthlyCashFlow: number;
  annualCashFlow: number;
  capRatePct: number | null;
  cashOnCashPct: number | null;
}

/** Rental cash flow, cap rate, and cash-on-cash in one pass. */
export function rentalCashFlow(input: RentalInput): RentalResult {
  assertNonNegative("price", input.price);
  assertNonNegative("monthlyRent", input.monthlyRent);
  assertNonNegative("taxesMonthly", input.taxesMonthly);
  assertNonNegative("insuranceMonthly", input.insuranceMonthly);
  assertNonNegative("mortgageMonthly", input.mortgageMonthly);
  assertNonNegative("downPayment", input.downPayment);
  assertNonNegative("closingCosts", input.closingCosts);
  for (const [name, v] of [
    ["vacancyPct", input.vacancyPct],
    ["maintenancePct", input.maintenancePct],
    ["managementPct", input.managementPct],
  ] as const) {
    if (v < 0 || v > 100) throw new RangeError(`${name} must be between 0 and 100`);
  }
  const effectiveRent = input.monthlyRent * (1 - input.vacancyPct / 100);
  const operatingExpenses =
    input.taxesMonthly +
    input.insuranceMonthly +
    input.monthlyRent * (input.maintenancePct / 100) +
    input.monthlyRent * (input.managementPct / 100);
  const noi = effectiveRent - operatingExpenses;
  const monthlyCashFlow = noi - input.mortgageMonthly;
  const cashIn = input.downPayment + input.closingCosts;
  return {
    effectiveRent: round2(effectiveRent),
    operatingExpenses: round2(operatingExpenses),
    noi: round2(noi),
    monthlyCashFlow: round2(monthlyCashFlow),
    annualCashFlow: round2(monthlyCashFlow * 12),
    capRatePct:
      input.price > 0 ? round2(((noi * 12) / input.price) * 100) : null,
    cashOnCashPct:
      cashIn > 0 ? round2(((monthlyCashFlow * 12) / cashIn) * 100) : null,
  };
}

/** Monthly payment (principal and interest) on a fixed-rate loan. */
export function loanPayment(amount: number, ratePct: number, years: number): number {
  assertNonNegative("amount", amount);
  assertNonNegative("ratePct", ratePct);
  if (!Number.isFinite(years) || years <= 0) {
    throw new RangeError("years must be a positive number");
  }
  const payments = years * 12;
  const monthlyRate = ratePct / 100 / 12;
  if (monthlyRate === 0) return round2(amount / payments);
  return round2((amount * monthlyRate) / (1 - (1 + monthlyRate) ** -payments));
}

/** Format a number as whole-dollar USD. */
export function formatUsd(n: number): string {
  if (!Number.isFinite(n)) return "—";
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    // No minus sign on an amount that rounds to zero.
    signDisplay: "negative",
  }).format(n);
}
