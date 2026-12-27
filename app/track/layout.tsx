import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Track Booking | Super Clasico Arena',
  description:
    'Check your Super Clasico Arena slot booking status by Phone Number or Transaction ID and download your digital confirmation slip.',
};

export default function TrackLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
