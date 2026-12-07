import type { Metadata } from "next";
import { Geist_Mono, Inter_Tight } from "next/font/google";
import { Footer } from "@/components/site/Footer";
import { Nav } from "@/components/site/Nav";
import { SmoothScroll } from "@/components/site/SmoothScroll";
import "./globals.css";

// Inter Tight stands in for Suisse Intl (Atlas Motion); Geist Mono carries labels and data.
const sans = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"] });
const mono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Chrome3d — Learn additive manufacturing", template: "%s — Chrome3d" },
  description:
    "Chrome3d teaches the craft of 3D printing. Video courses on FDM, resin, metal AM, design for additive and finishing.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <SmoothScroll />
        <Nav />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
