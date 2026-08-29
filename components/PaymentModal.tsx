'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  CreditCard,
  Smartphone,
  ShieldCheck,
  Lock,
  X,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Clock,
  Sparkles,
  ArrowRight,
  Receipt,
  User,
  Phone,
  Flame,
  Trophy,
  Zap,
  Waves,
} from 'lucide-react';
import { Booking, PaymentMethod, PaymentStatus, SportType } from '@/lib/types';
import { useBookings } from '@/context/BookingContext';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  bookingData: {
    name: string;
    phone: string;
    email?: string;
    sport: SportType;
    date: string;
    timeSlot: string;
    totalPrice: number;
    notes?: string;
  };
  onSuccess: (booking: Booking) => void;
}

export default function PaymentModal({
  isOpen,
  onClose,
  bookingData,
  onSuccess,
}: PaymentModalProps) {
  const { addBooking } = useBookings();

  // Payment Options
  const [paymentType, setPaymentType] = useState<'advance' | 'full'>('advance');
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('bKash');

  // Gateway Simulation Input Fields
  const [mobileNumber, setMobileNumber] = useState<string>(bookingData.phone || '');
  const [simulatedPin, setSimulatedPin] = useState<string>('1234');
  const [cardNumber, setCardNumber] = useState<string>('4532 •••• •••• 8821');
  const [cardExpiry, setCardExpiry] = useState<string>('12/28');
  const [cardCvc, setCardCvc] = useState<string>('892');

  // Processing State
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [processingStep, setProcessingStep] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const totalPrice = bookingData.totalPrice || 50;
  const advanceAmount = paymentType === 'advance' ? Math.round(totalPrice * 0.5) : totalPrice;
  const dueAmount = totalPrice - advanceAmount;

  const paymentStatus: PaymentStatus =
    paymentType === 'advance' ? 'Advance Paid (50%)' : 'Paid in Full (100%)';

  const handleProcessPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsProcessing(true);

    try {
      // Step 1: Connecting to Gateway
      setProcessingStep(`Connecting to secure ${selectedMethod} gateway...`);
      await new Promise((r) => setTimeout(r, 600));

      // Step 2: Authorizing transaction
      setProcessingStep(`Authorizing transaction for $${advanceAmount}...`);
      await new Promise((r) => setTimeout(r, 700));

      // Step 3: Generating Receipt
      setProcessingStep('Locking arena slot and generating booking confirmation...');
      const txnId =
        selectedMethod === 'bKash'
          ? `BKS-${Math.floor(100000 + Math.random() * 900000)}`
          : selectedMethod === 'Nagad'
          ? `NGD-${Math.floor(100000 + Math.random() * 900000)}`
          : `ch_${Math.random().toString(36).substring(2, 14)}`;

      const res = await addBooking({
        ...bookingData,
        advanceAmount,
        paymentStatus,
        paymentMethod: selectedMethod,
        transactionId: txnId,
      });

      if (res.success && res.booking) {
        // Trigger confetti
        try {
          confetti({
            particleCount: 100,
            spread: 80,
            origin: { y: 0.5 },
            colors: ['#10b981', '#f59e0b', '#06b6d4', '#ffffff'],
          });
        } catch (err) {
          // ignore
        }

        onSuccess(res.booking);
      } else {
        setErrorMessage(res.error || 'Payment failed or slot was just reserved. Please try again.');
        setIsProcessing(false);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Payment simulation error');
      setIsProcessing(false);
    }
  };

  const getSportIcon = (s: SportType) => {
    switch (s) {
      case 'Football Turf':
        return <Flame className="w-4 h-4 text-emerald-400" />;
      case 'Cricket Pitch':
        return <Trophy className="w-4 h-4 text-amber-400" />;
      case 'Badminton Court':
        return <Zap className="w-4 h-4 text-cyan-400" />;
      case 'Swimming Pool':
        return <Waves className="w-4 h-4 text-sky-400" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 15 }}
        className="w-full max-w-xl bg-arena-surface rounded-3xl border border-white/20 shadow-2xl overflow-hidden my-6"
      >
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-arena-card via-slate-900 to-arena-card border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-black text-white flex items-center gap-2">
                <span>Secure Slot Checkout</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                  256-Bit SSL
                </span>
              </h3>
              <p className="text-xs text-slate-400">Super Clasico Arena Instant Booking</p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isProcessing}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-30"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-6">
          {/* Reservation Summary Strip */}
          <div className="p-4 rounded-2xl bg-arena-card/90 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-white text-sm">
                {getSportIcon(bookingData.sport)}
                <span>{bookingData.sport}</span>
              </div>
              <div className="flex items-center gap-3 text-slate-400">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" /> {bookingData.date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-amber-400" /> {bookingData.timeSlot}
                </span>
              </div>
            </div>

            <div className="text-right sm:border-l sm:border-white/10 sm:pl-4">
              <span className="text-slate-400 block text-[11px]">Total Rate</span>
              <span className="text-lg font-black text-amber-400">${totalPrice}</span>
            </div>
          </div>

          {/* Payment Plan Choice: Advance (50%) vs Full (100%) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              Select Payment Option
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentType('advance')}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  paymentType === 'advance'
                    ? 'bg-emerald-950/70 border-emerald-400 ring-2 ring-emerald-500/40 text-white'
                    : 'bg-arena-card/60 border-white/10 text-slate-300 hover:border-white/20'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-emerald-400">Pay 50% Advance</span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[10px] font-bold">
                    RECOMMENDED
                  </span>
                </div>
                <span className="text-lg font-black text-white">${Math.round(totalPrice * 0.5)}</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">
                  Remaining ${dueAmount} due at venue
                </span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentType('full')}
                className={`p-3.5 rounded-2xl border text-left transition-all ${
                  paymentType === 'full'
                    ? 'bg-emerald-950/70 border-emerald-400 ring-2 ring-emerald-500/40 text-white'
                    : 'bg-arena-card/60 border-white/10 text-slate-300 hover:border-white/20'
                }`}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className="text-xs font-bold text-slate-300">Pay 100% Full</span>
                  <span className="px-1.5 py-0.5 rounded bg-white/10 text-slate-400 text-[10px] font-medium">
                    All-in
                  </span>
                </div>
                <span className="text-lg font-black text-white">${totalPrice}</span>
                <span className="block text-[10px] text-emerald-400 mt-0.5">
                  Zero balance on matchday
                </span>
              </button>
            </div>
          </div>

          {/* Payment Method Selector (bKash / Nagad / Stripe / Cards) */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2.5">
              Payment Gateway
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { name: 'bKash' as PaymentMethod, icon: Smartphone, label: 'bKash (MFS)', color: 'border-pink-500/40 hover:border-pink-500' },
                { name: 'Nagad' as PaymentMethod, icon: Smartphone, label: 'Nagad (MFS)', color: 'border-orange-500/40 hover:border-orange-500' },
                { name: 'Stripe / Credit Card' as PaymentMethod, icon: CreditCard, label: 'Card / Stripe', color: 'border-blue-500/40 hover:border-blue-500' },
              ].map((m) => {
                const isSelected = selectedMethod === m.name;
                const Icon = m.icon;
                return (
                  <button
                    type="button"
                    key={m.name}
                    onClick={() => setSelectedMethod(m.name)}
                    className={`p-3 rounded-xl border text-center transition-all ${
                      isSelected
                        ? 'bg-slate-800 border-emerald-400 text-white font-bold ring-1 ring-emerald-400'
                        : `bg-arena-card/60 border-white/10 text-slate-300 ${m.color}`
                    }`}
                  >
                    <Icon className="w-4 h-4 mx-auto mb-1 text-slate-300" />
                    <span className="block text-xs">{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Simulated Gateway Form Inputs */}
          <form onSubmit={handleProcessPayment} className="space-y-4">
            {selectedMethod === 'bKash' || selectedMethod === 'Nagad' ? (
              <div className="p-4 rounded-2xl bg-arena-card/60 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-white/5">
                  <span className="font-semibold text-slate-200">
                    {selectedMethod} Instant Gateway Checkout
                  </span>
                  <span className="text-emerald-400">Sandbox / Demo Mode</span>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">
                    {selectedMethod} Account Number
                  </label>
                  <input
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    placeholder="017xxxxxxxx or +1555..."
                    required
                    className="w-full px-3.5 py-2 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">
                    Simulated PIN (Any 4 digits)
                  </label>
                  <input
                    type="password"
                    value={simulatedPin}
                    onChange={(e) => setSimulatedPin(e.target.value)}
                    maxLength={4}
                    required
                    className="w-full px-3.5 py-2 rounded-xl glass-input text-white text-xs tracking-widest focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-2xl bg-arena-card/60 border border-white/10 space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400 pb-2 border-b border-white/5">
                  <span className="font-semibold text-slate-200">Credit / Debit Card (Stripe)</span>
                  <span className="text-emerald-400">Demo Mode</span>
                </div>
                <div>
                  <label className="block text-[11px] text-slate-300 mb-1">Card Number</label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    required
                    className="w-full px-3.5 py-2 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">Expiry</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-300 mb-1">CVC</label>
                    <input
                      type="text"
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Processing Steps feedback */}
            {isProcessing && (
              <div className="p-3.5 rounded-xl bg-emerald-950/50 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2.5 animate-pulse">
                <div className="w-4 h-4 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin shrink-0" />
                <span className="font-medium">{processingStep}</span>
              </div>
            )}

            {/* Submit & Pay Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isProcessing ? (
                <span>Authorizing & Reserving...</span>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-200" />
                  <span>
                    Pay ${advanceAmount} & Lock Slot ({paymentType === 'advance' ? '50% Advance' : 'Full'})
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-slate-500 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
              <span>Instant slot reservation. Guaranteed zero double-booking.</span>
            </p>
          </form>
        </div>
      </motion.div>
    </div>
  );
}

