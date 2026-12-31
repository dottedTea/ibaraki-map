import type { Metadata, Viewport } from "next";
import { Noto_Sans_JP, Yuji_Syuku } from "next/font/google";
import { ViewportLock } from "@/components/ViewportLock";
import { getSafeExternalUrl } from "@/lib/url";
import "./globals.css";

const notoSansJP = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  display: "swap",
});

const yujiSyuku = Yuji_Syuku({
  variable: "--font-yuji-syuku",
  weight: "400",
  display: "swap",
});

const SITE_TITLE = "さしまっぷ | 茨城県の観光スポット紹介マップ";
const SITE_DESCRIPTION =
  "茨城ご当地VTuber「茶芝間ティー（さしまてぃー）」による、茨城県の観光スポット紹介マップです。";

const getMetadataBase = (): URL | undefined => {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  if (!siteUrl) {
    return undefined;
  }
  const safeUrl = getSafeExternalUrl(siteUrl);
  return safeUrl ? new URL(safeUrl) : undefined;
};

export const metadata: Metadata = {
  metadataBase: getMetadataBase(),
  title: SITE_TITLE,
  description: SITE_DESCRIPTION,
  keywords: [
    "茨城",
    "茨城県",
    "観光",
    "観光スポット",
    "マップ",
    "さしまっぷ",
    "茶芝間ティー",
    "いばらき観光マイスター",
  ],
  authors: [{ name: "茶芝間ティー" }],
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "256x256" }],
    apple: [{ url: "/icon.png", type: "image/png", sizes: "256x256" }],
  },
  openGraph: {
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    type: "website",
    locale: "ja_JP",
    siteName: "さしまっぷ",
    images: [
      {
        url: "/about.png",
        width: 1280,
        height: 720,
        alt: "さしまっぷ by 茶芝間ティー",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: ["/about.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${notoSansJP.variable} ${yujiSyuku.variable} antialiased`}
      >
        <ViewportLock />
        {children}
      </body>
    </html>
  );
}
