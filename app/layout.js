import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata = {
  title: "Coupure App · Coupures d'eau et de courant à Nouakchott",
  description:
    "Signalez une coupure d'eau ou d'électricité dans votre quartier et voyez en direct où sont les coupures à Nouakchott.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="min-h-dvh font-sans">
        <header className="border-b border-edge bg-surface">
          <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-3 px-4 sm:h-16 sm:px-8">
            <div className="flex items-center gap-2.5">
              <img src="/icon.svg" alt="" width="28" height="28" />
              <span className="text-lg font-extrabold tracking-[-0.045em]">
                Coupure App
              </span>
            </div>
            <span className="rounded-full border border-edge bg-paper px-3 py-1.5 text-sm font-semibold text-ink-2">
              Nouakchott
            </span>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 pt-4 pb-12 sm:px-8 sm:pt-7">{children}</main>
      </body>
    </html>
  );
}
