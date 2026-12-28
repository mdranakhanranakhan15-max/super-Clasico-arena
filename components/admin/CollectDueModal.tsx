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
} from 'lucide-react';
import { Booking, PaymentMethod } from '@/lib/types';
import { resolveBookingPaymentBreakdown } from '@/lib/data';

interface CollectDueModalProps {
  booking: Booking | null;
  onClose: () => void;
  onCollected: (updatedBooking: Booking, collectedAmount: number, method: PaymentMethod) => void;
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
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (booking) {
      setMethod('Cash');
      setError(null);
      setIsSubmitting(false);
    }
  }, [booking]);

  if (!booking) return null;

  const pay = resolveBookingPaymentBreakdown(booking);
  const formatBDT = (amount: number) => `৳${amount.toLocaleString('en-US')}`;

  const handleConfirm = async () => {
    setIsSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${encodeURIComponent(booking.id)}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          collectDue: true,
          duePaymentMethod: method,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success || !data.booking) {
        setError(data.message || data.error || 'Failed to collect due payment.');
        setIsSubmitting(false);
        return;
      }
      onCollected(data.booking as Booking, pay.due, method);
    } catch {
      setError('Network error while recording due collection. Please try again.');
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-md mx-4 sm:mx-auto p-5 sm:p-6 rounded-3xl glass-panel border border-emerald-500/30 bg-arena-surface shadow-2xl space-y-5"
        >
          {/* Header */}
          <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/35 text-emerald-400 flex items-center justify-center shrink-0">
                <Banknote className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-black text-white leading-tight">
                  Collect Remaining Due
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
                  Due to Collect
                </span>
                <span className="text-base font-black text-amber-400">
                  {formatBDT(pay.due)}
                </span>
              </div>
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
            <p className="text-[11px] text-slate-400">
              Marks this booking as <strong className="text-emerald-300">100% Full Paid</strong> with{' '}
              <strong className="text-white">৳0</strong> remaining due and logs collection timestamp.
            </p>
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
              disabled={isSubmitting}
              onClick={handleConfirm}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                {isSubmitting
                  ? 'Recording Payment...'
                  : `Confirm Collect (${formatBDT(pay.due)} via ${method})`}
              </span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
