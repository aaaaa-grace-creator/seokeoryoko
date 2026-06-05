import { Dongle, Geist_Mono } from "next/font/google";
import AppProviders from "@/components/AppProviders";
import SiteJsonLd from "@/components/SiteJsonLd";
import { rootMetadata } from "@/lib/site-seo";
import "./globals.css";

export const metadata = rootMetadata;

const dongle = Dongle({
  variable: "--font-dongle",
  subsets: ["latin"],
  weight: "400",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${dongle.variable} ${geistMono.variable} font-sans antialiased`}
      >
        <AppProviders>
          <SiteJsonLd />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
