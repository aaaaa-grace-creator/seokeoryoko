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
      <head>
        <meta name="google-site-verification" content="_kKZB3-PU3g28jys4KafYwCMFAY-vnQIzp9MGOkCEGw" />
        <meta name="keywords" content="일본, 여행, 서코료코, 도쿄여행, seokeoryoko" />
      </head>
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
