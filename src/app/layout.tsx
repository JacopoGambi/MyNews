import type { Metadata } from 'next';
import { IBM_Plex_Sans, IBM_Plex_Mono } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';

const plexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-plex-sans',
  display: 'swap',
});

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'My News',
  description: 'Aggregatore di notizie finanziarie e geopolitiche per decisioni di portafoglio informate. Dati di mercato in tempo reale, notizie da fonti attendibili.',
  keywords: ['finanza', 'mercati', 'notizie', 'trading', 'investimenti', 'geopolitica', 'economia'],
  openGraph: {
    title: 'My News — Decisioni informate, ogni giorno',
    description: 'Aggregatore di notizie finanziarie e geopolitiche per decisioni di portafoglio.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="it" className={`${plexSans.variable} ${plexMono.variable} dark`}>
      <body className="antialiased bg-bg text-fg font-sans">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
