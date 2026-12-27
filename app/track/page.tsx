'use client';

import React, { useState, useEffect, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ShieldCheck,
  AlertCircle,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import BookingVoucher from '@/components/BookingVoucher';
import { Booking } from '@/lib/types';

function TrackBookingContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get('q') || '';

  const [query, setQuery] = useState<string>(initialQuery);
  const [results, setResults] = useState<Booking[]>([]);
  const [hasSearched, setHasSearched] = useState<boolean>(false);
  const [isSearching, setIsSearching] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const performSearch = useCallback(async (searchTerm: string) => {
    const trimmed = searchTerm.trim();
    if (!trimmed) {
      setError('Please enter your Phone Number or Transaction ID (TrxID).');
      return;
    }

    setIsSearching(true);
    setError(null);
    setHasSearched(true);

    try {
      const res = await fetch(
        `/api/bookings/track?q=${encodeURIComponent(trimmed)}`,
        { cache: 'no-store' }
      );
      const data = await res.json();

      if (!res.ok || !data.success) {
        setError(data.message || 'Unable to search bookings right now.');
        setResults([]);
      } else {
        setResults(Array.isArray(data.bookings) ? data.bookings : []);
      }
    } catch {
      setError('Network error while checking booking status. Please try again.');
      setResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  useEffect(() => {
    if (initialQuery.trim()) {
      setQuery(initialQuery);
      performSearch(initialQuery);
    }
  }, [initialQuery, performSearch]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(query);
  };

  return (
    <main className="flex-1 pt-36 pb-24 relative overflow-hidden">
      {/* Ambient Background Glows */}
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-emerald-500/15 rounded-full blur-[150px] pointer-events-none" />
      <div className="absolute bottom-20 right-10 w-[450px] h-[450px] bg-amber-500/10 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Back Home Link */}
        <div className="mb-6">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-emerald-400 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Super Clasico Arena</span>
          </Link>
        </div>

        {/* Page Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-emerald-500/30 text-emerald-400 text-xs font-semibold mb-4">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span>INSTANT STATUS & DIGITAL TICKET</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-3">
            Track Your{' '}
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-amber-400 bg-clip-text text-transparent">
              Booking Status
            </span>
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Enter your <strong className="text-white">Booking ID</strong>,{' '}
            <strong className="text-white">Phone Number</strong>, or{' '}
            <strong className="text-white">Transaction ID (TrxID)</strong> to view your live
            verification status and print your Booking Voucher.
          </p>
        </div>

        {/* Search Card */}
        <div className="p-6 sm:p-8 rounded-3xl glass-panel border border-white/15 shadow-2xl mb-10">
          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Booking ID, Phone Number, or Transaction ID"
                className="w-full pl-12 pr-4 py-4 rounded-2xl glass-input text-white text-sm sm:text-base focus:outline-none focus:border-emerald-400 placeholder:text-slate-500"
              />
            </div>

            <button
              type="submit"
              disabled={isSearching}
              className="px-7 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-black text-sm sm:text-base shadow-xl shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shrink-0"
            >
              {isSearching ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Checking...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Check Status</span>
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs sm:text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {hasSearched && !isSearching && !error && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {results.length === 0 ? (
                <div className="p-10 rounded-3xl glass-panel border border-white/10 text-center space-y-3">
                  <div className="w-14 h-14 rounded-2xl bg-slate-800/80 border border-white/10 flex items-center justify-center mx-auto text-slate-400">
                    <Search className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-bold text-white">No Matching Bookings Found</h3>
                  <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
                    We couldn&apos;t find any reservation matching{' '}
                    <span className="font-mono text-amber-300">&quot;{query}&quot;</span>. Please
                    double-check your phone number or Transaction ID (TrxID) and try again.
                  </p>
                  <div className="pt-2">
                    <Link
                      href="/#booking-section"
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all"
                    >
                      Book a New Slot
                    </Link>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-xs text-slate-400 px-1">
                    <span>
                      Found <strong className="text-white">{results.length}</strong>{' '}
                      {results.length === 1 ? 'booking' : 'bookings'} matching your search
                    </span>
                    <button
                      type="button"
                      onClick={() => performSearch(query)}
                      className="text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
                    >
                      Refresh Status
                    </button>
                  </div>

                  {results.map((booking, index) => {
                    const normalizedStatus = (booking.status || 'pending').toLowerCase();
                    const isRejected = normalizedStatus === 'rejected';
                    const isPending = normalizedStatus === 'pending';

                    return (
                      <motion.div
                        key={booking.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="space-y-3"
                      >
                        <BookingVoucher
                          booking={booking}
                          isDefaultPrintable={index === 0}
                        />

                        {(isPending || isRejected) && (
                          <div
                            className={`no-print max-w-md mx-auto p-3.5 rounded-xl border text-xs flex items-start gap-2.5 ${
                              isRejected
                                ? 'bg-rose-950/50 border-rose-500/35 text-rose-200'
                                : 'bg-amber-950/50 border-amber-500/35 text-amber-200'
                            }`}
                          >
                            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>
                              {isRejected
                                ? 'Your Transaction ID could not be verified. Please contact us on WhatsApp (+880 1623-630930) or submit a new booking.'
                                : 'Your booking is awaiting admin verification of your Transaction ID. Check back shortly!'}
                            </span>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </main>
  );
}

export default function TrackBookingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-arena-dark text-slate-100">
      <Navbar />
      <Suspense
        fallback={
          <main className="flex-1 pt-40 pb-24 flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          </main>
        }
      >
        <TrackBookingContent />
      </Suspense>
      <Footer />
    </div>
  );
}
