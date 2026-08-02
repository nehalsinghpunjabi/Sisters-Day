import type { Metadata, Viewport } from 'next';
import {
  Playfair_Display,
  Cormorant_Garamond,
  Inter,
  Caveat,
  Courier_Prime,
  Cutive_Mono,
} from 'next/font/google';
import './globals.css';

/*
 * Only the two faces used by the first act are preloaded. The rest are needed
 * a minute or more into the piece, so they're fetched when they're first
 * wanted rather than competing with the opening for bandwidth.
 */

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
  preload: false,
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-caveat',
  display: 'swap',
  preload: false,
});

/**
 * The receipt face. Cutive Mono is a typewriter mono with uneven, slightly
 * blotted strokes — much closer to real thermal-printer output than a clean
 * monospace. Courier Prime sits behind it to cover glyphs Cutive lacks (the
 * infinity sign, chiefly) without a visible change in texture.
 */
const cutive = Cutive_Mono({
  subsets: ['latin'],
  weight: ['400'],
  variable: '--font-cutive',
  display: 'swap',
  preload: false,
});

const courier = Courier_Prime({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-courier',
  display: 'swap',
  preload: false,
});

const TITLE = 'The Receipt She Never Got';
const DESCRIPTION =
  'Some debts can never be repaid. But they deserve to be remembered. An interactive thank you, for my sister.';

/**
 * Absolute URLs for social cards. Vercel exposes the deployment host at build
 * time; the localhost fallback keeps `next build` working anywhere.
 */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL
  ? `https://${process.env.NEXT_PUBLIC_SITE_URL.replace(/^https?:\/\//, '')}`
  : process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: TITLE,
  description: DESCRIPTION,
  applicationName: TITLE,
  authors: [{ name: 'Nehal' }],
  keywords: [
    'sister',
    'thank you',
    'interactive story',
    'Sister’s Day',
    'letter',
  ],
  openGraph: {
    type: 'website',
    url: '/',
    siteName: TITLE,
    title: TITLE,
    description: DESCRIPTION,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: TITLE,
    description: DESCRIPTION,
  },
  appleWebApp: {
    capable: true,
    title: TITLE,
    statusBarStyle: 'black-translucent',
  },
  // Stops iOS Safari turning receipt numbers into phone links.
  formatDetection: { telephone: false, address: false, email: false },
  alternates: { canonical: '/' },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  // Deliberately no maximumScale or userScalable: pinch-zoom must keep
  // working. Double-tap zoom is handled with touch-action instead.
  viewportFit: 'cover',
  themeColor: '#09090B',
  colorScheme: 'dark',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${cormorant.variable} ${inter.variable} ${caveat.variable} ${cutive.variable} ${courier.variable}`}
    >
      <body className="bg-ink-bg font-sans antialiased">{children}</body>
    </html>
  );
}
