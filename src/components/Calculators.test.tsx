import { renderToStaticMarkup } from "react-dom/server";
import { OfferCalculator, RentalCalculator } from "./Calculators";

// The numbers a visitor typed, on top of the starting values.
let typed: Record<string, number> = {};
jest.mock("@/components/use-numbers", () => ({
  useNumbers: (start: Record<string, number>) => ({
    values: { ...start, ...typed },
    set: () => () => {},
    share: { fragment: "", changed: false, reset: () => {} },
  }),
}));

function textOf(calculator: React.ReactElement, numbers: Record<string, number>) {
  typed = numbers;
  return renderToStaticMarkup(calculator).replace(/<[^>]*>/g, " ").replace(/\s+/g, " ");
}

describe("offer calculator", () => {
  it("does not price an offer at 70% when the rule is 0%", () => {
    expect(textOf(<OfferCalculator />, { rule: 0 })).toContain("Enter valid numbers");
  });

  it("uses the 70% rule while the field is empty", () => {
    expect(textOf(<OfferCalculator />, { rule: NaN })).toContain("Maximum offer $165,000");
  });
});

describe("rental calculator", () => {
  it("does not work out a 30-year mortgage when the loan length is 0", () => {
    expect(textOf(<RentalCalculator />, { loanYears: 0 })).toContain("Enter valid numbers");
  });

  it("needs no loan length when there is no loan", () => {
    const text = textOf(<RentalCalculator />, { price: 250000, down: 250000, loanYears: 0 });
    expect(text).toContain("Mortgage $0");
  });
});
