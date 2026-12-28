import { resolveBookingPaymentBreakdown } from '@/lib/data';
import { Booking, SportType } from '@/lib/types';

export type NotifiableBooking = Omit<
  Partial<Booking>,
  'createdAt' | 'dueCollectedAt' | 'sport'
> & {
  sport?: SportType | string;
  facilityName?: string;
  timeSlots?: string[];
  createdAt?: string | Date;
  dueCollectedAt?: string | Date;
};

const NTFY_TIMEOUT_MS = 5000;
const ADMIN_PORTAL_URL = 'https://admin.superclasicoarena.com';

function formatBDT(amount: number): string {
  return `৳${Math.max(0, Math.round(amount)).toLocaleString('en-US')}`;
}

/**
 * Sends an instant push notification via ntfy.sh whenever a new booking is saved.
 * Silently skips if NTFY_TOPIC is not set, and never throws so customer bookings cannot fail.
 */
export async function sendBookingNotification(
  booking: NotifiableBooking
): Promise<void> {
  const topic = process.env.NTFY_TOPIC?.trim();
  if (!topic) {
    return;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), NTFY_TIMEOUT_MS);

  try {
    const facilityName = String(
      booking.sport || booking.facilityName || 'Sports Arena'
    )
      .replace(/[\r\n]+/g, ' ')
      .trim();

    const customerName = String(booking.name || 'Guest').trim();
    const customerPhone = String(booking.phone || 'N/A').trim();
    const date = String(booking.date || 'N/A').trim();

    const slotDisplay =
      Array.isArray(booking.timeSlots) && booking.timeSlots.length > 0
        ? booking.timeSlots.join(', ')
        : String(booking.timeSlot || 'N/A').trim();

    const durationHours = Number(booking.durationHours) || 1;
    const durationLabel = `${durationHours} ${durationHours === 1 ? 'hr' : 'hrs'}`;

    const payment = resolveBookingPaymentBreakdown({
      totalPrice: booking.totalPrice,
      advanceAmount: booking.advanceAmount,
      paymentPercentage: booking.paymentPercentage,
      paidAmount: booking.paidAmount,
      dueAmount: booking.dueAmount,
      paymentStatus: booking.paymentStatus,
      sport: booking.sport as SportType | undefined,
      timeSlot: booking.timeSlot,
    });
    const pctBadge = payment.isFullPaid
      ? '100% Full Paid'
      : `${payment.percentage}% Advance`;

    const paymentMethod = String(booking.paymentMethod || 'N/A').trim();
    const transactionId = String(booking.transactionId || '').trim();

    const lines: string[] = [
      ...(booking.id ? [`Booking ID: ${booking.id}`] : []),
      `Customer: ${customerName} (${customerPhone})`,
      `Facility: ${facilityName}`,
      `Schedule: ${date} | ${slotDisplay} (${durationLabel})`,
      `Total: ${formatBDT(payment.total)} | Paid: ${formatBDT(payment.paid)} (${pctBadge}) | Due: ${formatBDT(payment.due)}`,
      transactionId
        ? `Payment: ${paymentMethod} | TrxID: ${transactionId}`
        : `Payment: ${paymentMethod}`,
    ];

    const url = `https://ntfy.sh/${encodeURIComponent(topic)}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Title: `New Booking: ${facilityName}`,
        Priority: 'high',
        Tags: 'soccer,moneybag',
        Click: ADMIN_PORTAL_URL,
        'Content-Type': 'text/plain; charset=utf-8',
      },
      body: lines.join('\n'),
      signal: controller.signal,
    });

    if (!response.ok) {
      console.error(
        `ntfy.sh notification returned HTTP ${response.status} ${response.statusText}`
      );
    }
  } catch (error: any) {
    console.error(
      'Failed to send ntfy.sh booking notification (booking still saved):',
      error?.message || error
    );
  } finally {
    clearTimeout(timeoutId);
  }
}
