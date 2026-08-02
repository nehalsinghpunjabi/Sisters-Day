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

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-playfair',
  display: 'swap',
});

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

const caveat = Caveat({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-caveat',
  display: 'swap',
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
});

const courier = Courier_Prime({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-courier',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'The Receipt She Never Got',
  description:
    'Some debts can never be repaid. But they deserve to be remembered. A thank you, for my sister.',
  openGraph: {
    title: 'The Receipt She Never Got',
    description:
      'Some debts can never be repaid. But they deserve to be remembered.',
    type: 'website',
  },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: '#09090B',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  viewportFit: 'cover',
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
