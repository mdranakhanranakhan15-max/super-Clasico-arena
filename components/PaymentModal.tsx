'use client';

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Lock,
  X,
  AlertCircle,
  Calendar,
  Clock,
  ArrowRight,
  Copy,
  Check,
  Receipt,
  Flame,
  Trophy,
  Target,
  Zap,
  Waves,
} from 'lucide-react';
import {
  Booking,
  PaymentMethod,
  PaymentPercentage,
  SportType,
} from '@/lib/types';
import { getSlotPrice, computePaymentAmounts } from '@/lib/data';
import { useBookings } from '@/context/BookingContext';
import BookingVoucher from './BookingVoucher';

const PAYMENT_NUMBER = '01623630930';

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
    paymentPercentage?: PaymentPercentage;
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

  // Payment Options: 30% Advance, 50% Advance, or 100% Full Payment
  const [paymentPercentage, setPaymentPercentage] = useState<PaymentPercentage>(
    bookingData.paymentPercentage || 100
  );
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('bKash');
  const [transactionId, setTransactionId] = useState<string>('');
  const [copiedNumber, setCopiedNumber] = useState<boolean>(false);

  // Submission State
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const rawTotalPrice =
    bookingData.totalPrice || getSlotPrice(bookingData.sport, bookingData.timeSlot);
  const {
    totalPrice,
    paidAmount: payableNow,
    dueAmount: remainingDue,
    paymentStatus,
  } = computePaymentAmounts(rawTotalPrice, paymentPercentage);
  const formatPrice = (amount: number) => `৳${amount.toLocaleString('en-US')}`;

  const paymentOptions: {
    pct: PaymentPercentage;
    title: string;
    badge?: string;
    subtext: string;
  }[] = [
    {
      pct: 30,
      title: '30% Advance',
      subtext: 'Minimum booking lock',
    },
    {
      pct: 50,
      title: '50% Advance',
      subtext: 'Half now, half at arena',
    },
    {
      pct: 100,
      title: '100% Full',
      badge: 'POPULAR',
      subtext: 'Zero due on matchday',
    },
  ];

  const paymentMethods: {
    name: PaymentMethod;
    label: string;
    tag: string;
    logoSrc: string;
    activeClass: string;
  }[] = [
    {
      name: 'bKash',
      label: 'bKash',
      tag: 'Send Money',
      logoSrc: '/bkash.png',
      activeClass: 'bg-[#E2136E]/20 border-[#E2136E] text-white ring-2 ring-[#E2136E]/50',
    },
    {
      name: 'Nagad',
      label: 'Nagad',
      tag: 'Send Money',
      logoSrc: '/nagad.png',
      activeClass: 'bg-[#F7941D]/20 border-[#F7941D] text-white ring-2 ring-[#ED1C24]/50',
    },
    {
      name: 'Rocket',
      label: 'Rocket',
      tag: 'Send Money',
      logoSrc: '/rocket.png',
      activeClass: 'bg-[#8C3494]/25 border-[#8C3494] text-white ring-2 ring-[#8C3494]/50',
    },
  ];

  const handleCopyNumber = async () => {
    try {
      await navigator.clipboard.writeText(PAYMENT_NUMBER);
      setCopiedNumber(true);
      setTimeout(() => setCopiedNumber(false), 2000);
    } catch {
      // Clipboard fallback ignored
    }
  };

  const handleSubmitPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const trimmedTrxId = transactionId.trim();
    if (!trimmedTrxId) {
      setErrorMessage('Please enter your Transaction ID (TrxID) after sending money.');
      return;
    }

    setIsProcessing(true);
    const startTime = Date.now();

    try {
      const res = await addBooking({
        ...bookingData,
        totalPrice,
        advanceAmount: payableNow,
        paymentPercentage,
        paidAmount: payableNow,
        dueAmount: remainingDue,
        paymentStatus,
        paymentMethod: selectedMethod,
        transactionId: trimmedTrxId,
        status: 'pending',
      });

      if (res.success && res.booking) {
        // Smooth 2.5-second confirmation & voucher generation state
        const elapsed = Date.now() - startTime;
        const remainingDelay = Math.max(0, 2500 - elapsed);
        if (remainingDelay > 0) {
          await new Promise((resolve) => setTimeout(resolve, remainingDelay));
        }

        setSubmittedBooking(res.booking);
        setIsProcessing(false);
      } else {
        setErrorMessage(
          res.error || 'Could not submit booking. The slot may already be confirmed.'
        );
        setIsProcessing(false);
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Booking submission error. Please try again.');
      setIsProcessing(false);
    }
  };

  const getSportIcon = (s: SportType) => {
    switch (s) {
      case 'Football Turf':
        return <Flame className="w-4 h-4 text-emerald-400" />;
      case 'Long Pitch Cricket':
        return <Trophy className="w-4 h-4 text-amber-400" />;
      case 'Badminton Court':
        return <Zap className="w-4 h-4 text-cyan-400" />;
      case 'Short Pitch Cricket':
        return <Target className="w-4 h-4 text-orange-400" />;
      case 'Swimming Pool':
        return <Waves className="w-4 h-4 text-sky-400" />;
    }
  };

  if (!isOpen) return null;

  if (submittedBooking) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 12 }}
          className="w-full max-w-md my-6"
        >
          <BookingVoucher
            booking={submittedBooking}
            onClose={() => onSuccess(submittedBooking)}
            closeLabel="Done / Close"
            isDefaultPrintable={true}
          />
        </motion.div>
      </div>
    );
  }

  if (isProcessing) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-sm bg-arena-surface rounded-3xl border border-white/15 shadow-2xl p-8 text-center space-y-5"
        >
          <div className="relative w-16 h-16 mx-auto">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-500/20" />
            <div className="absolute inset-0 rounded-full border-4 border-emerald-400 border-t-transparent animate-spin" />
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base sm:text-lg font-black text-white">
              Confirming your slot &amp; generating voucher...
            </h3>
            <p className="text-xs text-slate-400">
              Locking your pitch slot and preparing your printable Super Clasico Arena receipt.
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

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
                <span>Manual MFS Payment</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold">
                  TrxID Verification
                </span>
              </h3>
              <p className="text-xs text-slate-400">Super Clasico Arena Slot Reservation</p>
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
        <div className="p-6 space-y-5">
          {/* Reservation Summary Strip */}
          <div className="p-4 rounded-2xl bg-arena-card/90 border border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-white text-sm flex-wrap">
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
              <span className="text-lg font-black text-amber-400">{formatPrice(totalPrice)}</span>
            </div>
          </div>

          {/* Payment Plan Choice: 30% Advance / 50% Advance / 100% Full Payment */}
          <div className="space-y-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              1. Select Payment Option
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {paymentOptions.map((opt) => {
                const isSelected = paymentPercentage === opt.pct;
                const optCalc = computePaymentAmounts(totalPrice, opt.pct);
                return (
                  <button
                    key={opt.pct}
                    type="button"
                    onClick={() => setPaymentPercentage(opt.pct)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? opt.pct === 100
                          ? 'bg-emerald-950/80 border-emerald-400 ring-2 ring-emerald-500/40 text-white shadow-lg shadow-emerald-500/10'
                          : opt.pct === 50
                          ? 'bg-amber-950/60 border-amber-400 ring-2 ring-amber-500/35 text-white'
                          : 'bg-sky-950/60 border-sky-400 ring-2 ring-sky-500/35 text-white'
                        : 'bg-arena-card/60 border-white/10 text-slate-300 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <span
                        className={`text-xs font-extrabold ${
                          opt.pct === 100
                            ? 'text-emerald-400'
                            : opt.pct === 50
                            ? 'text-amber-300'
                            : 'text-sky-300'
                        }`}
                      >
                        {opt.title}
                      </span>
                      {opt.badge && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                          {opt.badge}
                        </span>
                      )}
                    </div>
                    <span className="text-base sm:text-lg font-black text-white block">
                      {formatPrice(optCalc.paidAmount)}
                    </span>
                    <span className="block text-[10px] text-slate-400 mt-0.5">
                      {optCalc.dueAmount === 0
                        ? 'Due at arena: ৳0'
                        : `Due: ${formatPrice(optCalc.dueAmount)}`}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Live Breakdown Strip: Total, Payable Now, Remaining Due */}
            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-black/30 border border-white/10 text-xs">
              <div>
                <span className="block text-[10px] text-slate-400">Total Amount</span>
                <span className="font-bold text-white">{formatPrice(totalPrice)}</span>
              </div>
              <div className="border-x border-white/10 px-2">
                <span className="block text-[10px] text-emerald-300">
                  Payable Now ({paymentPercentage}%)
                </span>
                <span className="font-black text-emerald-400">{formatPrice(payableNow)}</span>
              </div>
              <div className="text-right">
                <span className="block text-[10px] text-slate-400">Due at Arena</span>
                <span
                  className={`font-bold ${
                    remainingDue === 0 ? 'text-emerald-400' : 'text-amber-300'
                  }`}
                >
                  {formatPrice(remainingDue)}
                </span>
              </div>
            </div>
          </div>

          {/* Payment Method Selector: bKash / Nagad / Rocket */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
              2. Select Payment Method
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {paymentMethods.map((m) => {
                const isSelected = selectedMethod === m.name;
                return (
                  <button
                    type="button"
                    key={m.name}
                    onClick={() => setSelectedMethod(m.name)}
                    className={`p-3 rounded-xl border text-center flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? `${m.activeClass} font-bold shadow-lg`
                        : 'bg-arena-card/60 border-white/10 text-slate-300 hover:border-white/25 hover:bg-white/5'
                    }`}
                  >
                    <div className="bg-white/95 rounded-lg p-1.5 h-10 w-14 mb-2 flex items-center justify-center shadow-sm shrink-0">
                      <img
                        src={m.logoSrc}
                        alt={m.label}
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <span className="block text-xs sm:text-sm font-bold leading-tight">
                      {m.label}
                    </span>
                    <span className="block text-[10px] text-slate-400 mt-0.5">{m.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Manual Payment Instructions & Number Box */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-950/60 via-slate-900 to-slate-900 border border-emerald-500/40 space-y-3">
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
              Send money (<strong className="text-emerald-400">{formatPrice(payableNow)}</strong>) to{' '}
              <strong className="text-amber-400 font-mono">{PAYMENT_NUMBER}</strong> via{' '}
              <strong className="text-white">bKash / Nagad / Rocket</strong> and enter your
              Transaction ID below.
            </p>

            <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-black/40 border border-white/10">
              <div>
                <span className="block text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
                  {selectedMethod} Payment Number (Personal)
                </span>
                <span className="text-lg sm:text-xl font-mono font-black tracking-wider text-amber-400">
                  {PAYMENT_NUMBER}
                </span>
              </div>

              <button
                type="button"
                onClick={handleCopyNumber}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
              >
                {copiedNumber ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-emerald-400">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-slate-300" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Transaction ID Form */}
          <form onSubmit={handleSubmitPayment} className="space-y-4">
            <div>
              <label
                htmlFor="transaction-id-input"
                className="block text-xs font-bold uppercase tracking-wider text-slate-200 mb-1.5"
              >
                3. Enter {selectedMethod} Transaction ID (TrxID){' '}
                <span className="text-rose-400">*</span>
              </label>
              <div className="relative">
                <Receipt className="w-4 h-4 text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="transaction-id-input"
                  type="text"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder=""
                  required
                  className="w-full pl-10 pr-4 py-3 rounded-xl glass-input text-white text-sm font-mono focus:outline-none focus:border-emerald-500 placeholder:text-slate-500 placeholder:font-sans"
                />
              </div>
              <p className="text-[11px] text-slate-400 mt-1.5">
                You will find the TrxID in your {selectedMethod} confirmation SMS or app receipt.
              </p>
            </div>

            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Submitting Booking...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-200" />
                  <span>
                    Submit {selectedMethod} Booking ({formatPrice(payableNow)})
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <p className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>
                Your booking will be saved as pending until the admin verifies your Transaction ID.
              </span>
            </p>
          </form>
        </div>
      </motion.div>
    </div>
  );
}
