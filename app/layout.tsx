import type { Metadata } from "next";
import { Inter, Outfit } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ScholarAI — AI Research Assistant",
  description:
    "Your intelligent research companion. Upload documents, draft chapters with AI, find citations, and analyze questionnaire data — all in one platform.",
  keywords: ["research assistant", "AI writing", "citations", "academic", "data analysis"],
  openGraph: {
    title: "ScholarAI — AI Research Assistant",
    description: "Your intelligent research companion for students and academics.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${outfit.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
