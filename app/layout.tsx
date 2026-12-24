import type { Metadata, Viewport } from "next";
import { Inter, Playfair_Display, Caveat, Cormorant_Garamond } from "next/font/google";
import { siteConfig } from "@/lib/config";
import { PwaProvider } from "@/components/pwa/PwaProvider";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat" });
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
const siteOrigin =
  process.env.GITHUB_PAGES === "true"
    ? "https://stevensingh007.github.io/Love_u_bella"
    : "https://foryou-alwaysbella.vercel.app";
const ogImageUrl = `${siteOrigin}/og-preview.jpg`;

export const metadata: Metadata = {
  title: siteConfig.meta.siteTitle,
  description: siteConfig.meta.siteDescription,
  applicationName: "Connected Always",
  manifest: `${basePath}/manifest.webmanifest`,
  openGraph: {
    title: siteConfig.meta.siteTitle,
    description: siteConfig.meta.siteDescription,
    url: siteOrigin,
    siteName: siteConfig.meta.siteTitle,
    type: "website",
    images: [
      {
        url: ogImageUrl,
        width: 1200,
        height: 675,
        alt: siteConfig.meta.siteTitle,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.meta.siteTitle,
    description: siteConfig.meta.siteDescription,
    images: [ogImageUrl],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Connected Always",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: `${basePath}/icons/icon-192.png`, sizes: "192x192", type: "image/png" },
      { url: `${basePath}/icons/icon-512.png`, sizes: "512x512", type: "image/png" },
      { url: `${basePath}/icons/icon.svg`, type: "image/svg+xml" },
    ],
    apple: [
      { url: `${basePath}/icons/apple-touch-icon.png`, sizes: "180x180", type: "image/png" },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#04030f" },
    { media: "(prefers-color-scheme: light)", color: "#04030f" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang={siteConfig.meta.language} className={`bg-[#04030f] ${inter.variable} ${playfair.variable} ${caveat.variable} ${cormorant.variable}`}>
      <head>
        <style
          dangerouslySetInnerHTML={{
            __html: `
              @font-face {
                font-family: 'Atelier Femme';
                src: url('${basePath}/fonts/AtelierFemmeSerif.woff2') format('woff2');
                font-weight: 400;
                font-style: normal;
                font-display: swap;
              }
              @font-face {
                font-family: 'Atelier Femme';
                src: url('${basePath}/fonts/AtelierFemmeItalic.woff2') format('woff2');
                font-weight: 400;
                font-style: italic;
                font-display: swap;
              }
              @font-face {
                font-family: 'Atelier Femme Script';
                src: url('${basePath}/fonts/AtelierFemmeScript.woff2') format('woff2');
                font-weight: 400;
                font-style: normal;
                font-display: swap;
              }
            `,
          }}
        />
      </head>
      <body className="bg-midnight text-white antialiased">
        {children}
        <PwaProvider />
      </body>
    </html>
  );
}
