/** @jest-environment jsdom */
import { fireEvent, render, screen } from "@testing-library/react";
import { FlipCalculator, OfferCalculator, RentalCalculator } from "./Calculators";

// These tests type into the real fields and use the real address.
// Calculators.test.tsx covers single cases with the numbers put in directly.

beforeEach(() => {
  // The numbers live in the address, so each test starts from a clean one.
  window.history.replaceState(null, "", "/");
});

function type(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

/** The amount shown beside a name in the answer. Fields share some of the names. */
function amount(name: string) {
  const line = screen.getByText(name, { ignore: "label" }).parentElement!;
  return line.textContent!.replace(name, "");
}

const shown = (text: string | RegExp) => screen.queryByText(text, { ignore: "label" }) !== null;

describe("OfferCalculator", () => {
  it("shows the offer for the starting numbers and where the rest goes", () => {
    render(<OfferCalculator />);
    // 70% of 300000 = 210000, less 40000 and 5000 = 165000. The other 30% is 90000.
    expect(amount("Maximum offer")).toBe("$165,000");
    expect(amount("Your offer")).toBe("$165,000");
    expect(amount("Repairs")).toBe("$40,000");
    expect(amount("Closing costs")).toBe("$5,000");
    expect(amount("Kept back by the rule")).toBe("$90,000");
    expect(amount("All-in at max offer")).toBe("$210,000");
    expect(amount("Discounted ARV")).toBe("$210,000");
  });

  it("follows every field", () => {
    render(<OfferCalculator />);
    type("After-repair value (ARV)", "200000");
    type("Repair estimate", "30000");
    type("Rule", "75");
    type("Closing costs", "4000");
    // 75% of 200000 = 150000, less 34000 = 116000.
    expect(amount("Maximum offer")).toBe("$116,000");
    expect(amount("Kept back by the rule")).toBe("$50,000");
  });

  it("never discounts by a rule over 100%", () => {
    render(<OfferCalculator />);
    type("Rule", "120");
    // 300000 - 45000.
    expect(amount("Maximum offer")).toBe("$255,000");
  });

  it("offers nothing, and says why, when the repairs eat the margin", () => {
    render(<OfferCalculator />);
    type("Repair estimate", "250000");
    expect(amount("Maximum offer")).toBe("$0");
    expect(shown(/^At this rule the deal cannot work\./)).toBe(true);
    expect(amount("All-in at max offer")).toBe("$255,000");
    expect(shown("Your offer")).toBe(false);
  });

  it("still splits a deal that leaves an offer of exactly zero", () => {
    render(<OfferCalculator />);
    type("Repair estimate", "205000");
    expect(amount("Your offer")).toBe("$0");
    expect(shown(/^At this rule the deal cannot work\./)).toBe(false);
  });

  it("counts emptied amounts as zero", () => {
    render(<OfferCalculator />);
    type("Repair estimate", "");
    type("Closing costs", "");
    expect(amount("Maximum offer")).toBe("$210,000");
    expect(amount("Repairs")).toBe("$0");
    expect(amount("Closing costs")).toBe("$0");
    type("After-repair value (ARV)", "");
    expect(amount("Maximum offer")).toBe("$0");
    expect(amount("Kept back by the rule")).toBe("$0");
  });

  it("asks for valid numbers below zero", () => {
    render(<OfferCalculator />);
    type("Repair estimate", "-1");
    expect(shown("Enter valid numbers to price the offer.")).toBe(true);
    expect(shown("Maximum offer")).toBe(false);
  });

  it("opens with the numbers of a shared link and can start over", () => {
    window.history.replaceState(null, "", "/#arv=100000&repairs=10000&rule=70&closing=0");
    render(<OfferCalculator />);
    expect(amount("Maximum offer")).toBe("$60,000");
    fireEvent.click(screen.getByRole("button", { name: "Start over" }));
    expect(amount("Maximum offer")).toBe("$165,000");
    expect(window.location.hash).toBe("");
  });
});

describe("FlipCalculator", () => {
  it("shows the profit for the starting numbers", () => {
    render(<FlipCalculator />);
    // Selling is 8% of 260000 = 20800. Cash in is 150000 + 40000 + 6 x 1200 = 197200.
    // 260000 - 218000 = 42000, and 42000 / 197200 = 21.3%.
    expect(screen.getAllByRole("status")[0].textContent).toBe("Profit$42,000");
    expect(amount("Purchase")).toBe("$150,000");
    expect(amount("Repairs and holding")).toBe("$47,200");
    expect(amount("Selling costs")).toBe("$20,800");
    expect(amount("Total costs")).toBe("$218,000");
    expect(amount("Return on cash in")).toBe("21.3%");
  });

  it("calls a loss a loss", () => {
    render(<FlipCalculator />);
    type("Sale price (ARV)", "200000");
    // 200000 - 197200 - 16000 = -13200, and -13200 / 197200 = -6.69%.
    expect(amount("Loss")).toBe("-$13,200");
    expect(shown("The costs are higher than the sale price.")).toBe(true);
    expect(shown("Profit")).toBe(false);
    expect(amount("Return on cash in")).toBe("-6.69%");
  });

  it("does not call a flip that breaks even a loss", () => {
    render(<FlipCalculator />);
    // 260000 - 20800 - 47200 = 192000.
    type("Purchase price", "192000");
    expect(screen.getAllByRole("status")[0].textContent).toBe("Profit$0");
    expect(shown("The costs are higher than the sale price.")).toBe(false);
  });

  it("counts whole months, and none when the field is empty or below zero", () => {
    render(<FlipCalculator />);
    type("Holding months", "2.9");
    expect(amount("Repairs and holding")).toBe("$42,400");
    type("Holding months", "");
    expect(amount("Repairs and holding")).toBe("$40,000");
    type("Holding months", "-3");
    expect(amount("Repairs and holding")).toBe("$40,000");
  });

  it("keeps the selling costs between 0% and 100%", () => {
    render(<FlipCalculator />);
    type("Selling costs", "150");
    expect(amount("Selling costs")).toBe("$260,000");
    type("Selling costs", "-5");
    expect(amount("Selling costs")).toBe("$0");
  });

  it("has no return when no cash went in", () => {
    render(<FlipCalculator />);
    type("Purchase price", "");
    type("Repairs", "");
    type("Holding cost per month", "");
    // 260000 less 8%.
    expect(screen.getAllByText("$239,200")).toHaveLength(2);
    expect(amount("Return on cash in")).toBe("\u2014");
  });

  it("counts an empty sale price as zero and asks for valid numbers below zero", () => {
    render(<FlipCalculator />);
    type("Selling costs", "");
    type("Sale price (ARV)", "");
    expect(amount("Loss")).toBe("-$197,200");
    type("Sale price (ARV)", "-1");
    expect(shown("Enter valid numbers to run the flip.")).toBe(true);
  });
});

describe("RentalCalculator", () => {
  it("shows the cash flow for the starting numbers", () => {
    render(<RentalCalculator />);
    // Loan 250000 - 62500 = 187500. At 7% over 30 years 100000 costs 665.30 a month: 1247.44.
    // Rent 2000 less 5% = 1900. Expenses 250 + 100 + 13% of 2000 = 610. 1900 - 610 = 1290.
    // 1290 - 1247.44 = 42.56 a month, 510.72 a year.
    expect(amount("Cash flow per month")).toBe("$43");
    expect(amount("Mortgage")).toBe("$1,247");
    expect(amount("Operating expenses")).toBe("$610");
    expect(amount("Vacancy")).toBe("$100");
    expect(amount("Loan amount")).toBe("$187,500");
    expect(amount("Cash flow per year")).toBe("$511");
    // 1290 x 12 / 250000, and 510.72 / (62500 + 5000).
    expect(amount("Cap rate")).toBe("6.19%");
    expect(amount("Cash-on-cash")).toBe("0.76%");
    expect(amount("Net operating income per month")).toBe("$1,290");
    expect(shown("The rent does not cover the costs and the mortgage.")).toBe(false);
  });

  it("states what it assumes", () => {
    render(<RentalCalculator />);
    expect(
      shown("Assumes 5% of rent for maintenance, 8% for management, and $5,000 closing costs added to your cash in.")
    ).toBe(true);
  });

  it("warns when the rent does not cover the costs", () => {
    render(<RentalCalculator />);
    type("Monthly rent", "1500");
    // 1425 - (350 + 195) = 880, less 1247.44 = -367.44.
    expect(amount("Cash flow per month")).toBe("-$367");
    expect(shown("The rent does not cover the costs and the mortgage.")).toBe(true);
    expect(shown("Cash flow")).toBe(false);
  });

  it("does not warn when the rent covers the costs exactly", () => {
    render(<RentalCalculator />);
    type("Down payment", "250000");
    // 1900 - 260 - 100 = 1540.
    type("Taxes per month", "1540");
    expect(amount("Cash flow per month")).toBe("$0");
    expect(amount("Cash flow")).toBe("$0");
    expect(shown("The rent does not cover the costs and the mortgage.")).toBe(false);
  });

  it("follows the loan's rate and length", () => {
    render(<RentalCalculator />);
    type("Interest rate", "0");
    // 187500 / 360 = 520.83.
    expect(amount("Mortgage")).toBe("$521");
    type("Interest rate", "7");
    type("Loan length", "15");
    // 100000 at 7% over 15 years costs 898.83 a month.
    expect(amount("Mortgage")).toBe("$1,685");
    type("Loan length", "");
    expect(amount("Mortgage")).toBe("$1,247");
    type("Interest rate", "");
    expect(amount("Mortgage")).toBe("$521");
  });

  it("has no loan when the down payment is the price or more", () => {
    render(<RentalCalculator />);
    type("Down payment", "300000");
    expect(amount("Loan amount")).toBe("$0");
    expect(amount("Mortgage")).toBe("$0");
    // 1290 x 12 = 15480, over 305000.
    expect(amount("Cash-on-cash")).toBe("5.08%");
  });

  it("borrows the whole price when the down payment is empty", () => {
    render(<RentalCalculator />);
    type("Down payment", "");
    expect(amount("Loan amount")).toBe("$250,000");
    // 665.30 x 2.5 = 1663.26. (1290 - 1663.26) x 12 = -4479.12, over the 5000 closing costs.
    expect(amount("Cash-on-cash")).toBe("-89.58%");
  });

  it("keeps the vacancy between 0% and 100%", () => {
    render(<RentalCalculator />);
    type("Vacancy", "120");
    expect(amount("Vacancy")).toBe("$2,000");
    type("Vacancy", "-5");
    expect(amount("Vacancy")).toBe("$0");
    type("Vacancy", "");
    expect(amount("Net operating income per month")).toBe("$1,390");
  });

  it("counts emptied amounts as zero, and has no cap rate without a price", () => {
    render(<RentalCalculator />);
    type("Taxes per month", "");
    type("Insurance per month", "");
    // 1900 - 260.
    expect(amount("Net operating income per month")).toBe("$1,640");
    type("Purchase price", "");
    expect(amount("Cap rate")).toBe("\u2014");
    type("Monthly rent", "");
    expect(amount("Cash flow per month")).toBe("$0");
    expect(amount("Vacancy")).toBe("$0");
  });

  it("asks for valid numbers below zero", () => {
    render(<RentalCalculator />);
    type("Interest rate", "-1");
    expect(shown("Enter valid numbers to run the rental.")).toBe(true);
  });
});
