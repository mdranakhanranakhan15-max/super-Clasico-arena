'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Banknote,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  X,
  Calendar,
  Clock,
  Tag,
} from 'lucide-react';
import { Booking, PaymentMethod } from '@/lib/types';
import { resolveBookingPaymentBreakdown } from '@/lib/data';
import BookingVoucher from '@/components/BookingVoucher';

interface CollectDueModalProps {
  booking: Booking | null;
  onClose: () => void;
  onCollected: (
    updatedBooking: Booking,
    netCollected: number,
    discountApplied: number,
    method: PaymentMethod
  ) => void;
}

const COLLECTION_METHODS: {
  id: PaymentMethod;
  label: string;
  activeClass: string;
}[] = [
  {
    id: 'Cash',
    label: 'Cash',
    activeClass: 'bg-emerald-500/20 border-emerald-400 text-emerald-300 ring-2 ring-emerald-500/35',
  },
  {
    id: 'bKash',
    label: 'bKash',
    activeClass: 'bg-pink-500/20 border-pink-400 text-pink-300 ring-2 ring-pink-500/35',
  },
  {
    id: 'Nagad',
    label: 'Nagad',
    activeClass: 'bg-orange-500/20 border-orange-400 text-orange-300 ring-2 ring-orange-500/35',
  },
  {
    id: 'Rocket',
    label: 'Rocket',
    activeClass: 'bg-purple-500/20 border-purple-400 text-purple-300 ring-2 ring-purple-500/35',
  },
];

export default function CollectDueModal({
  booking,
  onClose,
  onCollected,
}: CollectDueModalProps) {
  const [method, setMethod] = useState<PaymentMethod>('Cash');
  const [discountInput, setDiscountInput] = useState<string>('0');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [settledBooking, setSettledBooking] = useState<Booking | null>(null);

  useEffect(() => {
    if (booking) {
      setMethod('Cash');
      setDiscountInput('0');
      setError(null);
      setIsSubmitting(false);
      setSettledBooking(null);
    }
  }, [booking]);

  if (!booking) return null;

  const pay = resolveBookingPaymentBreakdown(booking);
  const formatBDT = (amount: number) => `৳${Math.max(0, Math.round(amount)).toLocaleString('en-US')}`;

  const parsedDiscount =
    discountInput.trim() === '' ? 0 : Number(discountInput);
  const isDiscountInvalid =
    !Number.isFinite(parsedDiscount) ||
    parsedDiscount < 0 ||
    parsedDiscount > pay.due;
  const safeDiscount = isDiscountInvalid ? 0 : Math.round(parsedDiscount);
  const netPayableNow = Math.max(0, pay.due - safeDiscount);

  const handleConfirm = async () => {
    if (isDiscountInvalid) {
      setError(`Discount must be between ৳0 and ${formatBDT(pay.due)}.`);
      return;
    }

    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(booking.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collectDue: true,
          duePaymentMethod: method,
          discountAmount: safeDiscount,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.booking) {
        setError(data.message || data.error || 'Failed to collect due payment.');
        setIsSubmitting(false);
        return;
      }

      const updated = data.booking as Booking;
      setSettledBooking(updated);
      setIsSubmitting(false);
      onCollected(updated, netPayableNow, safeDiscount, method);
    } catch {
      setError('Network error while recording due collection. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
        {settledBooking ? (
          <motion.div
            key="settled-voucher"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-md mx-auto my-6 space-y-3"
          >
            <div className="no-print px-4 py-3 rounded-2xl bg-emerald-950/90 border border-emerald-400/40 text-emerald-200 text-xs font-semibold flex items-center gap-2 shadow-lg">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Due settled ({formatBDT(netPayableNow)} via {method}
                {safeDiscount > 0 ? `, Discount ${formatBDT(safeDiscount)}` : ''}). Print final voucher below:
              </span>
            </div>

            <BookingVoucher
              booking={settledBooking}
              onClose={onClose}
              closeLabel="Done / Close"
              isDefaultPrintable={true}
            />
          </motion.div>
        ) : (
          <motion.div
            key="collect-form"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            className="w-full max-w-md mx-4 sm:mx-auto my-6 p-5 sm:p-6 rounded-3xl glass-panel border border-emerald-500/30 bg-arena-surface shadow-2xl space-y-5"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/35 text-emerald-400 flex items-center justify-center shrink-0">
                  <Banknote className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <h3 className="text-base sm:text-lg font-black text-white leading-tight">
                    Collect Due Payment
                  </h3>
                  <p className="text-xs text-slate-400 truncate">
                    {booking.name} • <span className="font-mono text-amber-300">{booking.id}</span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer disabled:opacity-40 shrink-0"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Booking & Balance Summary */}
            <div className="p-4 rounded-2xl bg-black/30 border border-white/10 space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
                <span className="font-bold text-white">{booking.sport}</span>
                <div className="flex items-center gap-2 text-slate-300">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" /> {booking.date}
                  </span>
                  <span className="inline-flex items-center gap-1 text-amber-300">
                    <Clock className="w-3.5 h-3.5 text-amber-400" /> {booking.timeSlot}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="block text-[10px] text-slate-400">Total Price</span>
                  <span className="font-bold text-white">{formatBDT(pay.total)}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-slate-400">
                    Already Paid ({pay.percentage}%)
                  </span>
                  <span className="font-bold text-emerald-400">{formatBDT(pay.paid)}</span>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-amber-300 font-semibold">
                    Current Due
                  </span>
                  <span className="text-sm font-black text-amber-400">
                    {formatBDT(pay.due)}
                  </span>
                </div>
              </div>
            </div>

            {/* Discount Input & Auto-Calculated Net Payable Now */}
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Tag className="w-3.5 h-3.5 text-rose-400" />
                    <span>Discount (BDT)</span>
                  </span>
                  <span className="text-[10px] font-medium text-slate-400 normal-case">
                    Optional • Max {formatBDT(pay.due)}
                  </span>
                </label>
                <input
                  type="number"
                  min={0}
                  max={pay.due}
                  step={1}
                  value={discountInput}
                  disabled={isSubmitting}
                  onChange={(e) => {
                    setDiscountInput(e.target.value);
                    setError(null);
                  }}
                  placeholder=""
                  className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm font-bold focus:outline-none focus:border-emerald-500"
                />
                {isDiscountInvalid && (
                  <p className="text-[11px] text-rose-400 mt-1">
                    Discount must be between ৳0 and {formatBDT(pay.due)}.
                  </p>
                )}
              </div>

              {/* Net Payable Now Highlight Box */}
              <div className="p-3.5 rounded-2xl bg-emerald-950/45 border border-emerald-500/35 flex items-center justify-between gap-2">
                <div>
                  <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                    Net Payable Now
                  </span>
                  <span className="text-[11px] text-slate-400">
                    {formatBDT(pay.due)} Due − {formatBDT(safeDiscount)} Discount
                  </span>
                </div>
                <span className="text-xl font-black text-emerald-400">
                  {formatBDT(netPayableNow)}
                </span>
              </div>
            </div>

            {/* Collection Payment Method Selector */}
            <div className="space-y-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Collection Method
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {COLLECTION_METHODS.map((m) => {
                  const isSelected = method === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => setMethod(m.id)}
                      className={`py-2.5 px-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? m.activeClass
                          : 'bg-white/[0.03] border-white/10 text-slate-300 hover:border-white/25'
                      }`}
                    >
                      {m.id === 'Cash' ? (
                        <Banknote className="w-3.5 h-3.5 shrink-0" />
                      ) : (
                        <Smartphone className="w-3.5 h-3.5 shrink-0" />
                      )}
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {error && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/35 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Actions */}
            <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={onClose}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting || isDiscountInvalid}
                onClick={handleConfirm}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {isSubmitting
                    ? 'Saving Payment...'
                    : `Confirm Collect (${formatBDT(netPayableNow)})`}
                </span>
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </AnimatePresence>
  );
}
