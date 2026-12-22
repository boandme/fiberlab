import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import "./globals.css";

export const metadata: Metadata = {
  title: "FiberLab: design an air-filter material from the fibres up",
  description: "Single-fibre filtration theory and a fan operating-point solver: design fibrous filter media and see the clean air it delivers to a room.",
};
export const viewport: Viewport = { themeColor: "#5b3fd6", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 bg-white px-3 py-2 rounded z-50">Skip to content</a>
        <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
          <nav aria-label="Main" className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="flex shrink-0 items-center gap-2 text-lg font-semibold tracking-tight"><Logo />FiberLab</Link>
            <ul className="flex items-center gap-0.5 text-sm sm:gap-1 sm:text-[15px]">
              {[["/media", "Media"], ["/system", "Air cleaner"], ["/method", "Method"]].map(([h, l]) => (
                <li key={h}><Link className="rounded-md px-2 py-1.5 hover:bg-brand-soft sm:px-3" href={h}>{l}</Link></li>
              ))}
            </ul>
          </nav>
        </header>
        <main id="main" className="flex-1">{children}</main>
        <footer className="border-t border-line bg-white">
          <div className="mx-auto max-w-7xl space-y-1 px-4 py-6 text-sm text-muted">
            <p>FiberLab is a design and teaching model of mechanical particle capture. It is not a certification of any filter or air cleaner.</p>
            <p>During smoke events, follow local air quality guidance. Never block a fan&apos;s motor cooling or leave a DIY cleaner running unattended.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
