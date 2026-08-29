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
import { useBookings } from '@/context/BookingContext';
import { Booking, SportType } from '@/lib/types';
import { FACILITIES, TIME_SLOTS } from '@/lib/data';
import CalendarPicker from './CalendarPicker';
import PaymentModal from './PaymentModal';

export default function BookingSection() {
  const {
    bookings,
    selectedSportForBooking,
    setSelectedSportForBooking,
    isSlotBooked,
  } = useBookings();

  // Form State
  const [sport, setSport] = useState<SportType>('Football Turf');
  const [date, setDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState<string>('');
  const [name, setName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Payment Modal & Confirmation State
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [confirmedBooking, setConfirmedBooking] = useState<Booking | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Sync with global selected sport if triggered from facilities section
  useEffect(() => {
    if (selectedSportForBooking) {
      setSport(selectedSportForBooking);
    }
  }, [selectedSportForBooking]);

  const selectedFacility = FACILITIES.find((f) => f.name === sport) || FACILITIES[0];

  // Calculate pricing for currently selected slot
  const currentSlotObj = TIME_SLOTS.find((s) => s.time === timeSlot);
  const isPeak = currentSlotObj ? currentSlotObj.peak : false;
  const totalPrice = isPeak
    ? selectedFacility.peakPricePerHour || selectedFacility.pricePerHour
    : selectedFacility.pricePerHour;
  const advanceAmount = Math.round(totalPrice * 0.5);

  // Map of bookings count per date for calendar indicator dots
  const bookedDatesCount = useMemo(() => {
    const counts: Record<string, number> = {};
    bookings.forEach((b) => {
      if (b.status !== 'Cancelled') {
        counts[b.date] = (counts[b.date] || 0) + 1;
      }
    });
    return counts;
  }, [bookings]);

  // When date or sport changes, if previously selected timeSlot is now booked, reset timeSlot
  useEffect(() => {
    if (timeSlot && isSlotBooked(date, sport, timeSlot)) {
      setTimeSlot('');
    }
  }, [date, sport, timeSlot, isSlotBooked]);

  const handleOpenCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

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

    if (isSlotBooked(date, sport, timeSlot)) {
      setFormError('This slot is already booked. Please choose another slot.');
      return;
    }

    setIsPaymentModalOpen(true);
  };

  const handlePaymentSuccess = (booking: Booking) => {
    setIsPaymentModalOpen(false);
    setConfirmedBooking(booking);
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
      case 'Cricket Pitch':
        return <Trophy className="w-5 h-5" />;
      case 'Badminton Court':
        return <Zap className="w-5 h-5" />;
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
              /* Success Receipt & Confirmation Screen */
              <motion.div
                key="confirmation"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-8 sm:p-12 rounded-3xl glass-panel border border-emerald-500/40 text-center shadow-2xl relative overflow-hidden"
              >
                <div className="w-20 h-20 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto mb-6 shadow-xl shadow-emerald-500/20">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-2">
                  ✓ Slot Locked & Payment Confirmed
                </span>

                <h3 className="text-2xl sm:text-4xl font-extrabold text-white mb-3">
                  Matchday Confirmed!
                </h3>
                <p className="text-slate-300 max-w-lg mx-auto text-sm sm:text-base mb-8">
                  Your reservation for <strong className="text-emerald-400">{confirmedBooking.sport}</strong> on <strong className="text-white">{confirmedBooking.date}</strong> at <strong className="text-amber-400">{confirmedBooking.timeSlot}</strong> has been secured.
                </p>

                {/* Receipt Card */}
                <div className="max-w-md mx-auto p-6 rounded-2xl bg-arena-dark/90 border border-white/10 text-left space-y-3 mb-8 text-sm">
                  <div className="flex justify-between items-center pb-3 border-b border-white/10">
                    <span className="text-slate-400">Booking Reference</span>
                    <span className="font-mono font-bold text-amber-400">{confirmedBooking.id}</span>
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
                    <span className="text-slate-400">Advance Paid</span>
                    <span className="text-base font-bold text-emerald-400">
                      ${confirmedBooking.advanceAmount} ({confirmedBooking.paymentMethod})
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Due Balance at Venue</span>
                    <span className="text-base font-bold text-slate-300">
                      ${(confirmedBooking.totalPrice || 0) - (confirmedBooking.advanceAmount || 0)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t border-white/10 text-xs">
                    <span className="text-slate-400">Transaction ID</span>
                    <span className="font-mono text-slate-400">{confirmedBooking.transactionId}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <button
                    onClick={handleResetForm}
                    className="w-full sm:w-auto px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
                  >
                    Book Another Game Slot
                  </button>
                  <a
                    href="/admin"
                    className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 hover:text-white font-semibold text-sm transition-all"
                  >
                    View in Admin Dashboard →
                  </a>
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
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {FACILITIES.map((fac) => {
                          const isSelected = sport === fac.name;
                          return (
                            <button
                              type="button"
                              key={fac.id}
                              onClick={() => {
                                setSport(fac.name);
                                setSelectedSportForBooking(fac.name);
                              }}
                              className={`p-4 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between ${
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
                                <span className="block text-xs sm:text-sm font-bold text-white leading-snug">
                                  {fac.name}
                                </span>
                                <span className="text-[11px] text-amber-400 font-semibold">
                                  ${fac.pricePerHour}/hr
                                </span>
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
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-xs sm:text-sm font-bold text-slate-200 uppercase tracking-wider">
                          3. Pick Available Time Slot
                        </label>
                        <div className="flex items-center gap-3 text-xs">
                          <span className="flex items-center gap-1 text-emerald-400">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" /> Available
                          </span>
                          <span className="flex items-center gap-1 text-slate-500">
                            <span className="w-2 h-2 rounded-full bg-rose-500/80" /> Booked
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-64 overflow-y-auto pr-1">
                        {TIME_SLOTS.map((slot) => {
                          const isBooked = isSlotBooked(date, sport, slot.time);
                          const isSelected = timeSlot === slot.time;

                          if (isBooked) {
                            return (
                              <button
                                type="button"
                                key={slot.id}
                                disabled
                                className="p-3 rounded-xl border border-rose-900/40 bg-rose-950/20 text-slate-500 text-left text-xs opacity-50 cursor-not-allowed flex items-center justify-between"
                                title="This slot is already reserved"
                              >
                                <div className="flex flex-col">
                                  <span className="font-semibold text-slate-400 line-through">
                                    {slot.time}
                                  </span>
                                  <span className="text-[10px] text-rose-400 font-bold mt-0.5">
                                    🔒 Booked
                                  </span>
                                </div>
                                <Lock className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                              </button>
                            );
                          }

                          return (
                            <button
                              type="button"
                              key={slot.id}
                              onClick={() => setTimeSlot(slot.time)}
                              className={`p-3 rounded-xl border text-left text-xs transition-all flex items-center justify-between cursor-pointer ${
                                isSelected
                                  ? 'bg-emerald-950/90 border-emerald-400 text-white font-bold ring-2 ring-emerald-400 shadow-md'
                                  : 'bg-arena-card/60 border-white/10 text-slate-300 hover:border-emerald-500/40 hover:bg-white/5'
                              }`}
                            >
                              <div className="flex flex-col">
                                <span className="font-semibold text-white">{slot.time}</span>
                                <span className="text-[10px] text-emerald-400 mt-0.5 font-medium">
                                  {slot.category} {slot.peak ? '• Peak' : '• Avail'}
                                </span>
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
                              placeholder="e.g. Lionel Messi"
                              required
                              className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-500"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">
                            Contact Phone Number <span className="text-emerald-400">*</span>
                          </label>
                          <div className="relative">
                            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                            <input
                              type="tel"
                              value={phone}
                              onChange={(e) => setPhone(e.target.value)}
                              placeholder="e.g. +1 (555) 019-2834"
                              required
                              className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-500"
                            />
                          </div>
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
                              placeholder="player@email.com"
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
                            placeholder="e.g. Bibs, extra balls, bowling machine"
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
                        Proceed to 50% Advance Checkout (${advanceAmount} to Lock Slot)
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
                        50% Advance Model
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
                        <span className="text-xs text-emerald-400 font-medium">{selectedFacility.specs.surface}</span>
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
                        <span className="font-bold text-amber-400">${totalPrice}</span>
                      </div>
                    </div>

                    {/* Advance 50% vs Due 50% Pricing Card */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/60 to-slate-900 border border-emerald-500/40 space-y-2">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-emerald-300 font-semibold">Pay Now (50% Advance):</span>
                        <span className="text-lg font-black text-emerald-400">${advanceAmount}</span>
                      </div>
                      <div className="flex justify-between items-center text-xs text-slate-400 pt-1 border-t border-white/10">
                        <span>Due at Venue on Matchday:</span>
                        <span className="font-semibold text-slate-200">${totalPrice - advanceAmount}</span>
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
            notes: notes.trim() || undefined,
          }}
          onSuccess={handlePaymentSuccess}
        />
      )}
    </section>
  );
}
