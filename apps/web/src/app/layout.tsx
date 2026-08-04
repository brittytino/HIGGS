import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    template: "%s | HIGGS",
    default: "HIGGS — Holistic Intelligence Genome Generation System",
  },
  description:
    "Holistic Intelligence Genome Generation System - A multimodal AI architecture for constructing dynamic Professional Genomes from heterogeneous professional evidence.",
  keywords: ["capability intelligence", "AI", "career", "skills", "knowledge graph"],
  openGraph: {
    title: "HIGGS — Holistic Intelligence Genome Generation System",
    description:
      "A multimodal AI architecture for constructing dynamic Professional Genomes from heterogeneous professional evidence.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={`${inter.variable} ${jetbrainsMono.variable}`}>
      <body suppressHydrationWarning className="font-sans antialiased">{children}</body>
    </html>
  );
}
