'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Booking,
  BookingStatus,
  PaymentMethod,
  PaymentPercentage,
  PaymentStatus,
  SportType,
} from '@/lib/types';
import {
  INITIAL_BOOKINGS,
  getSlotPrice,
  getPitchGroupKey,
  isActiveBookingStatus,
  isSlotInPast,
  computePaymentAmounts,
  isValidPaymentPercentage,
} from '@/lib/data';

export interface SlotLockInfo {
  sport: string;
  status: 'pending' | 'approved';
}

interface BookingContextType {
  bookings: Booking[];
  isLoading: boolean;
  error: string | null;
  addBooking: (data: {
    name: string;
    phone: string;
    email?: string;
    sport: SportType;
    date: string;
    timeSlot: string;
    durationHours?: number;
    totalPrice?: number;
    advanceAmount?: number;
    paymentPercentage?: PaymentPercentage;
    paidAmount?: number;
    dueAmount?: number;
    paymentStatus?: PaymentStatus;
    paymentMethod: PaymentMethod;
    transactionId: string;
    status?: BookingStatus;
    isManualBooking?: boolean;
    notes?: string;
  }) => Promise<{ success: boolean; booking?: Booking; error?: string }>;
  toggleBookingStatus: (id: string) => Promise<{ success: boolean; error?: string }>;
  updateStatus: (id: string, status: BookingStatus) => Promise<{ success: boolean; error?: string }>;
  removeBooking: (id: string) => Promise<{ success: boolean; error?: string }>;
  refreshBookings: () => Promise<void>;
  isSlotBooked: (date: string, sport: SportType, timeSlot: string) => boolean;
  getSlotConflict: (date: string, sport: SportType, timeSlot: string) => SportType | null;
  getSlotLockInfo: (date: string, sport: SportType, timeSlot: string) => SlotLockInfo | null;
  getBookedSlots: (date: string, sport: SportType) => string[];
  selectedSportForBooking: SportType | null;
  setSelectedSportForBooking: (sport: SportType | null) => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'super_clasico_bookings_v4';

export const BookingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedSportForBooking, setSelectedSportForBooking] = useState<SportType | null>(null);

  // Load from API & fallback to LocalStorage
  const fetchBookings = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch('/api/bookings', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.bookings)) {
          setBookings(data.bookings);
          if (typeof window !== 'undefined') {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data.bookings));
          }
          return;
        }
      }
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) {
          try {
            setBookings(JSON.parse(saved));
          } catch (e) {
            console.error(e);
          }
        }
      }
    } catch (err) {
      console.warn('API fetch failed, using local storage:', err);
      if (typeof window !== 'undefined') {
        const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
        if (saved) {
          try {
            setBookings(JSON.parse(saved));
          } catch (e) {
            console.error(e);
          }
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  // Sync to local storage
  useEffect(() => {
    if (typeof window !== 'undefined' && bookings.length > 0) {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(bookings));
    }
  }, [bookings]);

  // Shared-pitch aware lock checker: BOTH 'pending' AND 'approved' bookings in the same pitchGroupKey lock a slot
  const getSlotLockInfo = useCallback(
    (date: string, sport: SportType, timeSlot: string): SlotLockInfo | null => {
      const targetKey = getPitchGroupKey(sport);
      const cleanDate = (date || '').trim();
      const normSlot = (timeSlot || '').trim().replace(/\s+/g, ' ').toLowerCase();

      let pendingMatch: SlotLockInfo | null = null;
      for (const b of bookings) {
        if (!isActiveBookingStatus(b.status)) continue;
        if ((b.date || '').trim() !== cleanDate) continue;
        const bSlotNorm = (b.timeSlot || '').trim().replace(/\s+/g, ' ').toLowerCase();
        if (bSlotNorm !== normSlot) continue;
        if (getPitchGroupKey(b.sport) !== targetKey) continue;

        const normalizedStatus: 'pending' | 'approved' =
          String(b.status).trim().toLowerCase() === 'approved' ? 'approved' : 'pending';
        if (normalizedStatus === 'approved') {
          return { sport: b.sport, status: 'approved' };
        }
        if (!pendingMatch) {
          pendingMatch = { sport: b.sport, status: 'pending' };
        }
      }
      return pendingMatch;
    },
    [bookings]
  );

  const getSlotConflict = useCallback(
    (date: string, sport: SportType, timeSlot: string): SportType | null => {
      const lock = getSlotLockInfo(date, sport, timeSlot);
      return lock ? (lock.sport as SportType) : null;
    },
    [getSlotLockInfo]
  );

  const isSlotBooked = useCallback(
    (date: string, sport: SportType, timeSlot: string): boolean => {
      return getSlotLockInfo(date, sport, timeSlot) !== null;
    },
    [getSlotLockInfo]
  );

  const getBookedSlots = useCallback(
    (date: string, sport: SportType): string[] => {
      const targetKey = getPitchGroupKey(sport);
      const cleanDate = (date || '').trim();
      return Array.from(
        new Set(
          bookings
            .filter(
              (b) =>
                (b.date || '').trim() === cleanDate &&
                getPitchGroupKey(b.sport) === targetKey &&
                isActiveBookingStatus(b.status)
            )
            .map((b) => b.timeSlot)
        )
      );
    },
    [bookings]
  );

  const addBooking = async (data: {
    name: string;
    phone: string;
    email?: string;
    sport: SportType;
    date: string;
    timeSlot: string;
    durationHours?: number;
    totalPrice?: number;
    advanceAmount?: number;
    paymentPercentage?: PaymentPercentage;
    paidAmount?: number;
    dueAmount?: number;
    paymentStatus?: PaymentStatus;
    paymentMethod: PaymentMethod;
    transactionId: string;
    status?: BookingStatus;
    isManualBooking?: boolean;
    notes?: string;
  }) => {
    // Strictly block past dates and already-started time slots (Bangladesh Time / Asia/Dhaka)
    if (isSlotInPast(data.date, data.timeSlot)) {
      return {
        success: false,
        error: 'Cannot book a past date or a time slot that has already started.',
      };
    }

    // BOTH 'pending' and 'approved' bookings on the same shared pitch group lock the slot
    const conflictingLock = getSlotLockInfo(data.date, data.sport, data.timeSlot);
    if (conflictingLock) {
      return {
        success: false,
        error:
          'This time slot is already booked or pending approval on this pitch. Please choose another slot.',
      };
    }

    if (!data.isManualBooking && data.paymentMethod !== 'Cash' && (!data.transactionId || !data.transactionId.trim())) {
      return {
        success: false,
        error: 'Transaction ID (TrxID) is required.',
      };
    }

    try {
      const total = data.totalPrice || getSlotPrice(data.sport, data.timeSlot);
      const resolvedPct: PaymentPercentage = isValidPaymentPercentage(data.paymentPercentage)
        ? data.paymentPercentage
        : data.paymentStatus === 'Paid in Full (100%)'
        ? 100
        : data.paymentStatus === 'Advance Paid (30%)'
        ? 30
        : 50;
      const calc = computePaymentAmounts(total, resolvedPct);
      const bookingStatus: BookingStatus = data.status || 'pending';

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          transactionId: (data.transactionId || '').trim(),
          totalPrice: calc.totalPrice,
          advanceAmount: calc.paidAmount,
          paymentPercentage: calc.paymentPercentage,
          paidAmount: calc.paidAmount,
          dueAmount: calc.dueAmount,
          paymentStatus: calc.paymentStatus,
          status: bookingStatus,
          isManualBooking: Boolean(data.isManualBooking),
        }),
      });

      const resData = await res.json();

      if (res.ok && resData.success && resData.booking) {
        setBookings((prev) => [resData.booking, ...prev]);
        return { success: true, booking: resData.booking };
      }

      if (res.status === 409) {
        fetchBookings();
      }

      return {
        success: false,
        error: resData.error || resData.message || 'Failed to submit booking. Please try again.',
      };
    } catch (err: any) {
      console.error('Error adding booking:', err);
      // Network fallback local save with pending status
      const total = data.totalPrice || getSlotPrice(data.sport, data.timeSlot);
      const resolvedPct: PaymentPercentage = isValidPaymentPercentage(data.paymentPercentage)
        ? data.paymentPercentage
        : data.paymentStatus === 'Paid in Full (100%)'
        ? 100
        : data.paymentStatus === 'Advance Paid (30%)'
        ? 30
        : 50;
      const calc = computePaymentAmounts(total, resolvedPct);
      const fallbackBooking: Booking = {
        id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim(),
        sport: data.sport,
        date: data.date,
        timeSlot: data.timeSlot,
        durationHours: data.durationHours || 1,
        totalPrice: calc.totalPrice,
        advanceAmount: calc.paidAmount,
        paymentPercentage: calc.paymentPercentage,
        paidAmount: calc.paidAmount,
        dueAmount: calc.dueAmount,
        paymentStatus: calc.paymentStatus,
        paymentMethod: data.paymentMethod,
        transactionId: data.transactionId.trim(),
        notes: data.notes,
        status: data.status || 'pending',
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [fallbackBooking, ...prev]);
      return { success: true, booking: fallbackBooking };
    }
  };

  const updateStatus = async (
    id: string,
    status: BookingStatus
  ): Promise<{ success: boolean; error?: string }> => {
    const previousBookings = bookings;
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );

    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });

      const resData = await res.json().catch(() => ({}));

      if (!res.ok) {
        setBookings(previousBookings);
        return {
          success: false,
          error: resData.message || 'Failed to update booking status.',
        };
      }

      if (resData.booking) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, ...resData.booking } : b))
        );
      }
      return { success: true };
    } catch (err: any) {
      console.error('Failed to update status on server:', err);
      setBookings(previousBookings);
      return { success: false, error: err?.message || 'Network error while updating status.' };
    }
  };

  const toggleBookingStatus = async (id: string): Promise<{ success: boolean; error?: string }> => {
    const booking = bookings.find((b) => b.id === id);
    if (!booking) return { success: false, error: 'Booking not found' };
    const nextStatus: BookingStatus = booking.status === 'approved' ? 'pending' : 'approved';
    return updateStatus(id, nextStatus);
  };

  const removeBooking = async (id: string): Promise<{ success: boolean; error?: string }> => {
    const previous = bookings;
    setBookings((prev) => prev.filter((b) => b.id !== id));
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setBookings(previous);
        return { success: false, error: data.message || 'Failed to delete booking.' };
      }
      return { success: true };
    } catch (err: any) {
      console.error('Failed to delete on server:', err);
      setBookings(previous);
      return { success: false, error: err?.message || 'Network error while deleting booking.' };
    }
  };

  return (
    <BookingContext.Provider
      value={{
        bookings,
        isLoading,
        error,
        addBooking,
        toggleBookingStatus,
        updateStatus,
        removeBooking,
        refreshBookings: fetchBookings,
        isSlotBooked,
        getSlotConflict,
        getSlotLockInfo,
        getBookedSlots,
        selectedSportForBooking,
        setSelectedSportForBooking,
      }}
    >
      {children}
    </BookingContext.Provider>
  );
};

export const useBookings = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBookings must be used within a BookingProvider');
  }
  return context;
};
