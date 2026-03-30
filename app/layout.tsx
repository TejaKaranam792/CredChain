import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata: Metadata = {
  title: "TrustLayer — CIBIL Score for Web3 Wallets",
  description:
    "Instantly check any Ethereum wallet's trust score. TrustLayer analyzes on-chain behavior to produce a 0–1000 reputation score — the credit score for Web3.",
  keywords: ["web3", "wallet score", "trust score", "ethereum", "defi", "reputation", "credit score"],
  authors: [{ name: "TrustLayer" }],
  openGraph: {
    title: "TrustLayer — CIBIL Score for Web3 Wallets",
    description: "Check any wallet's trust score instantly. Powered by on-chain data.",
    type: "website",
    siteName: "TrustLayer",
  },
  twitter: {
    card: "summary_large_image",
    title: "TrustLayer — CIBIL Score for Web3 Wallets",
    description: "Check any wallet's trust score instantly. Powered by on-chain data.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
