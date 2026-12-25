import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { cond, mono, sans } from "./fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "FiberLab: design an air-filter material from the fibres up",
  description: "Single-fibre filtration theory and a fan operating-point solver: design fibrous filter media and see the clean air it delivers to a room.",
};
export const viewport: Viewport = { themeColor: "#1b2124", width: "device-width", initialScale: 1 };

const NAV = [["/system", "Air cleaner"], ["/media", "Filter media"], ["/method", "Method"]];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${cond.variable} ${mono.variable}`}>
      <body className="flex min-h-screen flex-col">
        <a href="#main" className="sr-only z-50 bg-sheet px-3 py-2 focus:not-sr-only focus:absolute focus:left-2 focus:top-2">Skip to content</a>
        <header className="border-b-2 border-ink bg-sheet">
          <nav aria-label="Main" className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="cond flex shrink-0 items-center gap-2 text-xl font-bold"><Logo />FiberLab</Link>
            <ul className="flex items-center text-[15px]">
              {NAV.map(([h, l]) => (
                <li key={h}><Link className="block px-3 py-2 underline-offset-4 hover:underline hover:decoration-2" href={h}>{l}</Link></li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer className="border-t border-rule bg-sheet">
          <div className="mx-auto grid max-w-7xl gap-2 px-4 py-6 text-sm text-muted md:grid-cols-2 md:gap-8">
            <p>FiberLab is a design and teaching model of mechanical particle capture. It is not a certification of any filter or air cleaner.</p>
            <p>During smoke events, follow local air quality guidance. Never block a fan&apos;s motor cooling or leave a DIY cleaner running unattended.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
