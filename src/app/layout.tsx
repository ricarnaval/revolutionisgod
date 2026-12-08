import type { Metadata } from "next";
import { Permanent_Marker, Outfit, Inter } from "next/font/google";
import "./globals.css";

const marker = Permanent_Marker({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-marker",
  display: "swap",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: {
    default: "Revolution is GOD — Fiestas, quedadas y comunidad de jóvenes cristiana",
    template: "%s | Revolution is GOD",
  },
  description:
    "Fiestas, conciertos, quedadas y experiencias diferentes para jóvenes. Una forma nueva de vivir la fe en comunidad, siempre con Jesús en el centro.",
  openGraph: {
    title: "Revolution is GOD",
    description:
      "Fiestas, quedadas, nuevas amistades y experiencias diferentes. Siempre con Jesús en el centro.",
    type: "website",
    locale: "es_ES",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${marker.variable} ${outfit.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-night">{children}</body>
    </html>
  );
}
