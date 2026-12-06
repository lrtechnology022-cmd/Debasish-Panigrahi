import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Oriya, Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({ subsets: ["latin"], weight: ["600", "700", "800"], variable: "--f-display" });
const inter = Inter({ subsets: ["latin"], variable: "--f-body" });
const odia = Noto_Sans_Oriya({ subsets: ["oriya"], weight: ["400", "600", "700"], variable: "--f-odia" });

export const metadata: Metadata = {
  metadataBase: new URL(process.env.SITE_URL || "https://debasishpanigrahi.in"),
  title: { default: "Debasish Panigrahi – Official Website", template: "%s · Debasish Panigrahi" },
  description:
    "Debasish Panigrahi – social worker from Odisha, founder of True Kind Foundation. Serving people, empowering youth, building communities.",
  openGraph: {
    title: "Debasish Panigrahi – Official Website",
    description: "Serving people · Empowering youth · Building communities",
    images: ["/hero.jpg"],
    type: "website",
    locale: "en_IN",
  },
};

export const viewport: Viewport = { themeColor: "#071a52", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${poppins.variable} ${inter.variable} ${odia.variable}`}>
      <body>{children}</body>
    </html>
  );
}
