'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Clock,
  User,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
  Flame,
  Trophy,
  Target,
  Zap,
  Waves,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Info,
  Check,
  Lock,
  Calendar as CalendarIcon,
  CreditCard,
} from 'lucide-react';
import { useBookings, SlotLockInfo } from '@/context/BookingContext';
import { Booking, PaymentPercentage, SportType } from '@/lib/types';
import {
  FACILITIES,
  getTimeSlotsForSport,
  getSlotPrice,
  formatPriceForSport,
  getSharedPitchLabel,
  getBangladeshTodayDateStr,
  isSlotInPast,
  isActiveBookingStatus,
  getPitchGroupKey,
  computePaymentAmounts,
  VALID_PAYMENT_PERCENTAGES,
} from '@/lib/data';
import CalendarPicker from './CalendarPicker';
import PaymentModal from './PaymentModal';

export default function BookingSection() {
  const {
    bookings,
    selectedSportForBooking,
    setSelectedSportForBooking,
    getSlotLockInfo,
    refreshBookings,
  } = useBookings();

  // Live slot locks fetched from the API (BOTH 'pending' AND 'approved' bookings across shared pitchGroup)
  const [apiBookedSlots, setApiBookedSlots] = useState<string[] | null>(null);
  const [apiSlotLocks, setApiSlotLocks] = useState<Record<string, SlotLockInfo> | null>(null);

  // Form State (default to today's Bangladesh date)
  const [sport, setSport] = useState<SportType>('Football Turf');
  const [date, setDate] = useState<string>(() => getBangladeshTodayDateStr());
  const [timeSlot, setTimeSlot] = useState<string>('');
  const [nowTick, setNowTick] = useState<number>(() => Date.now());
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [paymentPercentage, setPaymentPercentage] = useState<PaymentPercentage>(100);

  // Payment Modal & Confirmation State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Sync with global selected sport if triggered from facilities section (ignore comingSoon facilities)
  useEffect(() => {
    if (selectedSportForBooking) {
      const target = FACILITIES.find((f) => f.name === selectedSportForBooking);
      if (!target?.comingSoon) {
        setSport(selectedSportForBooking);
      }
    }
  }, [selectedSportForBooking]);

  const selectedFacility = FACILITIES.find((f) => f.name === sport) || FACILITIES[0];
  const availableSlots = useMemo(() => getTimeSlotsForSport(sport), [sport]);

  // Calculate pricing for currently selected slot & payment percentage (30%, 50%, 100%)
  const rawSlotPrice = getSlotPrice(sport, timeSlot);
  const {
    totalPrice,
    paidAmount: payableNow,
    dueAmount: remainingDue,
  } = computePaymentAmounts(rawSlotPrice, paymentPercentage);

  // Map of active ('pending' + 'approved') bookings count per date for calendar indicator dots
  const bookedDatesCount = useMemo(() => {
    const counts: Record<string, number> = {};
    bookings.forEach((b) => {
      if (isActiveBookingStatus(b.status)) {
        counts[b.date] = (counts[b.date] || 0) + 1;
      }
    });
    return counts;
  }, [bookings]);

  // Fetch live slot locks ('pending' AND 'approved') from API with cache: 'no-store' when date or sport changes
  useEffect(() => {
    let cancelled = false;
    async function fetchAvailability() {
      if (!date || !sport) return;
      try {
        const res = await fetch(
          `/api/bookings?date=${encodeURIComponent(date)}&sport=${encodeURIComponent(sport)}&_t=${Date.now()}`,
          { cache: 'no-store' }
        );
        if (res.ok) {
          const data = await res.json();
          if (!cancelled && data.success && Array.isArray(data.bookedSlots)) {
            setApiBookedSlots(data.bookedSlots);
            if (data.slotLockMap && typeof data.slotLockMap === 'object') {
              setApiSlotLocks(data.slotLockMap);
            } else if (data.slotConflictMap && typeof data.slotConflictMap === 'object') {
              const converted: Record<string, SlotLockInfo> = {};
              for (const [k, v] of Object.entries(data.slotConflictMap)) {
                converted[k] = { sport: String(v), status: 'approved' };
              }
              setApiSlotLocks(converted);
            } else {
              setApiSlotLocks({});
            }
            return;
          }
        }
      } catch {
        // Fallback to BookingContext state
      }
      if (!cancelled) {
        setApiBookedSlots(null);
        setApiSlotLocks(null);
      }
    }
    fetchAvailability();
    return () => {
      cancelled = true;
    };
  }, [date, sport, bookings, nowTick]);

  // Refresh bookings on window focus so admin actions and new customer submissions reflect immediately
  useEffect(() => {
    const handleFocus = () => {
      refreshBookings();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refreshBookings]);

  // Returns lock info if a 'pending' OR 'approved' booking exists in the same normalized pitchGroupKey
  const getSlotLock = (slotTime: string): SlotLockInfo | null => {
    if (apiSlotLocks !== null) {
      if (apiSlotLocks[slotTime]) return apiSlotLocks[slotTime];
      const normSlot = slotTime.trim().replace(/\s+/g, ' ').toLowerCase();
      for (const [key, val] of Object.entries(apiSlotLocks)) {
        if (key.trim().replace(/\s+/g, ' ').toLowerCase() === normSlot) {
          return val;
        }
      }
    }
    if (apiBookedSlots !== null && apiBookedSlots.includes(slotTime)) {
      return { sport, status: 'pending' };
    }
    return getSlotLockInfo(date, sport, slotTime);
  };

  const checkSlotBooked = (slotTime: string): boolean => {
    return getSlotLock(slotTime) !== null;
  };

  // Keep Bangladesh clock & live availability synced every 30s
  useEffect(() => {
    const interval = setInterval(() => {
      setNowTick(Date.now());
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // When date, sport, or clock changes, reset timeSlot if it is no longer available, not in this sport's slots, or already passed
  useEffect(() => {
    if (
      timeSlot &&
      (!availableSlots.some((s) => s.time === timeSlot) ||
        checkSlotBooked(timeSlot) ||
        isSlotInPast(date, timeSlot, new Date(nowTick)))
    ) {
      setTimeSlot('');
    }
  }, [date, sport, timeSlot, availableSlots, apiBookedSlots, apiSlotLocks, getSlotLockInfo, nowTick]);

  const handleOpenCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (selectedFacility.comingSoon) {
      setFormError(`${selectedFacility.name} is coming soon and cannot be booked yet.`);
      return;
    }

    if (!name.trim()) {
      setFormError('Please enter your full name');
      return;
    }
    if (!phone.trim() || phone.trim().length < 7) {
      setFormError('Please enter a valid phone number');
      return;
    }
    if (!date) {
      setFormError('Please select a date from the calendar');
      return;
    }
    if (!timeSlot) {
      setFormError('Please pick an available time slot');
      return;
    }

    if (isSlotInPast(date, timeSlot)) {
      setFormError('Cannot book a past date or a time slot that has already started.');
      setTimeSlot('');
      return;
    }

    const lockInfo = getSlotLock(timeSlot);
    if (lockInfo) {
      setFormError(
        'This time slot is already booked or pending approval on this pitch. Please choose another slot.'
      );
      setTimeSlot('');
      return;
    }

    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = (_booking: Booking) => {
    setIsPaymentModalOpen(false);
    setConfirmedBooking(null);
    setTimeSlot('');
    setName('');
    setPhone('');
    setEmail('');
    setNotes('');
  };

  const handleResetForm = () => {
    setConfirmedBooking(null);
    setTimeSlot('');
    setName('');
    setPhone('');
    setEmail('');
    setNotes('');
  };

  const getSportIcon = (s: SportType) => {
    switch (s) {
      case 'Football Turf':
        return <Flame className="w-5 h-5" />;
      case 'Long Pitch Cricket':
        return <Trophy className="w-5 h-5" />;
      case 'Badminton Court':
        return <Zap className="w-5 h-5" />;
      case 'Short Pitch Cricket':
        return <Target className="w-5 h-5" />;
      case 'Swimming Pool':
        return <Waves className="w-5 h-5" />;
    }
  };

  return (
    <section id="booking-section" className="py-24 relative overflow-hidden">
      {/* Background Glow Elements */}
      <div className="absolute top-1/3 right-1/4 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[160px] pointer-events-none" />
      <div className="absolute bottom-10 left-10 w-[500px] h-[500px] bg-amber-500/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>REAL-TIME MULTI-MONTH RESERVATIONS</span>
          </div>
          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Interactive <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">Slot Booking</span>
          </h2>
          <p className="text-slate-300 text-base sm:text-lg">
            Select your sport, browse dates on our full monthly calendar, choose an available time slot, and lock your reservation with a 50% advance payment.
          </p>
        </div>

        {/* Main Content Area */}
        <div className="max-w-6xl mx-auto">
          <AnimatePresence mode="wait">
            {confirmedBooking ? (
              /* Pending Verification Receipt & Confirmation Screen */
              <motion.div
                key="confirmation"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-8 sm:p-12 rounded-3xl glass-panel border border-amber-500/40 text-center shadow-2xl relative overflow-hidden"
              >
                <div className="w-20 h-20 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-amber-500/20">
                  <Clock className="w-10 h-10" />
                </div>

                <span className="inline-block px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold uppercase tracking-wider mb-2">
                  Pending Admin Verification
                </span>

                <h3 className="text-2xl sm:text-4xl font-extrabold text-white mb-3">
                  Booking Submitted!
                </h3>
                <p className="text-emerald-300 font-semibold max-w-xl mx-auto text-sm sm:text-base mb-3">
                  Booking submitted! Your slot will be confirmed once the admin verifies your Transaction ID.
                </p>
                <p className="text-slate-400 max-w-lg mx-auto text-xs sm:text-sm mb-8">
                  Requested slot: <strong className="text-emerald-400">{confirmedBooking.sport}</strong> on <strong className="text-white">{confirmedBooking.date}</strong> at <strong className="text-amber-400">{confirmedBooking.timeSlot}</strong>.
                </p>

                {/* Receipt Card */}
                <div className="max-w-md mx-auto p-6 rounded-2xl bg-arena-dark/90 border border-white/10 text-left space-y-3 mb-8 text-sm">
                  <div className="flex justify-between items-center pb-3 border-b border-white/10">
                    <span className="text-slate-400">Booking Reference</span>
                    <span className="font-mono font-bold text-amber-400">{confirmedBooking.id}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Status</span>
                    <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30 text-amber-300 text-xs font-bold uppercase">
                      {confirmedBooking.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Customer Name</span>
                    <span className="font-semibold text-white">{confirmedBooking.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Contact Phone</span>
                    <span className="text-slate-200">{confirmedBooking.phone}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Sport Arena</span>
                    <span className="text-emerald-400 font-semibold">{confirmedBooking.sport}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Payment Method</span>
                    <span className="text-base font-bold text-emerald-400">
                      {confirmedBooking.paymentMethod} ({formatPriceForSport(confirmedBooking.sport, confirmedBooking.advanceAmount)})
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Due Balance at Venue</span>
                    <span className="text-base font-bold text-slate-300">
                      {formatPriceForSport(
                        confirmedBooking.sport,
                        Math.max(0, (confirmedBooking.totalPrice || 0) - (confirmedBooking.advanceAmount || 0))
                      )}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-white/10 text-xs">
                    <span className="text-slate-400">Transaction ID (TrxID)</span>
                    <span className="font-mono font-bold text-amber-300">{confirmedBooking.transactionId}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <a
                    href={`/track?q=${encodeURIComponent(confirmedBooking.transactionId)}`}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
                  >
                    Track Booking Status →
                  </a>
                  <button
                    onClick={handleResetForm}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white font-semibold text-sm transition-all cursor-pointer"
                  >
                    Book Another Game Slot
                  </button>
                </div>
              </motion.div>
            ) : (
              /* Interactive Booking Grid */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* Main Form (8 Columns) */}
                <div className="lg:col-span-8 p-6 sm:p-8 rounded-3xl glass-panel border border-white/10 shadow-2xl">
                  <form onSubmit={handleOpenCheckout} className="space-y-8">
                    {/* Step 1: Sport Selection */}
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center justify-between">
                        <span>1. Choose Sport Arena</span>
                        <span className="text-xs text-emerald-400 font-normal">FIFA & BWF Certified</span>
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        {FACILITIES.map((fac) => {
                          const isComingSoon = Boolean(fac.comingSoon);
                          const isSelected = !isComingSoon && sport === fac.name;
                          const sharedLabel = getSharedPitchLabel(fac.name);

                          if (isComingSoon) {
                            return (
                              <button
                                type="button"
                                key={fac.id}
                                disabled
                                title={`${fac.name} — Coming Soon`}
                                className="p-3.5 rounded-2xl border border-amber-500/25 bg-slate-900/60 text-left flex flex-col justify-between opacity-65 cursor-not-allowed"
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <div className="p-2 rounded-xl bg-white/5 text-slate-400">
                                    {getSportIcon(fac.name)}
                                  </div>
                                  <Lock className="w-4 h-4 text-amber-400 shrink-0" />
                                </div>
                                <div>
                                  <span className="block text-xs font-bold text-slate-300 leading-snug">
                                    {fac.name}
                                  </span>
                                  <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-300 mt-1">
                                    Coming Soon
                                  </span>
                                </div>
                              </button>
                            );
                          }

                          return (
                            <button
                              type="button"
                              key={fac.id}
                              onClick={() => {
                                setSport(fac.name);
                                setSelectedSportForBooking(fac.name);
                              }}
                              className={`p-3.5 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-950/80 border-emerald-400 shadow-xl shadow-emerald-500/20 ring-2 ring-emerald-400'
                                  : 'bg-arena-card/60 border-white/10 hover:border-white/20 hover:bg-white/[0.04]'
                              }`}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <div
                                  className={`p-2 rounded-xl ${
                                    isSelected
                                      ? 'bg-emerald-500 text-white'
                                      : 'bg-white/10 text-slate-300'
                                  }`}
                                >
                                  {getSportIcon(fac.name)}
                                </div>
                                {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                              </div>
                              <div>
                                <span className="block text-xs font-bold text-white leading-snug">
                                  {fac.name}
                                </span>
                                <span className="block text-[11px] text-amber-400 font-semibold mt-0.5">
                                  {fac.name === 'Football Turf' ||
                                  fac.name === 'Long Pitch Cricket' ||
                                  fac.name === 'Short Pitch Cricket' ||
                                  fac.name === 'Badminton Court'
                                    ? `From ৳${fac.pricePerHour.toLocaleString('en-US')}/hr`
                                    : `৳${fac.pricePerHour.toLocaleString('en-US')}/hr`}
                                </span>
                                {fac.name === 'Badminton Court' && (
                                  <span className="block text-[9px] text-cyan-300 font-bold mt-0.5 leading-tight">
                                    3 Games per Set • 1 Hour
                                  </span>
                                )}
                                {sharedLabel && (
                                  <span className="block text-[9px] text-slate-400 mt-0.5 truncate">
                                    {sharedLabel}
                                  </span>
                                )}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Step 2: Full Monthly Calendar */}
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider mb-3 flex items-center justify-between">
                        <span>2. Select Match Date</span>
                        <span className="text-xs text-slate-400">
                          Selected: <strong className="text-emerald-400">{date}</strong>
                        </span>
                      </label>

                      <CalendarPicker
                        selectedDate={date}
                        onSelectDate={(newDate) => setDate(newDate)}
                        bookedDatesCount={bookedDatesCount}
                      />
                    </div>

                    {/* Step 3: Dynamic Slot Selection & Real-Time Availability */}
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <label className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
                            3. Pick Available Time Slot
                          </label>
                          {sport === 'Badminton Court' && (
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-bold text-cyan-300">
                              3 Games per Set • 1 Hour
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="flex items-center gap-1 text-emerald-400">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Available
                          </span>
                          <span className="flex items-center gap-1 text-amber-400">
                            <span className="w-2 h-2 rounded-full bg-amber-500/80" /> Pending
                          </span>
                          <span className="flex items-center gap-1 text-slate-500">
                            <span className="w-2 h-2 rounded-full bg-rose-500/80" /> Booked
                          </span>
                          <span className="flex items-center gap-1 text-slate-500">
                            <span className="w-2 h-2 rounded-full bg-slate-600" /> Passed
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
                        {availableSlots.map((slot) => {
                          const lockInfo = getSlotLock(slot.time);
                          const isPassed = isSlotInPast(date, slot.time, new Date(nowTick));
                          const isSelected = timeSlot === slot.time;
                          const slotPrice = getSlotPrice(sport, slot.time);

                          if (isPassed) {
                            return (
                              <button
                                type="button"
                                key={slot.id}
                                disabled
                                className="p-3 rounded-xl border border-white/5 bg-slate-900/40 text-slate-500 text-left text-xs opacity-50 cursor-not-allowed flex items-center justify-between gap-2"
                                title="This time slot has already passed (Bangladesh Time)"
                              >
                                <div className="flex flex-col min-w-0">
                                  <span className="font-semibold text-slate-500 line-through truncate">
                                    {slot.time}
                                  </span>
                                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mt-0.5 truncate">
                                    Passed
                                  </span>
                                </div>
                                <Clock className="w-3.5 h-3.5 text-slate-600 shrink-0" />
                              </button>
                            );
                          }

                          if (lockInfo) {
                            const isPendingLock = lockInfo.status === 'pending';
                            const isCrossSportConflict =
                              getPitchGroupKey(lockInfo.sport) === getPitchGroupKey(sport) &&
                              lockInfo.sport.toLowerCase() !== sport.toLowerCase();

                            return (
                              <button
                                type="button"
                                key={slot.id}
                                disabled
                                className={`p-3 rounded-xl border text-left text-xs opacity-65 cursor-not-allowed flex items-center justify-between gap-2 ${
                                  isPendingLock
                                    ? 'border-amber-700/40 bg-amber-950/25 text-slate-400'
                                    : 'border-rose-900/40 bg-rose-950/20 text-slate-500'
                                }`}
                                title={
                                  isPendingLock
                                    ? `This pitch has a pending booking (${lockInfo.sport}) awaiting admin approval`
                                    : `This pitch is already booked for ${lockInfo.sport} at this time slot`
                                }
                              >
                                <div className="flex flex-col min-w-0">
                                  <span className="font-semibold text-slate-400 line-through truncate">
                                    {slot.time}
                                  </span>
                                  <span
                                    className={`text-[10px] font-bold mt-0.5 truncate ${
                                      isPendingLock ? 'text-amber-300' : 'text-rose-400'
                                    }`}
                                  >
                                    🔒{' '}
                                    {isPendingLock
                                      ? isCrossSportConflict
                                        ? `Pending (${lockInfo.sport})`
                                        : 'Pending / Locked'
                                      : isCrossSportConflict
                                      ? `Booked (${lockInfo.sport})`
                                      : 'Booked'}
                                  </span>
                                </div>
                                <Lock
                                  className={`w-3.5 h-3.5 shrink-0 ${
                                    isPendingLock ? 'text-amber-400' : 'text-rose-400'
                                  }`}
                                />
                              </button>
                            );
                          }

                          return (
                            <button
                              type="button"
                              key={slot.id}
                              onClick={() => setTimeSlot(slot.time)}
                              className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between gap-2 cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-950/90 border-emerald-400 text-white font-bold ring-2 ring-emerald-400 shadow-md'
                                  : 'bg-arena-card/60 border-white/10 text-slate-300 hover:border-emerald-500/40 hover:bg-white/5'
                              }`}
                            >
                              <div className="flex flex-col min-w-0">
                                <span className="font-semibold text-white truncate">{slot.time}</span>
                                <div className="flex items-center gap-1.5 mt-0.5">
                                  <span className="text-[11px] font-extrabold text-amber-400">
                                    {formatPriceForSport(sport, slotPrice)}
                                  </span>
                                  <span className="text-[10px] text-emerald-400/90 font-medium truncate">
                                    • {slot.category}
                                  </span>
                                </div>
                              </div>
                              {isSelected ? (
                                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                              ) : (
                                <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Step 4: Player Contact Information */}
                    <div>
                      <label className="block text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider mb-3">
                        4. Player Contact Information
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Full Name <span className="text-emerald-400">*</span>
                          </label>
                          <div className="relative">
                            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="text"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              placeholder=""
                              required
                              className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            WhatsApp / Phone Number <span className="text-emerald-400">*</span>
                          </label>
                          <div className="relative">
                            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="01XXXXXXXXX (Active WhatsApp Number)"
                              required
                              className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-500"
                            />
                          </div>
                          <p className="text-[11px] text-emerald-400/90 mt-1.5">
                            Must be an active WhatsApp number for booking confirmation &amp; updates.
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-3">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Email (For Booking Receipt)
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="email"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              placeholder=""
                              className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Special Requests / Gear Needs
                          </label>
                          <input
                            type="text"
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder=""
                            className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-500"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Error Box */}
                    {formError && (
                      <div className="p-4 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-sm flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}

                    {/* Proceed Button */}
                    <button
                      type="submit"
                      className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-base shadow-xl shadow-emerald-500/30 hover:shadow-emerald-500/50 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                    >
                      <CreditCard className="w-5 h-5" />
                      <span>
                        Proceed to Payment ({formatPriceForSport(sport, payableNow)} • {paymentPercentage}%)
                      </span>
                      <ArrowRight className="w-5 h-5" />
                    </button>
                  </form>
                </div>

                {/* Sidebar Summary Card (4 Columns) */}
                <div className="lg:col-span-4 space-y-6">
                  <div className="p-6 rounded-3xl glass-panel border border-white/10 shadow-xl space-y-6 sticky top-28">
                    <div className="flex items-center justify-between pb-4 border-b border-white/10">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                        Slot Summary
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-[11px] font-bold">
                        30% / 50% / 100% Pay
                      </span>
                    </div>

                    {/* Arena details */}
                    <div className="p-4 rounded-2xl bg-arena-card/80 border border-white/10 flex items-center gap-3.5">
                      <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                        {getSportIcon(sport)}
                      </div>
                      <div className="min-w-0">
                        <span className="block text-xs text-slate-400 font-medium">Arena</span>
                        <span className="block text-sm font-bold text-white truncate">{sport}</span>
                        {sport === 'Badminton Court' ? (
                          <span className="inline-block mt-0.5 text-[11px] text-cyan-300 font-bold">
                            3 Games per Set • 1 Hour
                          </span>
                        ) : (
                          <span className="text-xs text-emerald-400 font-medium">{selectedFacility.specs.surface}</span>
                        )}
                      </div>
                    </div>

                    {/* Selected Date and Time */}
                    <div className="space-y-3 text-xs">
                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <CalendarIcon className="w-3.5 h-3.5 text-emerald-400" /> Match Date
                        </span>
                        <span className="font-semibold text-white">{date || 'Select date'}</span>
                      </div>

                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-slate-400 flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-amber-400" /> Slot Time
                        </span>
                        <span className="font-semibold text-white">
                          {timeSlot ? timeSlot : 'Pick available slot'}
                        </span>
                      </div>

                      <div className="flex justify-between py-2 border-b border-white/5">
                        <span className="text-slate-400">Total Slot Rate</span>
                        <span className="font-bold text-amber-400">
                          {formatPriceForSport(sport, totalPrice)}
                        </span>
                      </div>
                    </div>

                    {/* Selectable 30% / 50% / 100% Payment Preview Card */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-500/40 space-y-3">
                      <div className="grid grid-cols-3 gap-1.5">
                        {VALID_PAYMENT_PERCENTAGES.map((pct) => {
                          const active = paymentPercentage === pct;
                          return (
                            <button
                              key={pct}
                              type="button"
                              onClick={() => setPaymentPercentage(pct)}
                              className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                                active
                                  ? 'bg-emerald-500 text-slate-950 border-emerald-400 shadow-sm'
                                  : 'bg-black/30 text-slate-300 border-white/10 hover:border-white/25'
                              }`}
                            >
                              {pct === 100 ? '100% Full' : `${pct}% Adv`}
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex justify-between items-center text-xs">
                        <span className="text-emerald-300 font-semibold">
                          Payable Now ({paymentPercentage === 100 ? '100% Full' : `${paymentPercentage}% Advance`}):
                        </span>
                        <span className="text-lg font-black text-emerald-400">
                          {formatPriceForSport(sport, payableNow)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-slate-400 pt-1 border-t border-white/10">
                        <span>Remaining Due at Arena:</span>
                        <span className="font-semibold text-slate-200">
                          {formatPriceForSport(sport, remainingDue)}
                        </span>
                      </div>
                    </div>

                    {/* Trust Guarantees */}
                    <div className="space-y-2 text-[11px] text-slate-400 pt-1">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                        <span>Instant database slot lock against double-booking</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Info className="w-4 h-4 text-sky-400 shrink-0" />
                        <span>Free rescheduling up to 6 hours before kickoff</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Advance Payment Checkout Modal */}
      {isPaymentModalOpen && (
        <PaymentModal
          isOpen={isPaymentModalOpen}
          onClose={() => setIsPaymentModalOpen(false)}
          bookingData={{
            name,
            phone,
            email: email.trim() || undefined,
            sport,
            date,
            timeSlot,
            totalPrice,
            paymentPercentage,
            notes: notes.trim() || undefined,
          }}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </section>
  );
}
