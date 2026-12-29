import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import { Header } from "@/components/Header";
import { NewsletterPrompt } from "@/components/NewsletterPrompt";
import { PostHogProvider } from "@/components/PostHogProvider";
import { SiteFooter } from "@/components/SiteFooter";
import { SponsorBar } from "@/components/SponsorBar";
import { SITE } from "@/lib/makers";
import { themeInitScript } from "@/lib/theme";
import "./globals.css";

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://veredero.com"),
  title: {
    default: "Veredero — Independent Bike & Gear Directory",
    template: "%s · Veredero",
  },
  description: SITE.description,
  applicationName: SITE.name,
  keywords: [
    "independent bike makers",
    "gravel bikes",
    "touring bikes",
    "bikepacking bags",
    "bicycle gear directory",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE.url,
    siteName: SITE.name,
    title: "Veredero — Independent Bike & Gear Directory",
    description: SITE.description,
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Veredero — Independent Bike & Gear Makers",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Veredero — Independent Bike & Gear Directory",
    description: SITE.description,
    images: [
      {
        url: "/twitter-image.png",
        width: 1200,
        height: 630,
        alt: "Veredero — Independent Bike & Gear Makers",
      },
    ],
  },
  alternates: {
    canonical: "/",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${ibmPlexMono.variable} ${inter.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <PostHogProvider>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:bg-paper-raised focus:px-3 focus:py-2"
          >
            Skip to content
          </a>
          <Header />
          <main id="main" className="flex-1">
            {children}
          </main>
          <SponsorBar />
          <SiteFooter />
          <NewsletterPrompt />
        </PostHogProvider>
      </body>
    </html>
  );
}
