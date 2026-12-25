import {
  maxAllowableOffer,
  flipProfit,
  rentalCashFlow,
  loanPayment,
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

  it("shows a minus sign only when there is an amount behind it", () => {
    expect(formatUsd(-0.4)).toBe("$0");
    expect(formatUsd(-1234.56)).toBe("-$1,235");
  });
});

describe("loanPayment", () => {
  it("matches the standard fixed-rate payment", () => {
    expect(loanPayment(200000, 6, 30)).toBe(1199.1);
    expect(loanPayment(100000, 7, 15)).toBe(898.83);
  });

  it("divides evenly without interest and is zero without a loan", () => {
    expect(loanPayment(120000, 0, 10)).toBe(1000);
    expect(loanPayment(0, 7, 30)).toBe(0);
  });

  it("rejects impossible numbers", () => {
    expect(() => loanPayment(-1, 7, 30)).toThrow(RangeError);
    expect(() => loanPayment(100000, -1, 30)).toThrow(RangeError);
    expect(() => loanPayment(100000, 7, 0)).toThrow(RangeError);
  });
});

describe("edges of the formulas", () => {
  it("keeps the whole value at a rule of 100% and refuses one point more", () => {
    const deal = { arv: 100000, repairs: 0, closingCosts: 0 };
    expect(maxAllowableOffer({ ...deal, rulePct: 100 }).maxOffer).toBe(100000);
    expect(() => maxAllowableOffer({ ...deal, rulePct: 101 })).toThrow(RangeError);
  });

  it("counts only the repairs and closing costs when no offer is left", () => {
    expect(maxAllowableOffer({ arv: 100000, repairs: 90000, rulePct: 70, closingCosts: 5000 }).totalIn).toBe(95000);
  });

  it("rounds an offer to the cent", () => {
    // 70% of 123456.79 = 86419.753.
    expect(maxAllowableOffer({ arv: 123456.79, repairs: 0, rulePct: 70, closingCosts: 0 }).maxOffer).toBe(86419.75);
  });

  it("shows a flip that loses money as a negative return", () => {
    // 100000 - (100000 + 10000 + 2 x 500 + 6000) = -17000, over 111000.
    const r = flipProfit({ purchase: 100000, repairs: 10000, holdingMonths: 2, holdingMonthly: 500, sellingPct: 6, arv: 100000 });
    expect(r).toEqual({ sellingCosts: 6000, totalCosts: 117000, profit: -17000, roiPct: -15.32 });
  });

  it("earns nothing from a rental that is always empty", () => {
    const r = rentalCashFlow({
      price: 100000, monthlyRent: 1000, vacancyPct: 100, taxesMonthly: 100, insuranceMonthly: 50, maintenancePct: 5,
      managementPct: 10, mortgageMonthly: 200, downPayment: 20000, closingCosts: 4000,
    });
    // Expenses are 150 + 15% of 1000 = 300. (-300 - 200) x 12 = -6000, over 24000.
    expect(r).toEqual({
      effectiveRent: 0, operatingExpenses: 300, noi: -300, monthlyCashFlow: -500, annualCashFlow: -6000,
      capRatePct: -3.6, cashOnCashPct: -25,
    });
  });

  it("pays a loan of one year back in 12 payments", () => {
    // 12000 at 12% a year is 1% a month: 12000 x 0.01 / (1 - 1.01^-12) = 1066.19.
    expect(loanPayment(12000, 12, 1)).toBe(1066.19);
  });
});

describe("invalid input", () => {
  const offer = { arv: 100000, repairs: 1000, rulePct: 70, closingCosts: 1000 };
  it.each([{ arv: -1 }, { arv: NaN }, { repairs: -1 }, { closingCosts: -1 }, { rulePct: -1 }])(
    "is refused by the maximum offer: %p",
    (wrong) => {
      expect(() => maxAllowableOffer({ ...offer, ...wrong })).toThrow(RangeError);
    }
  );

  const flip = { purchase: 1000, repairs: 100, holdingMonths: 2, holdingMonthly: 10, sellingPct: 8, arv: 2000 };
  it.each([
    { purchase: -1 }, { repairs: -1 }, { holdingMonthly: -1 }, { arv: Infinity }, { holdingMonths: 1.5 },
    { holdingMonths: -1 }, { sellingPct: -1 }, { sellingPct: 101 },
  ])("is refused by the flip: %p", (wrong) => {
    expect(() => flipProfit({ ...flip, ...wrong })).toThrow(RangeError);
  });

  const rental = {
    price: 1000, monthlyRent: 100, vacancyPct: 5, taxesMonthly: 1, insuranceMonthly: 1, maintenancePct: 5,
    managementPct: 8, mortgageMonthly: 10, downPayment: 100, closingCosts: 10,
  };
  it.each([
    { price: -1 }, { monthlyRent: -1 }, { taxesMonthly: -1 }, { insuranceMonthly: -1 }, { mortgageMonthly: -1 },
    { downPayment: -1 }, { closingCosts: -1 }, { vacancyPct: -1 }, { maintenancePct: 101 }, { managementPct: 101 },
  ])("is refused by the rental: %p", (wrong) => {
    expect(() => rentalCashFlow({ ...rental, ...wrong })).toThrow(RangeError);
  });

  it("is refused by the loan when the length is not a number", () => {
    expect(() => loanPayment(1000, 7, NaN)).toThrow(RangeError);
    expect(() => loanPayment(1000, 7, Infinity)).toThrow(RangeError);
  });
});
