import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

const GA_ID = "G-DRCXHT1929";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.hevalnergiz.com"),
  alternates: { canonical: "/" },
  title: "Heval Nergiz",
  description:
    "Software developer at Saga, Information Engineering student at TUM. Based in Heilbronn, Germany.",
  authors: [{ name: "Heval Nergiz", url: "https://hevalnergiz.com" }],
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", type: "image/png" },
    ],
    apple: "/favicon.png",
  },
  openGraph: {
    title: "Heval Nergiz",
    description:
      "Software developer at Saga, Information Engineering student at TUM. Based in Heilbronn, Germany.",
    url: "https://www.hevalnergiz.com",
    siteName: "Heval Nergiz",
    type: "website",
    images: [{ url: "/og-name.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["/og-name.png"] },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b2659",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&family=IBM+Plex+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400;1,6..72,500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        {children}
        <Analytics />
        {process.env.VERCEL_ENV === "production" && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
            <Script id="gtag">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${GA_ID}");`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
