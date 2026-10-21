import type { Metadata } from 'next';
import './globals.css';
import { BookingProvider } from '@/context/BookingContext';

export const metadata: Metadata = {
  title: 'PlayGrid - Smart Sports Arena Booking',
  description:
    'PlayGrid is the smart sports arena booking platform. Reserve FIFA standard football turf, professional cricket pitch, BWF badminton court, and Olympic-style swimming pool slots in seconds.',
  keywords: 'turf booking, sports arena, football turf, box cricket, badminton court, swimming pool, sports venue booking',
  authors: [{ name: 'PlayGrid' }],
  openGraph: {
    title: 'PlayGrid - Smart Sports Arena Booking',
    description:
      'PlayGrid is the smart sports arena booking platform. Reserve FIFA standard football turf, professional cricket pitch, BWF badminton court, and Olympic-style swimming pool slots in seconds.',
    url: process.env.NEXT_PUBLIC_APP_URL || 'https://playgrid.vercel.app',
    siteName: 'PlayGrid',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'PlayGrid - Smart Sports Arena Booking',
    description:
      'PlayGrid is the smart sports arena booking platform. Reserve FIFA standard football turf, professional cricket pitch, BWF badminton court, and Olympic-style swimming pool slots in seconds.',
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

