'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { Booking, BookingStatus, PaymentMethod, PaymentStatus, SportType } from '@/lib/types';
import { INITIAL_BOOKINGS } from '@/lib/data';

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
    paymentStatus?: PaymentStatus;
    paymentMethod?: PaymentMethod;
    transactionId?: string;
    notes?: string;
  }) => Promise<{ success: boolean; booking?: Booking; error?: string }>;
  toggleBookingStatus: (id: string) => Promise<boolean>;
  updateStatus: (id: string, status: BookingStatus) => Promise<boolean>;
  removeBooking: (id: string) => Promise<boolean>;
  refreshBookings: () => Promise<void>;
  isSlotBooked: (date: string, sport: SportType, timeSlot: string) => boolean;
  getBookedSlots: (date: string, sport: SportType) => string[];
  selectedSportForBooking: SportType | null;
  setSelectedSportForBooking: (sport: SportType | null) => void;
}

const BookingContext = createContext<BookingContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'super_clasico_bookings_v2';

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

  // Real-time slot status checker
  const isSlotBooked = useCallback(
    (date: string, sport: SportType, timeSlot: string): boolean => {
      return bookings.some(
        (b) =>
          b.date === date &&
          b.sport === sport &&
          b.timeSlot === timeSlot &&
          b.status !== 'Cancelled'
      );
    },
    [bookings]
  );

  const getBookedSlots = useCallback(
    (date: string, sport: SportType): string[] => {
      return bookings
        .filter((b) => b.date === date && b.sport === sport && b.status !== 'Cancelled')
        .map((b) => b.timeSlot);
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
    paymentStatus?: PaymentStatus;
    paymentMethod?: PaymentMethod;
    transactionId?: string;
    notes?: string;
  }) => {
    // Check locally first to prevent double booking
    if (isSlotBooked(data.date, data.sport, data.timeSlot)) {
      return {
        success: false,
        error: `Slot "${data.timeSlot}" on ${data.date} is already reserved for ${data.sport}.`,
      };
    }

    try {
      const total = data.totalPrice || 50;
      const advance = data.advanceAmount !== undefined ? data.advanceAmount : total * 0.5;

      const optimisticBooking: Booking = {
        id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim(),
        sport: data.sport,
        date: data.date,
        timeSlot: data.timeSlot,
        durationHours: data.durationHours || 1,
        totalPrice: total,
        advanceAmount: advance,
        paymentStatus: data.paymentStatus || 'Advance Paid (50%)',
        paymentMethod: data.paymentMethod || 'bKash',
        transactionId: data.transactionId || `TXN-BK-${Math.floor(10000 + Math.random() * 90000)}`,
        notes: data.notes,
        status: 'Approved',
        createdAt: new Date().toISOString(),
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          advanceAmount: advance,
          totalPrice: total,
          paymentStatus: data.paymentStatus || 'Advance Paid (50%)',
        }),
      });

      if (res.ok) {
        const resData = await res.json();
        if (resData.success && resData.booking) {
          setBookings((prev) => [resData.booking, ...prev]);
          return { success: true, booking: resData.booking };
        } else {
          return { success: false, error: resData.message || 'Slot already booked' };
        }
      }

      if (res.status === 409) {
        const resData = await res.json();
        return { success: false, error: resData.message || 'Slot already reserved' };
      }

      // Optimistic save
      setBookings((prev) => [optimisticBooking, ...prev]);
      return { success: true, booking: optimisticBooking };
    } catch (err: any) {
      console.error('Error adding booking:', err);
      // Fallback local save
      const total = data.totalPrice || 50;
      const advance = data.advanceAmount !== undefined ? data.advanceAmount : total * 0.5;
      const fallbackBooking: Booking = {
        id: `BK-${Math.floor(1000 + Math.random() * 9000)}`,
        name: data.name.trim(),
        phone: data.phone.trim(),
        email: data.email?.trim(),
        sport: data.sport,
        date: data.date,
        timeSlot: data.timeSlot,
        durationHours: data.durationHours || 1,
        totalPrice: total,
        advanceAmount: advance,
        paymentStatus: data.paymentStatus || 'Advance Paid (50%)',
        paymentMethod: data.paymentMethod || 'bKash',
        transactionId: data.transactionId || `TXN-BK-${Math.floor(10000 + Math.random() * 90000)}`,
        notes: data.notes,
        status: 'Approved',
        createdAt: new Date().toISOString(),
      };
      setBookings((prev) => [fallbackBooking, ...prev]);
      return { success: true, booking: fallbackBooking };
    }
  };

  const updateStatus = async (id: string, status: BookingStatus): Promise<boolean> => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status } : b))
    );

    try {
      const res = await fetch('/api/bookings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, status }),
      });
      return res.ok;
    } catch (err) {
      console.error('Failed to update status on server:', err);
      return true;
    }
  };

  const toggleBookingStatus = async (id: string): Promise<boolean> => {
    const booking = bookings.find((b) => b.id === id);
    if (!booking) return false;
    const nextStatus: BookingStatus = booking.status === 'Approved' ? 'Pending' : 'Approved';
    return updateStatus(id, nextStatus);
  };

  const removeBooking = async (id: string): Promise<boolean> => {
    setBookings((prev) => prev.filter((b) => b.id !== id));
    try {
      const res = await fetch(`/api/bookings?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      return res.ok;
    } catch (err) {
      console.error('Failed to delete on server:', err);
      return true;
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
