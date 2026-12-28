'use client';

import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Banknote,
  Printer,
  Search,
  Calendar,
  Clock,
  Phone,
  CheckCircle2,
  Clock3,
  Flame,
  Trophy,
  Target,
  Zap,
  Waves,
  Tag,
} from 'lucide-react';
import { Booking, SportType } from '@/lib/types';
import { resolveBookingPaymentBreakdown } from '@/lib/data';
import BookingVoucher from '@/components/BookingVoucher';

interface AdminDueCollectionTabProps {
  bookings: Booking[];
  canEdit: boolean;
  onCollectDue: (booking: Booking) => void;
}

export default function AdminDueCollectionTab({
  bookings,
  canEdit,
  onCollectDue,
}: AdminDueCollectionTabProps) {
  const [subTab, setSubTab] = useState<'pending' | 'settled'>('pending');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [voucherBooking, setVoucherBooking] = useState<Booking | null>(null);

  const formatBDT = (amount: number) => `৳${Math.max(0, Math.round(amount)).toLocaleString('en-US')}`;

  // Filter out rejected / cancelled bookings
  const activeBookings = useMemo(() => {
    return bookings.filter((b) => {
      const s = String(b.status || '').toLowerCase();
      return s !== 'rejected' && s !== 'cancelled';
    });
  }, [bookings]);

  const pendingDueBookings = useMemo(() => {
    return activeBookings
      .filter((b) => resolveBookingPaymentBreakdown(b).due > 0)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  }, [activeBookings]);

  const settledBookings = useMemo(() => {
    return activeBookings
      .filter((b) => {
        const pay = resolveBookingPaymentBreakdown(b);
        return pay.due === 0 && (Boolean(b.dueCollectedAt) || pay.isFullPaid);
      })
      .sort((a, b) => {
        const tA = a.dueCollectedAt ? new Date(a.dueCollectedAt).getTime() : new Date(a.createdAt || 0).getTime();
        const tB = b.dueCollectedAt ? new Date(b.dueCollectedAt).getTime() : new Date(b.createdAt || 0).getTime();
        return tB - tA;
      });
  }, [activeBookings]);

  const displayedList = useMemo(() => {
    const source = subTab === 'pending' ? pendingDueBookings : settledBookings;
    const q = searchQuery.toLowerCase().trim();
    if (!q) return source;
    return source.filter(
      (b) =>
        b.name.toLowerCase().includes(q) ||
        b.phone.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q) ||
        b.sport.toLowerCase().includes(q) ||
        (b.transactionId && b.transactionId.toLowerCase().includes(q))
    );
  }, [subTab, pendingDueBookings, settledBookings, searchQuery]);

  const totalPendingDueAmount = useMemo(
    () => pendingDueBookings.reduce((sum, b) => sum + resolveBookingPaymentBreakdown(b).due, 0),
    [pendingDueBookings]
  );

  const totalDiscountGiven = useMemo(
    () => activeBookings.reduce((sum, b) => sum + resolveBookingPaymentBreakdown(b).discount, 0),
    [activeBookings]
  );

  const getFacilityIcon = (sport: SportType) => {
    switch (sport) {
      case 'Football Turf':
        return <Flame className="w-4 h-4 text-emerald-400 shrink-0" />;
      case 'Long Pitch Cricket':
        return <Trophy className="w-4 h-4 text-amber-400 shrink-0" />;
      case 'Short Pitch Cricket':
        return <Target className="w-4 h-4 text-orange-400 shrink-0" />;
      case 'Badminton Court':
        return <Zap className="w-4 h-4 text-cyan-400 shrink-0" />;
      case 'Swimming Pool':
        return <Waves className="w-4 h-4 text-sky-400 shrink-0" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="p-4 sm:p-6 rounded-2xl glass-panel border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <Banknote className="w-5 h-5 text-amber-400" />
              <span>Due Payment Collection</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Collect remaining balances on 30% &amp; 50% advance bookings, apply optional discounts, and print final paid vouchers.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSubTab('pending')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                subTab === 'pending'
                  ? 'bg-amber-500/20 border-amber-400/50 text-amber-200'
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <span>Pending Due</span>
              <span className="px-1.5 py-0.5 rounded-full bg-amber-500/25 text-[10px] font-black text-amber-300">
                {pendingDueBookings.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setSubTab('settled')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                subTab === 'settled'
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                  : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              <span>Recently Settled</span>
              <span className="px-1.5 py-0.5 rounded-full bg-emerald-500/25 text-[10px] font-black text-emerald-300">
                {settledBookings.length}
              </span>
            </button>
          </div>
        </div>

        {/* Quick KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-white/10">
          <div className="p-3.5 rounded-xl bg-amber-950/25 border border-amber-500/25">
            <span className="block text-[10px] uppercase font-bold tracking-wider text-amber-300">
              Pending Due Balance
            </span>
            <span className="text-xl font-black text-amber-400">
              {formatBDT(totalPendingDueAmount)}
            </span>
            <span className="block text-[11px] text-slate-400 mt-0.5">
              Across {pendingDueBookings.length} partial bookings
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-emerald-950/25 border border-emerald-500/25">
            <span className="block text-[10px] uppercase font-bold tracking-wider text-emerald-300">
              Settled / Full Paid
            </span>
            <span className="text-xl font-black text-emerald-400">
              {settledBookings.length}
            </span>
            <span className="block text-[11px] text-slate-400 mt-0.5">
              Ready for final voucher print
            </span>
          </div>

          <div className="p-3.5 rounded-xl bg-rose-950/20 border border-rose-500/20">
            <span className="block text-[10px] uppercase font-bold tracking-wider text-rose-300">
              Total Discounts Applied
            </span>
            <span className="text-xl font-black text-rose-300">
              {formatBDT(totalDiscountGiven)}
            </span>
            <span className="block text-[11px] text-slate-400 mt-0.5">
              Recorded across active bookings
            </span>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search customer name, phone, booking ID, or sport..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Mobile Cards (< md) */}
      <div className="block md:hidden space-y-3.5">
        {displayedList.length === 0 ? (
          <div className="p-8 rounded-2xl glass-panel border border-white/10 text-center space-y-2">
            <CheckCircle2 className="w-8 h-8 text-emerald-500/70 mx-auto" />
            <p className="text-sm font-bold text-slate-200">
              {subTab === 'pending'
                ? 'All dues are collected!'
                : 'No settled bookings match your search.'}
            </p>
          </div>
        ) : (
          displayedList.map((b) => {
            const pay = resolveBookingPaymentBreakdown(b);
            return (
              <div
                key={b.id}
                className="p-4 rounded-2xl glass-panel border border-white/10 space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span className="font-bold text-white text-sm block truncate">{b.name}</span>
                    <span className="font-mono text-[11px] text-slate-400">{b.id}</span>
                  </div>
                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                      pay.due > 0
                        ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                        : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                    }`}
                  >
                    {pay.due > 0 ? <Clock3 className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                    <span>{pay.due > 0 ? `${pay.percentage}% Paid` : 'Full Paid'}</span>
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                    {getFacilityIcon(b.sport)}
                    <span>{b.sport}</span>
                  </span>
                  <a
                    href={`tel:${b.phone}`}
                    className="inline-flex items-center gap-1 text-slate-300 hover:text-emerald-400"
                  >
                    <Phone className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{b.phone}</span>
                  </a>
                </div>

                <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 font-semibold text-slate-200">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" /> {b.date}
                  </span>
                  <span className="inline-flex items-center gap-1 font-medium text-amber-300">
                    <Clock className="w-3.5 h-3.5 text-amber-400" /> {b.timeSlot}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-black/25 border border-white/10">
                  <div>
                    <span className="block text-[10px] text-slate-400">Total</span>
                    <span className="font-bold text-white">{formatBDT(pay.total)}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-400">Paid</span>
                    <span className="font-bold text-emerald-400">{formatBDT(pay.paid)}</span>
                  </div>
                  <div className="text-right">
                    <span className="block text-[10px] text-slate-400">Due</span>
                    <span
                      className={`font-bold ${
                        pay.due > 0 ? 'text-amber-300' : 'text-emerald-400'
                      }`}
                    >
                      {formatBDT(pay.due)}
                    </span>
                  </div>
                </div>

                {(pay.discount > 0 || b.dueCollectedAt) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] px-1">
                    {pay.discount > 0 && (
                      <span className="inline-flex items-center gap-1 text-rose-300 font-semibold">
                        <Tag className="w-3 h-3" /> Discount: -{formatBDT(pay.discount)}
                      </span>
                    )}
                    {b.dueCollectedAt && (
                      <span className="text-emerald-300/90">
                        Settled via {b.duePaymentMethod || 'Cash'}
                      </span>
                    )}
                  </div>
                )}

                <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-2">
                  {canEdit && pay.due > 0 && (
                    <button
                      type="button"
                      onClick={() => onCollectDue(b)}
                      className="flex-1 min-w-[130px] py-2 px-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
                    >
                      <Banknote className="w-3.5 h-3.5 shrink-0" />
                      <span>Collect Due ({formatBDT(pay.due)})</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setVoucherBooking(b)}
                    className="flex-1 min-w-[120px] py-2 px-3 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Print Voucher</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop Table (>= md) */}
      <div className="hidden md:block rounded-2xl glass-panel border border-white/10 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-arena-surface border-b border-white/10 text-slate-400 uppercase text-[11px] font-bold tracking-wider">
                <th className="py-3.5 px-4">Customer</th>
                <th className="py-3.5 px-4">Facility</th>
                <th className="py-3.5 px-4">Date &amp; Slot</th>
                <th className="py-3.5 px-4">Total</th>
                <th className="py-3.5 px-4">Discount</th>
                <th className="py-3.5 px-4">Paid</th>
                <th className="py-3.5 px-4">Due</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {displayedList.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-slate-400">
                    {subTab === 'pending'
                      ? 'All booking dues are settled!'
                      : 'No settled bookings match your search.'}
                  </td>
                </tr>
              ) : (
                displayedList.map((b) => {
                  const pay = resolveBookingPaymentBreakdown(b);
                  return (
                    <tr key={b.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-white block">{b.name}</span>
                        <span className="text-[11px] text-slate-400">
                          {b.phone} • <span className="font-mono text-amber-300/80">{b.id}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="inline-flex items-center gap-1.5 font-semibold text-slate-200">
                          {getFacilityIcon(b.sport)}
                          <span>{b.sport}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-semibold text-white block">{b.date}</span>
                        <span className="text-[11px] text-amber-300">{b.timeSlot}</span>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-white">
                        {formatBDT(pay.total)}
                      </td>
                      <td className="py-3.5 px-4 font-bold">
                        {pay.discount > 0 ? (
                          <span className="text-rose-300">-{formatBDT(pay.discount)}</span>
                        ) : (
                          <span className="text-slate-500">৳0</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4">
                        <span className="font-bold text-emerald-400 block">
                          {formatBDT(pay.paid)}
                        </span>
                        <span className="text-[10px] text-slate-400">
                          {b.dueCollectedAt
                            ? `Settled (${b.duePaymentMethod || 'Cash'})`
                            : pay.isFullPaid
                            ? '100% Paid'
                            : `${pay.percentage}% Adv`}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-black">
                        <span className={pay.due > 0 ? 'text-amber-300' : 'text-emerald-400'}>
                          {formatBDT(pay.due)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {canEdit && pay.due > 0 && (
                            <button
                              type="button"
                              onClick={() => onCollectDue(b)}
                              className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-[11px] inline-flex items-center gap-1 shadow-sm transition-all cursor-pointer whitespace-nowrap"
                            >
                              <Banknote className="w-3.5 h-3.5" />
                              <span>Collect Due ({formatBDT(pay.due)})</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setVoucherBooking(b)}
                            className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-[11px] inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                          >
                            <Printer className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Print Voucher</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Printable Voucher Preview Modal */}
      <AnimatePresence>
        {voucherBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-md mx-auto my-6"
            >
              <BookingVoucher
                booking={voucherBooking}
                onClose={() => setVoucherBooking(null)}
                closeLabel="Close"
                isDefaultPrintable={true}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
