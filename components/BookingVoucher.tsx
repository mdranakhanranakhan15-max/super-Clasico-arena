'use client';

import React, { useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import { Printer, Download, CheckCircle2, XCircle, X } from 'lucide-react';
import { Booking } from '@/lib/types';
import { resolveBookingPaymentBreakdown } from '@/lib/data';

interface BookingVoucherProps {
  booking: Booking;
  onClose?: () => void;
  closeLabel?: string;
  isDefaultPrintable?: boolean;
}

export default function BookingVoucher({
  booking,
  onClose,
  closeLabel = 'Done / Close',
  isDefaultPrintable = true,
}: BookingVoucherProps) {
  const voucherRef = useRef<HTMLDivElement>(null);
  const captureRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState<boolean>(false);

  const {
    total: totalRate,
    discount: discountAmount,
    paid: paidNow,
    due: dueAtVenue,
    percentage: paidPercent,
    isFullPaid,
  } = resolveBookingPaymentBreakdown(booking);

  const durationHours = Math.max(1, Number(booking.durationHours) || 1);
  const durationLabel = `${durationHours} ${durationHours === 1 ? 'hr' : 'hrs'}`;
  const formatBDT = (amount: number) => `৳${amount.toLocaleString('en-US')}`;
  const paidLabel = isFullPaid
    ? discountAmount > 0
      ? 'Full Paid'
      : '100% Paid'
    : `${paidPercent}% Advance`;

  const normalizedStatus = (booking.status || '').toLowerCase();
  const statusConfig =
    normalizedStatus === 'approved'
      ? {
          label: 'Approved',
          badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
          icon: CheckCircle2,
        }
      : normalizedStatus === 'rejected'
      ? {
          label: 'Rejected',
          badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
          icon: XCircle,
        }
      : null;

  const StatusIcon = statusConfig?.icon;

  const handlePrint = () => {
    const el = voucherRef.current;
    if (!el || typeof document === 'undefined') {
      window.print();
      return;
    }

    const previouslyActive = Array.from(
      document.querySelectorAll('.printable-voucher-active')
    );
    previouslyActive.forEach((node) => node.classList.remove('printable-voucher-active'));
    el.classList.add('printable-voucher-active');

    const restore = () => {
      if (!isDefaultPrintable) {
        el.classList.remove('printable-voucher-active');
      }
      previouslyActive.forEach((node) => {
        if (node.getAttribute('data-default-printable') === 'true') {
          node.classList.add('printable-voucher-active');
        }
      });
      window.removeEventListener('afterprint', restore);
    };

    window.addEventListener('afterprint', restore);
    window.print();
  };

  const handleDownload = async () => {
    const node = captureRef.current;
    if (!node || isDownloading) return;

    setIsDownloading(true);
    try {
      const dataUrl = await toPng(node, {
        cacheBust: true,
        pixelRatio: 3,
        backgroundColor: '#ffffff',
        filter: (el) => {
          if (el instanceof HTMLElement && el.classList.contains('no-print')) {
            return false;
          }
          return true;
        },
      });

      const link = document.createElement('a');
      link.download = `Super-Clasico-Voucher-${booking.id}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (err) {
      console.error('Failed to download voucher PNG:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {/* Compact White Printable Receipt Card */}
      <div
        ref={voucherRef}
        data-default-printable={isDefaultPrintable ? 'true' : 'false'}
        className={`bg-white text-slate-900 rounded-xl shadow-2xl max-w-md mx-auto border border-slate-200 overflow-hidden ${
          isDefaultPrintable ? 'printable-voucher-active' : ''
        }`}
      >
        {/* Capturable & Printable Receipt Content (Excludes Action Buttons) */}
        <div ref={captureRef} className="bg-white text-slate-900 p-6">
          {/* Top Arena Header with Dark Pill Logo Container */}
          <div className="text-center pb-3">
            <div className="bg-[#0b131e] px-5 py-2.5 rounded-xl inline-flex items-center justify-center shadow-sm mb-3">
              <img
                src="/logo.png"
                alt="Super Clasico Arena"
                className="h-12 w-auto object-contain"
              />
            </div>
            <h2 className="text-lg font-black tracking-wider uppercase text-slate-900">
              SUPER CLASICO ARENA
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Eklaspur Bazar, Begumganj, Noakhali
            </p>
            <p className="text-xs font-semibold text-emerald-700 mt-0.5">
              WhatsApp: +880 1623-630930
            </p>
          </div>

          {/* Dashed Divider */}
          <div className="border-t border-dashed border-slate-300 my-3" />

          {/* Booking ID Row (No Pending Badge) */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div>
              <span className="block text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                Booking ID
              </span>
              <span className="text-base font-mono font-black text-slate-900 tracking-wide">
                {booking.id}
              </span>
            </div>

            {statusConfig && StatusIcon && (
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold border ${statusConfig.badgeClass}`}
              >
                <StatusIcon className="w-3.5 h-3.5 shrink-0" />
                <span>{statusConfig.label}</span>
              </span>
            )}
          </div>

          {/* Compact Details Rows */}
          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-3 py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Player Name</span>
              <span className="font-bold text-slate-900 text-right">{booking.name}</span>
            </div>

            <div className="flex items-center justify-between gap-3 py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Phone Number</span>
              <span className="font-semibold text-slate-900 text-right">{booking.phone}</span>
            </div>

            <div className="flex items-center justify-between gap-3 py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Sport Arena</span>
              <span className="font-bold text-emerald-700 text-right">{booking.sport}</span>
            </div>

            <div className="flex items-center justify-between gap-3 py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Match Date</span>
              <span className="font-bold text-slate-900 text-right">{booking.date}</span>
            </div>

            <div className="flex items-center justify-between gap-3 py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Time Slot &amp; Duration</span>
              <span className="font-bold text-slate-900 text-right">
                {booking.timeSlot} ({durationLabel})
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-1 border-b border-slate-100">
              <span className="text-slate-500 font-medium">Payment Method</span>
              <span className="font-bold text-slate-900 text-right">
                {booking.paymentMethod}
                {booking.duePaymentMethod ? ` + ${booking.duePaymentMethod} (Due)` : ''}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 py-1">
              <span className="text-slate-500 font-medium">Transaction ID (TrxID)</span>
              <span className="font-mono font-bold text-slate-900 text-right">
                {booking.transactionId}
              </span>
            </div>
          </div>

          {/* Dashed Divider */}
          <div className="border-t border-dashed border-slate-300 my-3" />

          {/* Payment Totals Breakdown */}
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-medium">Total Price</span>
              <span className="font-bold text-slate-900">{formatBDT(totalRate)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-slate-600 font-medium">Discount</span>
                <span className="font-bold text-rose-600">-{formatBDT(discountAmount)}</span>
              </div>
            )}
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-medium">Total Paid</span>
              <span className="font-extrabold text-emerald-700">
                {formatBDT(paidNow)} ({paidLabel})
              </span>
            </div>
            <div className="flex items-center justify-between pt-1.5 border-t border-slate-200">
              <span className="text-slate-700 font-bold">Remaining Due</span>
              <span
                className={`font-black ${
                  dueAtVenue === 0 ? 'text-emerald-700' : 'text-slate-900'
                }`}
              >
                {formatBDT(dueAtVenue)}
              </span>
            </div>
          </div>

          {/* Dashed Divider */}
          <div className="border-t border-dashed border-slate-300 my-3" />

          {/* Receipt Footer */}
          <div className="text-center space-y-1">
            <p className="text-[11px] font-semibold text-slate-700">
              Please show this voucher at the arena reception.
            </p>
            <p className="text-[10px] text-slate-400">
              Developed By <span className="font-semibold text-slate-600">CongoLine Solution</span>
            </p>
          </div>
        </div>

        {/* Action Buttons (Hidden when printing and excluded from PNG download) */}
        <div className="no-print px-6 pb-5 pt-3 border-t border-slate-200 bg-slate-50/70 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={handleDownload}
              disabled={isDownloading}
              className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer disabled:opacity-60"
            >
              {isDownloading ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 shrink-0" />
                  <span>Download Voucher</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 shadow-sm transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4 shrink-0" />
              <span>Print Voucher</span>
            </button>
          </div>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-slate-100 text-slate-800 font-bold text-xs sm:text-sm flex items-center justify-center gap-1.5 border border-slate-300 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 shrink-0" />
              <span>{closeLabel}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
