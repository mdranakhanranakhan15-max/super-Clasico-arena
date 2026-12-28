'use client';

import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  Calendar,
  Clock,
  Banknote,
  Wallet,
  AlertCircle,
  RefreshCw,
  Flame,
  Trophy,
  Target,
  Zap,
  Waves,
  CheckCircle2,
  Clock3,
  Phone,
  Tag,
} from 'lucide-react';
import { Booking, SportType } from '@/lib/types';
import { getBangladeshNow, resolveBookingPaymentBreakdown } from '@/lib/data';

interface ReportSummary {
  totalMatches: number;
  totalHours: number;
  totalBookingAmount: number;
  totalDiscount: number;
  totalCollected: number;
  totalPendingDue: number;
  approvedCount: number;
  pendingCount: number;
}

interface FacilityBreakdownRow {
  facility: string;
  matches: number;
  hours: number;
  totalAmount: number;
  discountAmount: number;
  collectedAmount: number;
  dueAmount: number;
}

type PresetKey = 'today' | 'this_month' | 'last_month' | 'all_time' | 'custom';

interface AdminReportsTabProps {
  refreshSignal: number;
}

function getPresetRange(preset: Exclude<PresetKey, 'custom'>): { from: string; to: string } {
  const bd = getBangladeshNow();
  const pad = (n: number) => String(n).padStart(2, '0');

  if (preset === 'today') {
    return { from: bd.dateStr, to: bd.dateStr };
  }

  if (preset === 'this_month') {
    const firstDay = `${bd.year}-${pad(bd.month)}-01`;
    const lastDayNum = new Date(Date.UTC(bd.year, bd.month, 0)).getUTCDate();
    const lastDay = `${bd.year}-${pad(bd.month)}-${pad(lastDayNum)}`;
    return { from: firstDay, to: lastDay };
  }

  if (preset === 'last_month') {
    const prevMonthYear = bd.month === 1 ? bd.year - 1 : bd.year;
    const prevMonth = bd.month === 1 ? 12 : bd.month - 1;
    const firstDay = `${prevMonthYear}-${pad(prevMonth)}-01`;
    const lastDayNum = new Date(Date.UTC(prevMonthYear, prevMonth, 0)).getUTCDate();
    const lastDay = `${prevMonthYear}-${pad(prevMonth)}-${pad(lastDayNum)}`;
    return { from: firstDay, to: lastDay };
  }

  return { from: '', to: '' };
}

export default function AdminReportsTab({ refreshSignal }: AdminReportsTabProps) {
  const initialRange = getPresetRange('this_month');
  const [activePreset, setActivePreset] = useState<PresetKey>('this_month');
  const [fromDate, setFromDate] = useState<string>(initialRange.from);
  const [toDate, setToDate] = useState<string>(initialRange.to);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<ReportSummary>({
    totalMatches: 0,
    totalHours: 0,
    totalBookingAmount: 0,
    totalDiscount: 0,
    totalCollected: 0,
    totalPendingDue: 0,
    approvedCount: 0,
    pendingCount: 0,
  });
  const [facilityBreakdown, setFacilityBreakdown] = useState<FacilityBreakdownRow[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  const fetchReport = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (fromDate) params.set('from', fromDate);
      if (toDate) params.set('to', toDate);
      const qs = params.toString();
      const res = await fetch(`/api/reports${qs ? `?${qs}` : ''}`, {
        cache: 'no-store',
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setError(data.message || 'Failed to load reports.');
        setIsLoading(false);
        return;
      }
      setSummary({
        totalMatches: data.summary?.totalMatches || 0,
        totalHours: data.summary?.totalHours || 0,
        totalBookingAmount: data.summary?.totalBookingAmount || 0,
        totalDiscount: data.summary?.totalDiscount || 0,
        totalCollected: data.summary?.totalCollected || 0,
        totalPendingDue: data.summary?.totalPendingDue || 0,
        approvedCount: data.summary?.approvedCount || 0,
        pendingCount: data.summary?.pendingCount || 0,
      });
      setFacilityBreakdown(Array.isArray(data.facilityBreakdown) ? data.facilityBreakdown : []);
      setBookings(Array.isArray(data.bookings) ? data.bookings : []);
    } catch {
      setError('Network error while fetching reports.');
    } finally {
      setIsLoading(false);
    }
  }, [fromDate, toDate]);

  useEffect(() => {
    fetchReport();
  }, [fetchReport, refreshSignal]);

  const handlePresetClick = (preset: Exclude<PresetKey, 'custom'>) => {
    const range = getPresetRange(preset);
    setActivePreset(preset);
    setFromDate(range.from);
    setToDate(range.to);
  };

  const formatBDT = (amount: number) => `৳${Math.max(0, Math.round(amount)).toLocaleString('en-US')}`;

  const getFacilityIcon = (name: string) => {
    switch (name as SportType) {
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
      default:
        return <BarChart3 className="w-4 h-4 text-slate-400 shrink-0" />;
    }
  };

  const netBillable = Math.max(0, summary.totalBookingAmount - summary.totalDiscount);
  const collectionRate =
    netBillable > 0
      ? Math.min(100, Math.round((summary.totalCollected / netBillable) * 100))
      : 0;

  return (
    <div className="space-y-6">
      {/* Header + Date Range Filter Bar */}
      <div className="p-4 sm:p-6 rounded-2xl glass-panel border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-emerald-400" />
              <span>Date-Range &amp; Monthly Reports</span>
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Financial, discount, and match analytics across active bookings (cancelled/rejected excluded).
            </p>
          </div>

          <button
            type="button"
            onClick={fetchReport}
            disabled={isLoading}
            className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-emerald-400' : ''}`} />
            <span>Refresh Report</span>
          </button>
        </div>

        {/* Presets + Date Inputs */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pt-3 border-t border-white/10">
          {/* Quick Presets */}
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { key: 'today', label: 'Today' },
                { key: 'this_month', label: 'This Month' },
                { key: 'last_month', label: 'Last Month' },
                { key: 'all_time', label: 'All Time' },
              ] as const
            ).map((preset) => {
              const isSelected = activePreset === preset.key;
              return (
                <button
                  key={preset.key}
                  type="button"
                  onClick={() => handlePresetClick(preset.key)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-emerald-600/25 border-emerald-400/60 text-emerald-300 shadow-sm'
                      : 'bg-white/[0.03] border-white/10 text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          {/* From Date & To Date Pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full lg:w-auto">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => {
                  setFromDate(e.target.value);
                  setActivePreset('custom');
                }}
                className="w-full px-3 py-2 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={toDate}
                min={fromDate || undefined}
                onChange={(e) => {
                  setToDate(e.target.value);
                  setActivePreset('custom');
                }}
                className="w-full px-3 py-2 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>
          </div>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* 5 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <div className="p-4 sm:p-5 rounded-2xl glass-card border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Total Matches
            </span>
            <Calendar className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{summary.totalMatches}</span>
            <span className="text-xs font-bold text-emerald-400">
              • {summary.totalHours} {summary.totalHours === 1 ? 'Hr' : 'Hrs'}
            </span>
          </div>
          <span className="block text-[11px] text-slate-400 mt-1">
            {summary.approvedCount} Approved • {summary.pendingCount} Pending
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl glass-card border border-white/10">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Gross Booking
            </span>
            <Wallet className="w-4 h-4 text-sky-400" />
          </div>
          <span className="text-2xl font-black text-white block">
            {formatBDT(summary.totalBookingAmount)}
          </span>
          <span className="block text-[11px] text-slate-400 mt-1">
            Total gross slot value
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl glass-card border border-rose-500/25 bg-rose-950/15">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-rose-300">
              Total Discount
            </span>
            <Tag className="w-4 h-4 text-rose-400" />
          </div>
          <span className="text-2xl font-black text-rose-300 block">
            {formatBDT(summary.totalDiscount)}
          </span>
          <span className="block text-[11px] text-rose-300/75 mt-1">
            Discounts given at due collection
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl glass-card border border-emerald-500/25 bg-emerald-950/20">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
              Net Collected
            </span>
            <Banknote className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="text-2xl font-black text-emerald-400 block">
            {formatBDT(summary.totalCollected)}
          </span>
          <span className="block text-[11px] text-emerald-300/80 mt-1">
            {collectionRate}% of net billable
          </span>
        </div>

        <div className="p-4 sm:p-5 rounded-2xl glass-card border border-amber-500/25 bg-amber-950/15">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Pending Due
            </span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <span className="text-2xl font-black text-amber-400 block">
            {formatBDT(summary.totalPendingDue)}
          </span>
          <span className="block text-[11px] text-amber-300/80 mt-1">
            Remaining balance to collect
          </span>
        </div>
      </div>

      {/* Facility-Wise Breakdown */}
      <div className="p-5 sm:p-6 rounded-2xl glass-panel border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="text-sm sm:text-base font-black text-white">
            Facility-wise Breakdown
          </h3>
          <span className="text-xs text-slate-400">
            {fromDate && toDate
              ? `${fromDate} to ${toDate}`
              : fromDate
              ? `From ${fromDate}`
              : toDate
              ? `Up to ${toDate}`
              : 'All Time'}
          </span>
        </div>

        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">
            Calculating facility breakdown...
          </div>
        ) : facilityBreakdown.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400">
            No active bookings recorded in this date range.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {facilityBreakdown.map((row) => {
              const sharePct =
                summary.totalBookingAmount > 0
                  ? Math.round((row.totalAmount / summary.totalBookingAmount) * 100)
                  : 0;
              return (
                <div
                  key={row.facility}
                  className="p-4 rounded-xl bg-white/[0.03] border border-white/10 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {getFacilityIcon(row.facility)}
                      <span className="text-sm font-bold text-white truncate">
                        {row.facility}
                      </span>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-[11px] font-bold text-slate-200 shrink-0">
                      {row.matches} {row.matches === 1 ? 'Match' : 'Matches'} • {row.hours}h
                    </span>
                  </div>

                  {/* Revenue Share Bar */}
                  <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-teal-400"
                      style={{ width: `${Math.max(4, sharePct)}%` }}
                    />
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div>
                      <span className="block text-[10px] text-slate-400">Gross</span>
                      <span className="font-bold text-white">{formatBDT(row.totalAmount)}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Discount</span>
                      <span className="font-bold text-rose-300">
                        {row.discountAmount > 0 ? `-${formatBDT(row.discountAmount)}` : '৳0'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Collected</span>
                      <span className="font-bold text-emerald-400">
                        {formatBDT(row.collectedAmount)}
                      </span>
                    </div>
                    <div className="sm:text-right">
                      <span className="block text-[10px] text-slate-400">Due</span>
                      <span
                        className={`font-bold ${
                          row.dueAmount > 0 ? 'text-amber-300' : 'text-emerald-400'
                        }`}
                      >
                        {formatBDT(row.dueAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Filtered Bookings List for Date Range */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm sm:text-base font-black text-white">
            Filtered Bookings ({bookings.length})
          </h3>
        </div>

        {/* Mobile Cards (< md) */}
        <div className="block md:hidden space-y-3">
          {bookings.length === 0 ? (
            <div className="p-8 rounded-2xl glass-panel border border-white/10 text-center text-xs text-slate-400">
              No bookings found for this date range.
            </div>
          ) : (
            bookings.map((b) => {
              const pay = resolveBookingPaymentBreakdown(b);
              return (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl glass-panel border border-white/10 space-y-3 text-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <span className="font-bold text-white block truncate">{b.name}</span>
                      <span className="text-[11px] font-mono text-slate-400">{b.id}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                        b.status === 'approved'
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                      }`}
                    >
                      {b.status === 'approved' ? (
                        <CheckCircle2 className="w-3 h-3" />
                      ) : (
                        <Clock3 className="w-3 h-3" />
                      )}
                      <span className="capitalize">{b.status}</span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-slate-300">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-white">
                      {getFacilityIcon(b.sport)}
                      <span>{b.sport}</span>
                    </span>
                    <a href={`tel:${b.phone}`} className="inline-flex items-center gap-1 text-slate-300">
                      <Phone className="w-3 h-3 text-emerald-400" />
                      <span>{b.phone}</span>
                    </a>
                  </div>

                  <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                    <span className="text-slate-200 font-semibold">{b.date}</span>
                    <span className="text-amber-300 font-medium">{b.timeSlot}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-black/25 border border-white/10">
                    <div>
                      <span className="block text-[10px] text-slate-400">Gross</span>
                      <span className="font-bold text-white">{formatBDT(pay.total)}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Discount</span>
                      <span className="font-bold text-rose-300">
                        {pay.discount > 0 ? `-${formatBDT(pay.discount)}` : '৳0'}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">Net Paid</span>
                      <span className="font-bold text-emerald-400">{formatBDT(pay.paid)}</span>
                    </div>
                    <div>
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
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table (>= md) */}
        <div className="hidden md:block rounded-2xl glass-panel border border-white/10 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-arena-surface border-b border-white/10 text-slate-400 uppercase text-[11px] font-bold tracking-wider">
                  <th className="py-3.5 px-4">Customer</th>
                  <th className="py-3.5 px-4">Facility</th>
                  <th className="py-3.5 px-4">Date &amp; Slot</th>
                  <th className="py-3.5 px-4">Gross</th>
                  <th className="py-3.5 px-4">Discount</th>
                  <th className="py-3.5 px-4">Net Paid</th>
                  <th className="py-3.5 px-4">Due</th>
                  <th className="py-3.5 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {bookings.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="py-10 text-center text-slate-400">
                      No bookings found for this date range.
                    </td>
                  </tr>
                ) : (
                  bookings.map((b) => {
                    const pay = resolveBookingPaymentBreakdown(b);
                    return (
                      <tr key={b.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-white block">{b.name}</span>
                          <span className="text-[11px] text-slate-400">
                            {b.phone} • <span className="font-mono">{b.id}</span>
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
                            {pay.isFullPaid ? 'Full Paid' : `${pay.percentage}% Adv`}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 font-bold">
                          <span className={pay.due > 0 ? 'text-amber-300' : 'text-emerald-400'}>
                            {formatBDT(pay.due)}
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                              b.status === 'approved'
                                ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                                : 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                            }`}
                          >
                            <span className="capitalize">{b.status}</span>
                          </span>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
