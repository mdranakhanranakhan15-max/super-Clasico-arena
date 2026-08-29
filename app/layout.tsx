import type { Metadata } from 'next';
import './globals.css';
import { BookingProvider } from '@/context/BookingContext';

export const metadata: Metadata = {
  title: 'Super Clasico Arena | Multi-Sports Turf & Pro Arena',
  description: 'Book world-class FIFA standard football turf, professional cricket pitch, BWF badminton court, and Olympic-style swimming pool at Super Clasico Arena.',
  keywords: 'turf booking, sports arena, football turf, box cricket, badminton court, swimming pool, sports venue booking',
  authors: [{ name: 'Super Clasico Arena' }],
  openGraph: {
    title: 'Super Clasico Arena | Multi-Sports Turf & Pro Arena',
    description: 'Book world-class FIFA standard football turf, professional cricket pitch, BWF badminton court, and Olympic-style swimming pool at Super Clasico Arena.',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://super-clasico-arena.vercel.app',
    siteName: 'Super Clasico Arena',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Super Clasico Arena | Multi-Sports Turf & Pro Arena',
    description: 'Book world-class FIFA standard football turf, professional cricket pitch, BWF badminton court, and Olympic-style swimming pool at Super Clasico Arena.',
  },
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased min-h-screen bg-arena-dark text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-white">
        <BookingProvider>
          {children}
        </BookingProvider>
      </body>
    </html>
  );
}

