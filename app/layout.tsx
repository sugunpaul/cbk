import type { Metadata, Viewport } from "next";
import { Anek_Telugu, Marcellus, Tiro_Telugu } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const display = Marcellus({ weight: "400", subsets: ["latin"], variable: "--font-display" });
const telugu = Tiro_Telugu({ weight: "400", subsets: ["telugu", "latin"], variable: "--font-telugu" });
const body = Anek_Telugu({ subsets: ["telugu", "latin"], variable: "--font-body" });

export const metadata: Metadata = {
  title: { default: "Your 2027 Bible promise card | Chitti Bible Kathalu", template: "%s | Chitti Bible Kathalu" },
  description: "Begin 2027 with a Bible promise in Telugu and English, on a card that carries your name.",
};

export const viewport: Viewport = { themeColor: "#0b2534", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${telugu.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
