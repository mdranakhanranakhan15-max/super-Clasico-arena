import { Booking, BookingStatus, SportType } from './types';
import { INITIAL_BOOKINGS, getConflictingSports } from './data';

// In-Memory singleton store
declare global {
  // eslint-disable-next-line no-var
  var __SUPER_CLASICO_BOOKINGS__: Booking[] | undefined;
}

if (!global.__SUPER_CLASICO_BOOKINGS__) {
  global.__SUPER_CLASICO_BOOKINGS__ = [...INITIAL_BOOKINGS];
}

export function getBookings(): Booking[] {
  return global.__SUPER_CLASICO_BOOKINGS__ || [...INITIAL_BOOKINGS];
}

export function getBookingsByDateAndSport(date: string, sport: SportType): Booking[] {
  const current = getBookings();
  const conflictingSports = getConflictingSports(sport);
  return current.filter(
    (b) => b.date === date && conflictingSports.includes(b.sport) && b.status === 'approved'
  );
}

export function getBookedSlotsForDateAndSport(date: string, sport: SportType): string[] {
  const matching = getBookingsByDateAndSport(date, sport);
  return Array.from(new Set(matching.map((b) => b.timeSlot)));
}

export function createBooking(
  data: Omit<Booking, 'id' | 'createdAt' | 'status'> & {
    id?: string;
    status?: BookingStatus;
  }
): { success: boolean; booking?: Booking; error?: string } {
  const current = getBookings();
  const conflictingSports = getConflictingSports(data.sport);

  // Only approved bookings on the same pitch group block a slot from being booked
  const conflict = current.find(
    (b) =>
      b.date === data.date &&
      conflictingSports.includes(b.sport) &&
      b.timeSlot === data.timeSlot &&
      b.status === 'approved'
  );

  if (conflict) {
    return {
      success: false,
      error: `This pitch is already booked for ${conflict.sport} at this time slot.`,
    };
  }

  const newBooking: Booking = {
    ...data,
    id: data.id || `BK-${Math.floor(1000 + Math.random() * 9000)}`,
    status: data.status || 'pending',
    createdAt: new Date().toISOString(),
  };

  global.__SUPER_CLASICO_BOOKINGS__ = [newBooking, ...current];
  return { success: true, booking: newBooking };
}

export function updateBookingStatus(id: string, status: BookingStatus): Booking | null {
  const current = getBookings();
  const index = current.findIndex((b) => b.id === id);
  if (index === -1) return null;

  const updated: Booking = {
    ...current[index],
    status,
  };

  current[index] = updated;
  global.__SUPER_CLASICO_BOOKINGS__ = [...current];
  return updated;
}

export function deleteBooking(id: string): boolean {
  const current = getBookings();
  const initialLength = current.length;
  global.__SUPER_CLASICO_BOOKINGS__ = current.filter((b) => b.id !== id);
  return global.__SUPER_CLASICO_BOOKINGS__.length < initialLength;
}

export function resetBookings(): Booking[] {
  global.__SUPER_CLASICO_BOOKINGS__ = [...INITIAL_BOOKINGS];
  return global.__SUPER_CLASICO_BOOKINGS__;
}
