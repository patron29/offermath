# OfferMath

Free real-estate deal calculators plus the paid **Investor Offer Toolkit**.

## What it is

- **Maximum Offer (70% Rule)** — ARV × rule %, minus repairs and closing costs.
- **Flip Profit** — profit after repairs, holding months, and selling costs.
- **Rental Cash Flow** — monthly cash flow, cap rate, and cash-on-cash with the mortgage payment and vacancy worked in.

Free calculators earn search traffic. The **Investor Offer Toolkit ($29, one-time)**
monetizes it: deal analyzer workbook, repair estimator, offer letters, rental
underwriting worksheet, and a due-diligence checklist, sold through Stripe Checkout.

## Run it

```bash
npm install
cp .env.example .env.local   # optional; the app runs without
npm run dev                  # http://localhost:3000
npm test && npm run lint && NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run build
npm run test:coverage        # every test, and fails when coverage drops (CI runs this)
```

## Settings

All settings are environment variables; [`.env.example`](.env.example) lists
the names. Pages are built ahead of time, so **redeploy after changing one**.

**Site address.** On Vercel nothing is needed: the build uses the address
Vercel provides. Anywhere else, set `NEXT_PUBLIC_SITE_URL`; a production build
without an address stops with an error.

**Email sign-ups.** Without a store the form is hidden, so nobody is told they
are on a list that does not exist. To open sign-ups on Vercel:

1. Add an Upstash Redis database to the project (Vercel dashboard → Storage).
   It should set `KV_REST_API_URL` and `KV_REST_API_TOKEN`; if the names differ,
   add these two by hand with the REST address and token.
2. Set `SUBSCRIBER_STORE=redis` and redeploy.

Sign-ups are in the hash `offermath:subscribers`; read them in the Upstash console
with `HGETALL offermath:subscribers`. In development they go to
`.data/subscribers.jsonl` (gitignored).

**Selling the Toolkit.** The page says "Not on sale yet" and checkout refuses
until all five of these are set:

| Name | What it is |
| --- | --- |
| `TOOLKIT_DOWNLOAD_URL` | `https://` link to the finished product file |
| `STRIPE_SECRET_KEY` | Stripe API key |
| `STRIPE_WEBHOOK_SECRET` | Signing secret of the webhook below |
| `RESEND_API_KEY` | [Resend](https://resend.com) key, for the delivery email |
| `EMAIL_FROM` | Sender, such as `Name <hello@your-domain>`, on a domain verified in Resend |

In Stripe, add a webhook to `https://<site>/api/stripe/webhook` for
`checkout.session.completed` and `checkout.session.async_payment_succeeded`.
After payment the buyer sees the link on the order page and gets it by email;
if the email fails, Stripe calls the webhook again. Orders carry the product id
`investor-offer-toolkit`, so one Stripe account can serve several sites. The download link is
the same for every buyer. Try it with Stripe test keys before going live.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). AI coding assistants start at
[`SKILLS.md`](SKILLS.md); their rules are in [`.skills/`](.skills/README.md).
