import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Link from "next/link";
import { siteUrl } from "@/lib/site-url";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-body",
  subsets: ["latin"],
  axes: ["wdth"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  // "./" resolves to each page's own path.
  alternates: { canonical: "./" },
  title: {
    default: "OfferMath: Real Estate Deal Calculators",
    template: "%s | OfferMath",
  },
  description:
    "Free real-estate deal calculators: maximum allowable offer, flip profit, and rental cash flow with cap rate and cash-on-cash. Plus the Investor Offer Toolkit.",
  openGraph: {
    title: "OfferMath: Real Estate Deal Calculators",
    description:
      "Know your max offer, true flip profit, and rental cash flow before you sign another contract.",
    type: "website",
  },
};

const NAV = [
  { href: "/calculators", label: "Calculators" },
  { href: "/calculators/rental-cash-flow", label: "Rentals" },
  { href: "/toolkit", label: "Toolkit" },
];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={archivo.variable}>
      <body className="flex min-h-dvh flex-col bg-white text-ink antialiased">
        <header className="bg-field text-on-field">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-4 py-2">
            <Link href="/" className="font-display flex min-h-11 items-center text-[1.375rem] sm:text-2xl">
              OfferMath
            </Link>
            <nav aria-label="Main" className="flex gap-x-4 text-base sm:gap-x-7 sm:text-[1.0625rem]">
              <NavLinks />
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <div className="wrap flex flex-wrap items-center justify-between gap-x-8 gap-y-2 py-8">
            <p>OfferMath: run the numbers before you offer.</p>
            <nav aria-label="Footer" className="flex gap-x-4 text-base sm:gap-x-7 sm:text-[1.0625rem]">
              <NavLinks />
            </nav>
          </div>
        </footer>
      </body>
    </html>
  );
}

function NavLinks() {
  return NAV.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      className="flex min-h-11 items-center font-medium underline-offset-4 hover:underline"
    >
      {item.label}
    </Link>
  ));
}
