import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Admin Dashboard | Super Clasico Arena',
  description:
    'Manage arena reservations, slot schedules, and customer bookings for Super Clasico Arena.',
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[#070b12] text-slate-100 selection:bg-emerald-500 selection:text-white">
      {children}
    </div>
  );
}

