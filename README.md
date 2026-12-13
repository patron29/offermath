# OfferMath

Free real-estate deal calculators plus the paid **Investor Offer Toolkit**.

## What it is

- **Maximum Offer (70% Rule)** — ARV × rule %, minus repairs and closing costs.
- **Flip Profit** — profit after repairs, holding months, and selling costs.
- **Rental Cash Flow** — monthly cash flow, cap rate, and cash-on-cash with vacancy baked in.

Free calculators earn search traffic. The **Investor Offer Toolkit ($29, one-time)**
monetizes it: deal analyzer workbook, repair estimator, offer letters, rental
underwriting worksheet, and a due-diligence checklist, sold through Stripe Checkout.
Email signups are stored server-side in `.data/subscribers.jsonl` (gitignored).

## Run it

```bash
npm install
cp .env.example .env.local   # optional; the app runs without
npm run dev                  # http://localhost:3000
npm test && npm run lint && npm run build
```

Without `STRIPE_SECRET_KEY`, checkout returns a clear "opens at launch"
message and the email list becomes the call to action.
