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
        <header className="border-b border-edge">
          <div className="mx-auto flex h-14 max-w-5xl items-center gap-2.5 px-4">
            <img src="/icon.svg" alt="" width="24" height="24" />
            <span className="text-[17px] font-extrabold tracking-[-0.02em]">
              Coupure App
            </span>
            <span className="ml-1 text-sm text-ink-3">Nouakchott</span>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 pt-8 pb-16">{children}</main>
      </body>
    </html>
  );
}
