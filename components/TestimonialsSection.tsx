'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Star,
  Quote,
  ShieldCheck,
  MessageSquarePlus,
  X,
  AlertCircle,
  CheckCircle2,
  Send,
} from 'lucide-react';
import { ReviewItem } from '@/lib/types';

const FACILITY_OPTIONS = [
  'Football Turf',
  'Long Pitch Cricket',
  'Short Pitch Cricket',
  'Badminton Court',
  'Swimming Pool',
] as const;

const RATING_LABELS: Record<number, string> = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Great Experience',
  5: 'Outstanding!',
};

export default function TestimonialsSection() {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Review Form State
  const [name, setName] = useState<string>('');
  const [facility, setFacility] = useState<string>('Football Turf');
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const fetchReviews = useCallback(async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/reviews', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      }
    } catch (err) {
      console.error('Failed to load reviews:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    if (!name.trim()) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (!comment.trim() || comment.trim().length < 3) {
      setSubmitError('Please share a brief comment about your experience.');
      return;
    }

    setIsSubmitting(true);

    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          facility,
          rating,
          comment: comment.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success || !data.review) {
        setSubmitError(data.message || 'Could not submit your review. Please try again.');
        setIsSubmitting(false);
        return;
      }

      setReviews((prev) => [data.review, ...prev]);
      if (typeof window !== 'undefined') {
        window.dispatchEvent(new Event('super-clasico:stats-updated'));
      }
      setName('');
      setFacility('Football Turf');
      setRating(5);
      setHoveredRating(0);
      setComment('');
      setIsSubmitting(false);
      setIsModalOpen(false);
      setSuccessBanner('Thank you! Your review is now live.');
      setTimeout(() => setSuccessBanner(null), 4000);
    } catch (err: any) {
      setSubmitError(err?.message || 'Network error while submitting review.');
      setIsSubmitting(false);
    }
  };

  const averageRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviews.length).toFixed(1)
      : null;

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return '';
    }
  };

  return (
    <section id="reviews" className="py-20 relative bg-arena-dark/70 border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-panel border border-amber-500/30 text-amber-400 text-xs font-semibold mb-4">
            <Star className="w-3.5 h-3.5 fill-amber-400" />
            <span>PLAYER EXPERIENCES</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-black text-white tracking-tight mb-4">
            Real{' '}
            <span className="bg-gradient-to-r from-amber-400 to-emerald-400 bg-clip-text text-transparent">
              Player Reviews
            </span>
          </h2>

          <p className="text-slate-300 text-base sm:text-lg mb-6">
            Genuine feedback from players who have played at Super Clasico Arena.
            {averageRating && (
              <span className="block sm:inline sm:ml-2 mt-1 sm:mt-0 text-amber-400 font-bold">
                ★ {averageRating} average ({reviews.length}{' '}
                {reviews.length === 1 ? 'review' : 'reviews'})
              </span>
            )}
          </p>

          <button
            type="button"
            onClick={() => {
              setSubmitError(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-500/25 hover:scale-[1.03] active:scale-[0.98] transition-all cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
            <span>Write a Review</span>
          </button>
        </div>

        {/* Success Feedback Banner */}
        <AnimatePresence>
          {successBanner && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-md mx-auto mb-8 p-3.5 rounded-2xl bg-emerald-950/70 border border-emerald-500/40 text-emerald-200 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>{successBanner}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Reviews Grid / Loading / Empty State */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="p-8 rounded-3xl glass-card border border-white/5 animate-pulse space-y-4"
              >
                <div className="flex justify-between">
                  <div className="h-4 w-24 bg-white/10 rounded" />
                  <div className="h-5 w-24 bg-white/10 rounded-full" />
                </div>
                <div className="space-y-2 pt-4">
                  <div className="h-3.5 w-full bg-white/10 rounded" />
                  <div className="h-3.5 w-5/6 bg-white/10 rounded" />
                  <div className="h-3.5 w-2/3 bg-white/10 rounded" />
                </div>
                <div className="pt-4 border-t border-white/10 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/10" />
                  <div className="h-4 w-28 bg-white/10 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : reviews.length === 0 ? (
          <div className="max-w-xl mx-auto p-10 rounded-3xl glass-card border border-white/10 text-center space-y-4">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
              <Star className="w-7 h-7" />
            </div>
            <p className="text-slate-200 text-base sm:text-lg font-semibold">
              No reviews yet. Be the first to share your experience at Super Clasico Arena!
            </p>
            <button
              type="button"
              onClick={() => {
                setSubmitError(null);
                setIsModalOpen(true);
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-emerald-300 font-bold text-xs sm:text-sm transition-all cursor-pointer"
            >
              <MessageSquarePlus className="w-4 h-4" />
              <span>Share Your Review</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {reviews.map((review, index) => (
              <motion.div
                key={review.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.3) }}
                className="p-7 sm:p-8 rounded-3xl glass-card border border-white/5 flex flex-col justify-between hover:border-emerald-500/30 transition-all duration-300 relative group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="flex text-amber-400" aria-label={`${review.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-4 h-4 ${
                            star <= review.rating
                              ? 'fill-amber-400 text-amber-400'
                              : 'text-slate-600'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-semibold border border-emerald-500/20 truncate max-w-[160px]">
                      {review.facility}
                    </span>
                  </div>

                  <Quote className="w-7 h-7 text-slate-600 mb-2 group-hover:text-emerald-500/40 transition-colors" />

                  <p className="text-slate-300 text-sm leading-relaxed mb-6 italic break-words">
                    &ldquo;{review.comment}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-500 to-amber-400 flex items-center justify-center font-bold text-white text-sm uppercase shrink-0">
                    {review.name.trim()[0] || 'P'}
                  </div>
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5 truncate">
                      <span className="truncate">{review.name}</span>
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    </h4>
                    <span className="text-xs text-slate-400">
                      Player • {formatDate(review.createdAt)}
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Write a Review Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              className="w-full max-w-md mx-4 sm:mx-auto my-auto p-6 sm:p-7 rounded-3xl bg-arena-surface border border-white/15 shadow-2xl"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5">
                <div>
                  <h3 className="text-lg sm:text-xl font-black text-white">Write a Review</h3>
                  <p className="text-xs text-slate-400">
                    Share your experience at Super Clasico Arena
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => !isSubmitting && setIsModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                  aria-label="Close modal"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* Interactive 1-5 Star Rating */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-2">
                    Your Rating <span className="text-amber-400">*</span>
                  </label>
                  <div className="flex items-center justify-between p-3 rounded-2xl bg-arena-card/70 border border-white/10">
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((star) => {
                        const active = star <= (hoveredRating || rating);
                        return (
                          <button
                            key={star}
                            type="button"
                            onMouseEnter={() => setHoveredRating(star)}
                            onMouseLeave={() => setHoveredRating(0)}
                            onClick={() => setRating(star)}
                            className="p-1 transition-transform hover:scale-115 cursor-pointer"
                            aria-label={`Rate ${star} out of 5`}
                          >
                            <Star
                              className={`w-7 h-7 transition-colors ${
                                active
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-600 hover:text-amber-300'
                              }`}
                            />
                          </button>
                        );
                      })}
                    </div>
                    <span className="text-xs font-bold text-amber-400">
                      {RATING_LABELS[hoveredRating || rating]}
                    </span>
                  </div>
                </div>

                {/* Facility Dropdown */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Facility Played <span className="text-emerald-400">*</span>
                  </label>
                  <select
                    value={facility}
                    onChange={(e) => setFacility(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
                  >
                    {FACILITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Name Input */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Your Name <span className="text-emerald-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder=""
                    required
                    maxLength={80}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-500"
                  />
                </div>

                {/* Comment Textarea */}
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5">
                    Your Review <span className="text-emerald-400">*</span>
                  </label>
                  <textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder=""
                    required
                    rows={4}
                    maxLength={800}
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500 placeholder:text-slate-500 resize-none"
                  />
                </div>

                {submitError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{submitError}</span>
                  </div>
                )}

                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() => setIsModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/25 flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <>
                        <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        <span>Publishing...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Publish Review</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
