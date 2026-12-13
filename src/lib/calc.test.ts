import {
  maxAllowableOffer,
  flipProfit,
  rentalCashFlow,
  formatUsd,
} from "./calc";

describe("maxAllowableOffer", () => {
  it("applies the 70% rule minus repairs and closing", () => {
    const r = maxAllowableOffer({
      arv: 300000,
      repairs: 40000,
      rulePct: 70,
      closingCosts: 5000,
    });
    expect(r.discountedArv).toBe(210000);
    expect(r.maxOffer).toBe(165000);
    expect(r.totalIn).toBe(210000);
  });

  it("can go negative when the deal does not work", () => {
    const r = maxAllowableOffer({ arv: 100000, repairs: 90000, rulePct: 70, closingCosts: 5000 });
    expect(r.maxOffer).toBe(-25000);
  });

  it("rejects a bad rule percentage", () => {
    expect(() =>
      maxAllowableOffer({ arv: 1, repairs: 0, rulePct: 0, closingCosts: 0 })
    ).toThrow(RangeError);
  });
});

describe("flipProfit", () => {
  it("subtracts holding and selling costs", () => {
    const r = flipProfit({
      purchase: 150000,
      repairs: 40000,
      holdingMonths: 6,
      holdingMonthly: 1200,
      sellingPct: 8,
      arv: 260000,
    });
    expect(r.sellingCosts).toBe(20800);
    expect(r.totalCosts).toBe(218000);
    expect(r.profit).toBe(42000);
    expect(r.roiPct).toBe(21.3);
  });

  it("returns null ROI with nothing invested", () => {
    const r = flipProfit({
      purchase: 0,
      repairs: 0,
      holdingMonths: 0,
      holdingMonthly: 0,
      sellingPct: 0,
      arv: 1000,
    });
    expect(r.roiPct).toBeNull();
    expect(r.profit).toBe(1000);
  });
});

describe("rentalCashFlow", () => {
  it("computes cash flow, cap rate, and cash-on-cash", () => {
    const r = rentalCashFlow({
      price: 250000,
      monthlyRent: 2000,
      vacancyPct: 5,
      taxesMonthly: 250,
      insuranceMonthly: 100,
      maintenancePct: 5,
      managementPct: 8,
      mortgageMonthly: 1100,
      downPayment: 50000,
      closingCosts: 5000,
    });
    expect(r.effectiveRent).toBe(1900);
    expect(r.operatingExpenses).toBe(610);
    expect(r.noi).toBe(1290);
    expect(r.monthlyCashFlow).toBe(190);
    expect(r.annualCashFlow).toBe(2280);
    expect(r.capRatePct).toBe(6.19);
    expect(r.cashOnCashPct).toBe(4.15);
  });

  it("returns null ratios with no price or cash in", () => {
    const r = rentalCashFlow({
      price: 0,
      monthlyRent: 1000,
      vacancyPct: 0,
      taxesMonthly: 0,
      insuranceMonthly: 0,
      maintenancePct: 0,
      managementPct: 0,
      mortgageMonthly: 0,
      downPayment: 0,
      closingCosts: 0,
    });
    expect(r.capRatePct).toBeNull();
    expect(r.cashOnCashPct).toBeNull();
  });

  it("rejects percentages over 100", () => {
    expect(() =>
      rentalCashFlow({
        price: 1,
        monthlyRent: 1,
        vacancyPct: 101,
        taxesMonthly: 0,
        insuranceMonthly: 0,
        maintenancePct: 0,
        managementPct: 0,
        mortgageMonthly: 0,
        downPayment: 0,
        closingCosts: 0,
      })
    ).toThrow(RangeError);
  });
});

describe("formatUsd", () => {
  it("formats whole dollars", () => {
    expect(formatUsd(1234.56)).toBe("$1,235");
    expect(formatUsd(Infinity)).toBe("—");
  });
});
