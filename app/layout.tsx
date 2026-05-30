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
  title: "Thesis — Intelligent Research Workspace",
  description:
    "Your advanced research companion. Upload documents, draft content with smart suggestions, find citations, and analyze questionnaire data — all in one platform.",
  keywords: ["research assistant", "writing companion", "citations", "academic", "data analysis"],
  openGraph: {
    title: "Thesis — Intelligent Research Workspace",
    description: "Your advanced research companion for students and academics.",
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
