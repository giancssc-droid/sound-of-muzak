import type { Metadata, Viewport } from "next";
import { Geist_Mono, Instrument_Serif, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: ["400"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  themeColor: "#000000",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://muzak.gianspinali.com"),
  alternates: {
    canonical: "/",
  },
  title: "Muzak · Curaduría musical por Gian Spinali",
  description:
    "Contra la música de fondo. Discos elegidos a mano cada mes por Gian Spinali.",
  openGraph: {
    title: "Muzak · Curaduría musical por Gian Spinali",
    description:
      "Contra la música de fondo. Discos elegidos a mano cada mes por Gian Spinali.",
    url: "https://muzak.gianspinali.com",
    siteName: "Sound of Muzak",
    locale: "es_ES",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Muzak · Curaduría musical por Gian Spinali",
    description:
      "Contra la música de fondo. Discos elegidos a mano cada mes por Gian Spinali.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="es"
      className={`${inter.variable} ${instrumentSerif.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-[var(--bg-base)] text-[var(--text-primary)] font-sans overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}
