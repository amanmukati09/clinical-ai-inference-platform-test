import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Using Inter: The standard font for high-legibility clinical interfaces
const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Clinical AI Inference Platform",
  description: "Readmission Risk Triage and Care Coordination",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={inter.className}>{children}</body>
    </html>
  );
}