'use client';

import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Calendar,
  Clock,
  User,
  Phone,
  CheckCircle2,
  AlertCircle,
  Clock3,
  Search,
  Filter,
  Plus,
  Trash2,
  RefreshCw,
  LogOut,
  ShieldCheck,
  Flame,
  Target,
  Zap,
  Waves,
  DollarSign,
  CreditCard,
  Lock,
  ArrowLeft,
  X,
  XCircle,
  Check,
  Sparkles,
  Layers,
  Receipt,
  ExternalLink,
  Smartphone,
  MessageCircle,
  Volume2,
  VolumeX,
  Copy,
  Star,
  Users,
  KeyRound,
  Banknote,
  Menu,
  BarChart3,
} from 'lucide-react';
import { useBookings } from '@/context/BookingContext';
import {
  AdminUserProfile,
  Booking,
  BookingStatus,
  PaymentMethod,
  PaymentPercentage,
  ReviewItem,
  SportType,
} from '@/lib/types';
import {
  FACILITIES,
  getTimeSlotsForSport,
  getSlotPrice,
  formatPriceForSport,
  getBangladeshTodayDateStr,
  isSlotInPast,
  computePaymentAmounts,
  resolveBookingPaymentBreakdown,
} from '@/lib/data';
import ChangePasswordModal from '@/components/admin/ChangePasswordModal';
import AdminUsersTab from '@/components/admin/AdminUsersTab';
import CollectDueModal from '@/components/admin/CollectDueModal';
import AdminDueCollectionTab from '@/components/admin/AdminDueCollectionTab';
import AdminReportsTab from '@/components/admin/AdminReportsTab';

export default function AdminDashboardPage() {
  const {
    bookings,
    isLoading,
    updateStatus,
    removeBooking,
    refreshBookings,
    addBooking,
    getSlotLockInfo,
  } = useBookings();

  // Real MongoDB Session Auth State
  const [currentUser, setCurrentUser] = useState<AdminUserProfile | null>(null);
  const [authChecked, setAuthChecked] = useState<boolean>(false);
  const [loginUsername, setLoginUsername] = useState<string>('admin');
  const [loginPassword, setLoginPassword] = useState<string>('');
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState<boolean>(false);

  // Derived Role & Granular Permissions
  const isMainAdmin = currentUser?.role === 'main_admin';
  const canEdit = isMainAdmin || Boolean(currentUser?.permissions?.canEdit);
  const canDelete = isMainAdmin || Boolean(currentUser?.permissions?.canDelete);
  const canManualBook = isMainAdmin || Boolean(currentUser?.permissions?.canManualBook);

  // Active Admin Tab ('bookings' | 'due_collection' | 'reports' | 'reviews' | 'users') & Mobile Drawer state
  const [activeTab, setActiveTab] = useState<
    'bookings' | 'due_collection' | 'reports' | 'reviews' | 'users'
  >('bookings');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);

  // Due Payment Collection Modal & Reports Refresh Signal
  const [dueModalBooking, setDueModalBooking] = useState<Booking | null>(null);
  const [reportsRefreshSignal, setReportsRefreshSignal] = useState<number>(0);

  // Reviews Moderation State
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState<boolean>(false);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);

  // Table Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSportFilter, setSelectedSportFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Modal State for Admin Manual Booking (Walk-in / Phone)
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newCustomerName, setNewCustomerName] = useState<string>('');
  const [newCustomerPhone, setNewCustomerPhone] = useState<string>('');
  const [newCustomerEmail, setNewCustomerEmail] = useState<string>('');
  const [newSport, setNewSport] = useState<SportType>('Football Turf');
  const [newDate, setNewDate] = useState<string>(() => getBangladeshTodayDateStr());
  const [newTimeSlot, setNewTimeSlot] = useState<string>('07:00 PM - 08:00 PM');
  const [newPaymentPercent, setNewPaymentPercent] = useState<'30' | '50' | '100'>('50');
  const [newPaymentMethod, setNewPaymentMethod] = useState<PaymentMethod>('Cash');
  const [newTransactionId, setNewTransactionId] = useState<string>('');
  const [newNotes, setNewNotes] = useState<string>('');
  const [isSavingManual, setIsSavingManual] = useState<boolean>(false);
  const [addModalError, setAddModalError] = useState<string | null>(null);

  // Toast feedback & inline conflict alert
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);
  const [conflictAlert, setConflictAlert] = useState<string | null>(null);

  // Real-time New Booking Notification Sound state & refs
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  const soundEnabledRef = useRef<boolean>(true);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const knownBookingIdsRef = useRef<Set<string> | null>(null);
  const knownBookingCountRef = useRef<number | null>(null);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  }, []);

  // Build or resume Web Audio API AudioContext
  const ensureAudioContext = useCallback((): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    if (audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  // Synthesize a clear 3-note ascending chime using the browser's built-in Web Audio API
  const playNotificationChime = useCallback(() => {
    try {
      const ctx = ensureAudioContext();
      if (!ctx) return;

      const now = ctx.currentTime;
      const notes = [
        { freq: 587.33, start: 0, duration: 0.18 }, // D5
        { freq: 783.99, start: 0.13, duration: 0.2 }, // G5
        { freq: 1174.66, start: 0.26, duration: 0.35 }, // D6
      ];

      notes.forEach((note) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(note.freq, now + note.start);

        gain.gain.setValueAtTime(0.0001, now + note.start);
        gain.gain.exponentialRampToValueAtTime(0.28, now + note.start + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + note.start + note.duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start(now + note.start);
        osc.stop(now + note.start + note.duration + 0.02);
      });
    } catch (err) {
      console.warn('Web Audio API chime skipped:', err);
    }
  }, [ensureAudioContext]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundEnabledRef.current = next;
      if (next) {
        // Unlock AudioContext on click gesture and play a quick confirmation chime
        ensureAudioContext();
        playNotificationChime();
        showToast('Booking alert sound enabled');
      } else {
        showToast('Booking alert sound muted');
      }
      return next;
    });
  };

  // Unlock AudioContext on the first user interaction on the admin page
  useEffect(() => {
    const unlock = () => {
      if (soundEnabledRef.current) {
        ensureAudioContext();
      }
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    window.addEventListener('keydown', unlock, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [ensureAudioContext]);

  // Automatic 10-second polling for new bookings (active regardless of login state while tab is open)
  useEffect(() => {
    let isMounted = true;

    const pollBookings = async () => {
      try {
        const res = await fetch('/api/bookings', { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        if (!isMounted || !data.success || !Array.isArray(data.bookings)) return;

        const fetched: Booking[] = data.bookings;
        const fetchedIds = new Set(fetched.map((b) => b.id));

        if (knownBookingIdsRef.current === null) {
          // Baseline snapshot on first load — do not chime
          knownBookingIdsRef.current = fetchedIds;
          knownBookingCountRef.current = fetched.length;
          return;
        }

        const newlyArrived = fetched.filter((b) => !knownBookingIdsRef.current!.has(b.id));
        const countIncreased =
          knownBookingCountRef.current !== null && fetched.length > knownBookingCountRef.current;

        knownBookingIdsRef.current = fetchedIds;
        knownBookingCountRef.current = fetched.length;

        if (newlyArrived.length > 0 || countIncreased) {
          if (soundEnabledRef.current) {
            playNotificationChime();
          }
          const latest = newlyArrived[0] || fetched[0];
          if (latest) {
            showToast(`New booking received from ${latest.name} (${latest.sport})!`);
          }
          await refreshBookings();
        }
      } catch (err) {
        console.warn('Admin polling error:', err);
      }
    };

    // Establish initial baseline right away, then poll every 10 seconds
    pollBookings();
    const intervalId = setInterval(pollBookings, 10000);

    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, [playNotificationChime, refreshBookings, showToast]);

  // Build 1-Click WhatsApp confirmation URL (prepends 88 if Bangladeshi number starts with 01)
  const buildWhatsAppUrl = (booking: Booking): string => {
    let digits = (booking.phone || '').replace(/\D/g, '');
    if (digits.startsWith('01')) {
      digits = `88${digits}`;
    }
    const facilityName = booking.sport || 'Sports Arena';
    const message = `Hello ${booking.name}, your booking for *${facilityName}* at Super Clasico Arena on ${booking.date} at ${booking.timeSlot} is CONFIRMED! Thank you for booking with us.`;
    return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
  };

  const handleCopyTrxId = async (trxId?: string) => {
    if (!trxId) return;
    try {
      await navigator.clipboard.writeText(trxId);
      showToast(`Copied TrxID: ${trxId}`);
    } catch {
      // ignore clipboard errors
    }
  };

  // Check existing MongoDB-backed admin session cookie on mount
  useEffect(() => {
    let active = true;
    async function checkSession() {
      try {
        const res = await fetch('/api/admin/auth', { cache: 'no-store' });
        const data = await res.json().catch(() => ({}));
        if (active && res.ok && data.authenticated && data.user) {
          setCurrentUser(data.user);
        } else if (active) {
          setCurrentUser(null);
        }
      } catch {
        if (active) setCurrentUser(null);
      } finally {
        if (active) setAuthChecked(true);
      }
    }
    checkSession();
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setIsLoggingIn(true);

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUsername.trim().toLowerCase(),
          password: loginPassword,
        }),
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok || !data.success || !data.user) {
        setLoginError(data.message || 'Invalid username or password.');
        setIsLoggingIn(false);
        return;
      }

      setCurrentUser(data.user);
      setLoginPassword('');
      setActiveTab('bookings');
      setIsLoggingIn(false);
      await Promise.all([refreshBookings(), fetchReviews()]);
      showToast(`Signed in as @${data.user.username}`);
    } catch (err: any) {
      setLoginError(err?.message || 'Unable to sign in. Please try again.');
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/admin/auth', { method: 'DELETE' });
    } catch {
      // ignore
    }
    setCurrentUser(null);
    setActiveTab('bookings');
    showToast('Signed out');
  };

  const fetchReviews = useCallback(async () => {
    try {
      setIsLoadingReviews(true);
      const res = await fetch('/api/reviews', { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (data.success && Array.isArray(data.reviews)) {
          setReviews(data.reviews);
        }
      }
    } catch (err) {
      console.warn('Error fetching reviews in admin:', err);
    } finally {
      setIsLoadingReviews(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleDeleteReview = async (reviewId: string, reviewerName: string) => {
    if (!confirm(`Delete review by ${reviewerName}?`)) return;
    setDeletingReviewId(reviewId);
    try {
      const res = await fetch(`/api/reviews/${encodeURIComponent(reviewId)}`, {
        method: 'DELETE',
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.success) {
        setReviews((prev) => prev.filter((r) => r.id !== reviewId));
        showToast(`Review by ${reviewerName} deleted`);
      } else {
        showToast(data.message || 'Failed to delete review', 'error');
      }
    } catch (err: any) {
      showToast(err?.message || 'Error deleting review', 'error');
    } finally {
      setDeletingReviewId(null);
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await Promise.all([refreshBookings(), fetchReviews()]);
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('Database synced in real time');
    }, 350);
  };

  const handleSetStatus = async (id: string, nextStatus: BookingStatus) => {
    setUpdatingId(id);
    setConflictAlert(null);
    const res = await updateStatus(id, nextStatus);
    setUpdatingId(null);

    if (res.success) {
      if (nextStatus === 'approved') {
        showToast(`Booking ${id} approved — slot is now marked as Booked!`);
      } else if (nextStatus === 'rejected') {
        showToast(`Booking ${id} rejected — slot remains available.`);
      } else {
        showToast(`Booking ${id} set to pending.`);
      }
    } else {
      const errMsg = res.error || `Failed to update booking ${id}`;
      setConflictAlert(errMsg);
      showToast(errMsg, 'error');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!canDelete) {
      showToast('You do not have permission to delete bookings.', 'error');
      return;
    }
    if (confirm(`Are you sure you want to remove reservation for ${name} (${id})?`)) {
      const res = await removeBooking(id);
      if (res.success) {
        showToast(`Booking ${id} removed`);
      } else {
        showToast(res.error || 'Failed to remove booking', 'error');
      }
    }
  };

  const handleCreateManualBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddModalError(null);

    if (!canManualBook) {
      setAddModalError('You do not have permission to create manual bookings.');
      return;
    }
    if (!newCustomerName.trim()) {
      setAddModalError('Customer name is required');
      return;
    }
    if (!newCustomerPhone.trim()) {
      setAddModalError('Customer phone is required');
      return;
    }

    if (isSlotInPast(newDate, newTimeSlot)) {
      setAddModalError('Cannot book a past date or a time slot that has already started.');
      return;
    }

    const slotLock = getSlotLockInfo(newDate, newSport, newTimeSlot);
    if (slotLock) {
      setAddModalError(
        'This time slot is already booked or pending approval on this pitch. Please choose another slot.'
      );
      return;
    }

    const total = getSlotPrice(newSport, newTimeSlot);
    const pctNum = Number(newPaymentPercent) as PaymentPercentage;
    const calc = computePaymentAmounts(total, pctNum);
    const trxId =
      newTransactionId.trim() ||
      (newPaymentMethod === 'Cash'
        ? `CASH-${Math.floor(100000 + Math.random() * 900000)}`
        : `${newPaymentMethod.toUpperCase()}-${Math.floor(100000 + Math.random() * 900000)}`);

    setIsSavingManual(true);
    const res = await addBooking({
      name: newCustomerName,
      phone: newCustomerPhone,
      email: newCustomerEmail.trim() || undefined,
      sport: newSport,
      date: newDate,
      timeSlot: newTimeSlot,
      totalPrice: calc.totalPrice,
      advanceAmount: calc.paidAmount,
      paymentPercentage: calc.paymentPercentage,
      paidAmount: calc.paidAmount,
      dueAmount: calc.dueAmount,
      paymentStatus: calc.paymentStatus,
      paymentMethod: newPaymentMethod,
      transactionId: trxId,
      status: 'approved',
      isManualBooking: true,
      notes: newNotes ? `[Admin Entry] ${newNotes}` : '[Admin Entry]',
    });
    setIsSavingManual(false);

    if (res.success) {
      if (res.booking?.id && knownBookingIdsRef.current) {
        knownBookingIdsRef.current.add(res.booking.id);
        knownBookingCountRef.current = (knownBookingCountRef.current ?? 0) + 1;
      }
      setIsAddModalOpen(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
      setNewCustomerEmail('');
      setNewTransactionId('');
      setNewNotes('');
      showToast('Manual booking created & approved immediately!');
    } else {
      setAddModalError(res.error || 'Failed to save booking. Slot might be booked.');
    }
  };

  // Filtered Bookings Logic
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !query ||
        b.name.toLowerCase().includes(query) ||
        b.phone.toLowerCase().includes(query) ||
        b.id.toLowerCase().includes(query) ||
        (b.transactionId && b.transactionId.toLowerCase().includes(query)) ||
        (b.paymentMethod && b.paymentMethod.toLowerCase().includes(query)) ||
        (b.email && b.email.toLowerCase().includes(query)) ||
        b.sport.toLowerCase().includes(query);

      const matchesSport = selectedSportFilter === 'ALL' || b.sport === selectedSportFilter;
      const matchesStatus = selectedStatusFilter === 'ALL' || b.status === selectedStatusFilter;
      const matchesDate = !selectedDateFilter || b.date === selectedDateFilter;

      return matchesSearch && matchesSport && matchesStatus && matchesDate;
    });
  }, [bookings, searchQuery, selectedSportFilter, selectedStatusFilter, selectedDateFilter]);

  // Analytics Metrics
  const totalCount = bookings.length;
  const approvedBookings = bookings.filter((b) => b.status === 'approved');
  const approvedCount = approvedBookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'pending').length;
  const rejectedCount = bookings.filter((b) => b.status === 'rejected').length;
  const totalRevenue = approvedBookings.reduce(
    (sum, b) => sum + resolveBookingPaymentBreakdown(b).total,
    0
  );
  const totalAdvanceCollected = approvedBookings.reduce(
    (sum, b) => sum + resolveBookingPaymentBreakdown(b).paid,
    0
  );
  const pendingDueBookingsCount = useMemo(
    () =>
      bookings.filter((b) => {
        const s = String(b.status || '').toLowerCase();
        return s !== 'rejected' && s !== 'cancelled' && resolveBookingPaymentBreakdown(b).due > 0;
      }).length,
    [bookings]
  );

  const getSportBadge = (s: SportType) => {
    switch (s) {
      case 'Football Turf':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Flame className="w-3.5 h-3.5" />
            <span>Football Turf</span>
          </span>
        );
      case 'Long Pitch Cricket':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Trophy className="w-3.5 h-3.5" />
            <span>Long Pitch Cricket</span>
          </span>
        );
      case 'Badminton Court':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Zap className="w-3.5 h-3.5" />
            <span>Badminton</span>
          </span>
        );
      case 'Short Pitch Cricket':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20">
            <Target className="w-3.5 h-3.5" />
            <span>Short Pitch Cricket</span>
          </span>
        );
      case 'Swimming Pool':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-sky-500/10 text-sky-400 border border-sky-500/20">
            <Waves className="w-3.5 h-3.5" />
            <span>Swimming</span>
          </span>
        );
    }
  };

  const getPaymentMethodBadge = (method?: PaymentMethod) => {
    switch (method) {
      case 'bKash':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-pink-500/15 text-pink-300 border border-pink-500/30">
            <Smartphone className="w-3 h-3 text-pink-400" />
            <span>bKash</span>
          </span>
        );
      case 'Nagad':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-orange-500/15 text-orange-300 border border-orange-500/30">
            <Smartphone className="w-3 h-3 text-orange-400" />
            <span>Nagad</span>
          </span>
        );
      case 'Rocket':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30">
            <Smartphone className="w-3 h-3 text-purple-400" />
            <span>Rocket</span>
          </span>
        );
      case 'Cash':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            <Banknote className="w-3 h-3 text-emerald-400" />
            <span>Cash</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-700/60 text-slate-300 border border-white/10">
            <CreditCard className="w-3 h-3 text-slate-400" />
            <span>{method || 'N/A'}</span>
          </span>
        );
    }
  };

  const getPaymentBreakdown = (b: Booking) => {
    const resolved = resolveBookingPaymentBreakdown(b);
    return {
      total: resolved.total,
      paid: resolved.paid,
      due: resolved.due,
      isFullPaid: resolved.isFullPaid,
      pct: resolved.percentage,
    };
  };

  const getPaymentPercentBadge = (b: Booking) => {
    const { isFullPaid, pct } = getPaymentBreakdown(b);
    if (isFullPaid) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 border border-emerald-500/40 text-emerald-300 whitespace-nowrap">
          100% Full Paid
        </span>
      );
    }
    if (pct === 30) {
      return (
        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 border border-sky-500/40 text-sky-300 whitespace-nowrap">
          30% Advance
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 border border-amber-500/40 text-amber-300 whitespace-nowrap">
        {pct === 50 ? '50% Advance' : `${pct}% Advance`}
      </span>
    );
  };

  const getStatusBadge = (status: BookingStatus) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>Approved</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-rose-500/10 border-rose-500/30 text-rose-400">
            <XCircle className="w-3.5 h-3.5 text-rose-400" />
            <span>Rejected</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-amber-500/10 border-amber-500/30 text-amber-400">
            <Clock3 className="w-3.5 h-3.5 text-amber-400" />
            <span>Pending</span>
          </span>
        );
    }
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen w-full overflow-x-hidden flex items-center justify-center p-4 bg-arena-dark">
        <div className="flex flex-col items-center gap-3 text-slate-400">
          <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-semibold">Checking admin session...</span>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="min-h-screen w-full overflow-hidden flex items-center justify-center p-4 bg-[#070d14] relative">
        {/* Full-screen Night-Floodlit Stadium Background Image */}
        <div className="absolute inset-0 z-0 pointer-events-none">
          <img
            src="https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&w=2400&q=85"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-center scale-105 brightness-50 contrast-125"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#070d14]/90 via-[#0a1918]/85 to-[#070d14]/95" />
          {/* Subtle Pitch Grid Pattern matching HeroSection */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff08_1px,transparent_1px),linear-gradient(to_bottom,#ffffff08_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_75%_65%_at_50%_45%,#000_65%,transparent_100%)]" />
          {/* Ambient Stadium Glows */}
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[540px] h-[420px] bg-emerald-500/15 rounded-full blur-[150px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[360px] h-[360px] bg-amber-500/10 rounded-full blur-[140px]" />
        </div>

        {/* Sound Alert Toggle (works even while logged out on /admin) */}
        <button
          type="button"
          onClick={handleToggleSound}
          className={`fixed top-4 right-4 z-20 px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 backdrop-blur-md transition-all cursor-pointer ${
            soundEnabled
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
              : 'bg-slate-900/80 border-slate-700 text-slate-400 hover:text-white'
          }`}
          title="Toggle new booking notification chime"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-emerald-400" />
          ) : (
            <VolumeX className="w-4 h-4 text-slate-400" />
          )}
          <span>Sound: {soundEnabled ? 'ON' : 'OFF'}</span>
        </button>

        {/* Toast Alert while on Login Gate */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className={`fixed top-16 left-4 right-4 sm:left-auto sm:right-5 z-50 px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold shadow-2xl flex items-center gap-2 ${
                toast.type === 'error'
                  ? 'bg-rose-950 border-rose-400 text-rose-200'
                  : 'bg-emerald-950 border-emerald-400 text-emerald-200'
              }`}
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="truncate">{toast.message}</span>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md mx-4 p-6 sm:p-8 rounded-3xl bg-[#0d1520]/80 backdrop-blur-xl border border-white/10 shadow-2xl relative z-10"
        >
          <div className="text-center mb-8">
            <img
              src="/logo.png"
              alt="Super Clasico Arena"
              className="mx-auto h-20 sm:h-24 w-auto object-contain mb-3 drop-shadow-xl"
            />
            <h1 className="text-2xl font-black text-white">Arena Manager Portal</h1>
            <p className="text-xs text-slate-400 mt-1">Super Clasico Arena Management System</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Username
              </label>
              <input
                type="text"
                value={loginUsername}
                onChange={(e) => setLoginUsername(e.target.value)}
                placeholder="admin"
                required
                autoComplete="username"
                className="w-full px-4 py-3 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="Enter password"
                required
                autoComplete="current-password"
                className="w-full px-4 py-3 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all cursor-pointer disabled:opacity-50"
            >
              {isLoggingIn ? 'Signing In...' : 'Sign In to Dashboard'}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 text-center">
            <p className="text-xs text-slate-400 tracking-wide">
              Developed by{' '}
              <span className="text-emerald-400 font-medium">Kodvelo</span>
            </p>
          </div>
        </motion.div>
      </div>
    );
  }

  const renderSidebarNavItems = (onItemClick?: () => void) => (
    <nav className="flex flex-col gap-1.5">
      <button
        type="button"
        onClick={() => {
          setActiveTab('bookings');
          setSelectedSportFilter('ALL');
          setSelectedStatusFilter('ALL');
          setSelectedDateFilter('');
          onItemClick?.();
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === 'bookings' &&
          selectedSportFilter === 'ALL' &&
          selectedStatusFilter === 'ALL' &&
          !selectedDateFilter
            ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Layers className="w-4 h-4 shrink-0" />
          <span>All Reservations</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-white">
          {bookings.length}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          setActiveTab('bookings');
          setSelectedSportFilter('Football Turf');
          onItemClick?.();
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === 'bookings' && selectedSportFilter === 'Football Turf'
            ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Flame className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Football Turf</span>
        </div>
        <span className="text-[10px] text-slate-400 font-semibold">
          {bookings.filter((b) => b.sport === 'Football Turf').length}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          setActiveTab('bookings');
          setSelectedSportFilter('Long Pitch Cricket');
          onItemClick?.();
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === 'bookings' && selectedSportFilter === 'Long Pitch Cricket'
            ? 'bg-amber-600/20 text-amber-300 border border-amber-500/30'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Long Pitch Cricket</span>
        </div>
        <span className="text-[10px] text-slate-400 font-semibold">
          {bookings.filter((b) => b.sport === 'Long Pitch Cricket').length}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          setActiveTab('bookings');
          setSelectedSportFilter('Short Pitch Cricket');
          onItemClick?.();
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === 'bookings' && selectedSportFilter === 'Short Pitch Cricket'
            ? 'bg-orange-600/20 text-orange-300 border border-orange-500/30'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Target className="w-4 h-4 text-orange-400 shrink-0" />
          <span>Short Pitch Cricket</span>
        </div>
        <span className="text-[10px] text-slate-400 font-semibold">
          {bookings.filter((b) => b.sport === 'Short Pitch Cricket').length}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          setActiveTab('bookings');
          setSelectedSportFilter('Badminton Court');
          onItemClick?.();
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === 'bookings' && selectedSportFilter === 'Badminton Court'
            ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/30'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>Badminton Court</span>
        </div>
        <span className="text-[10px] text-slate-400 font-semibold">
          {bookings.filter((b) => b.sport === 'Badminton Court').length}
        </span>
      </button>

      <button
        type="button"
        onClick={() => {
          setActiveTab('bookings');
          setSelectedSportFilter('Swimming Pool');
          onItemClick?.();
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === 'bookings' && selectedSportFilter === 'Swimming Pool'
            ? 'bg-sky-600/20 text-sky-300 border border-sky-500/30'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Waves className="w-4 h-4 text-sky-400 shrink-0" />
          <span>Swimming Pool</span>
        </div>
        <span className="text-[10px] text-slate-400 font-semibold">
          {bookings.filter((b) => b.sport === 'Swimming Pool').length}
        </span>
      </button>

      <div className="pt-2 mt-2 border-t border-white/10" />

      {/* Due Collection Tab (Dedicated Category with Pending Due Count Badge) */}
      <button
        type="button"
        onClick={() => {
          setActiveTab('due_collection');
          onItemClick?.();
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === 'due_collection'
            ? 'bg-amber-500/20 text-amber-200 border border-amber-400/45'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Banknote className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Due Collection</span>
        </div>
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
            pendingDueBookingsCount > 0
              ? 'bg-amber-500/25 text-amber-300'
              : 'bg-white/10 text-slate-400'
          }`}
        >
          {pendingDueBookingsCount}
        </span>
      </button>

      {/* Reports Tab (Dedicated Category) */}
      <button
        type="button"
        onClick={() => {
          setActiveTab('reports');
          onItemClick?.();
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === 'reports'
            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Reports</span>
        </div>
      </button>

      {/* Reviews Moderation Tab */}
      <button
        type="button"
        onClick={() => {
          setActiveTab('reviews');
          onItemClick?.();
        }}
        className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
          activeTab === 'reviews'
            ? 'bg-amber-500/20 text-amber-300 border border-amber-400/40'
            : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <Star className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Reviews</span>
        </div>
        <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-[10px] font-bold text-amber-300">
          {reviews.length}
        </span>
      </button>

      {/* Users & Permissions Tab (Main Admin ONLY) */}
      {isMainAdmin && (
        <button
          type="button"
          onClick={() => {
            setActiveTab('users');
            onItemClick?.();
          }}
          className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
            activeTab === 'users'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
              : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <Users className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Users &amp; Permissions</span>
          </div>
        </button>
      )}
    </nav>
  );

  return (
    <div className="min-h-screen w-full overflow-x-hidden flex flex-col lg:flex-row bg-[#080c14]">
      {/* Toast Alert */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 left-4 right-4 sm:top-6 sm:left-auto sm:right-6 z-50 px-4 py-3 rounded-xl border text-xs sm:text-sm font-semibold shadow-2xl flex items-center gap-2 max-w-full sm:max-w-md ${
              toast.type === 'error'
                ? 'bg-rose-950 border-rose-400 text-rose-200'
                : 'bg-emerald-950 border-emerald-400 text-emerald-200'
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <span className="break-words">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Top Bar (< lg) with Hamburger Button */}
      <header className="flex lg:hidden items-center justify-between gap-3 px-4 py-3 bg-arena-surface/95 border-b border-white/10 backdrop-blur-md sticky top-0 z-30 w-full">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setIsMobileSidebarOpen(true)}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 hover:text-white transition-all cursor-pointer shrink-0"
            aria-label="Open admin menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          <img
            src="/logo.png"
            alt="Super Clasico Arena"
            className="h-9 w-auto object-contain shrink-0"
          />
          <div className="min-w-0">
            <span className="block text-xs sm:text-sm font-black text-white uppercase tracking-wider truncate">
              Super Clasico Arena
            </span>
            <span className="block text-[10px] text-amber-400 uppercase font-bold tracking-widest">
              Manager Dashboard
            </span>
          </div>
        </div>

        {/* Mobile Quick Action Icons (Change Password & Logout) */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => setIsChangePasswordOpen(true)}
            className="p-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/25 text-amber-400 transition-all cursor-pointer"
            title="Change Password"
            aria-label="Change Password"
          >
            <KeyRound className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 text-rose-400 transition-all cursor-pointer"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Slide-Out Mobile Sidebar Drawer (< lg) */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <div className="lg:hidden fixed inset-0 z-50">
            {/* Dark Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsMobileSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Slide-Out Panel */}
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 36 }}
              className="fixed inset-y-0 left-0 z-50 w-72 max-w-[85vw] bg-[#0b121c] border-r border-white/10 shadow-2xl p-5 flex flex-col justify-between overflow-y-auto"
            >
              <div>
                {/* Drawer Header with Logo + Close (X) */}
                <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10 mb-4">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img
                      src="/logo.png"
                      alt="Super Clasico Arena"
                      className="h-9 w-auto object-contain shrink-0"
                    />
                    <div className="min-w-0">
                      <span className="block text-xs font-black text-white uppercase tracking-wider truncate">
                        Super Clasico Arena
                      </span>
                      <span className="block text-[9px] text-amber-400 uppercase font-bold tracking-widest">
                        Manager Panel
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsMobileSidebarOpen(false)}
                    className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
                    aria-label="Close admin menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Logged-in User Badge */}
                <div className="mb-4 px-3 py-2.5 rounded-xl bg-white/[0.04] border border-white/10 flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <ShieldCheck
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isMainAdmin ? 'text-emerald-400' : 'text-sky-400'
                      }`}
                    />
                    <span className="font-bold text-white truncate">@{currentUser.username}</span>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                      isMainAdmin
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                        : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                    }`}
                  >
                    {isMainAdmin ? 'Main Admin' : 'Staff'}
                  </span>
                </div>

                {/* Vertical Navigation Items */}
                {renderSidebarNavItems(() => setIsMobileSidebarOpen(false))}
              </div>

              {/* Drawer Footer Actions */}
              <div className="pt-5 border-t border-white/10 space-y-2 mt-6">
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileSidebarOpen(false);
                    setIsChangePasswordOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 rounded-xl transition-all cursor-pointer"
                >
                  <KeyRound className="w-4 h-4 text-amber-400" />
                  <span>Change Password</span>
                </button>

                <Link
                  href="/"
                  onClick={() => setIsMobileSidebarOpen(false)}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                >
                  <ExternalLink className="w-4 h-4 text-emerald-400" />
                  <span>Visit Customer Arena</span>
                </Link>

                <button
                  type="button"
                  onClick={() => {
                    setIsMobileSidebarOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center gap-2 px-3 py-2.5 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>

                <div className="pt-3 mt-2 border-t border-white/10 text-center">
                  <p className="text-[11px] text-slate-500 tracking-wide">
                    Developed by{' '}
                    <span className="text-emerald-400 font-medium">Kodvelo</span>
                  </p>
                </div>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Desktop Left Sidebar (>= lg) */}
      <aside className="hidden lg:flex lg:w-64 bg-arena-surface/90 border-r border-white/10 p-5 flex-col justify-between shrink-0">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 pb-6 border-b border-white/10 mb-5">
            <img
              src="/logo.png"
              alt="Super Clasico Arena"
              className="h-10 w-auto object-contain shrink-0"
            />
            <div className="min-w-0">
              <span className="block text-sm font-black text-white uppercase tracking-wider truncate">
                Super Clasico Arena
              </span>
              <span className="block text-[10px] text-amber-400 uppercase font-bold tracking-widest">
                Manager Dashboard
              </span>
            </div>
          </div>

          {/* Logged-in Role Badge */}
          <div className="mb-4 px-3 py-2 rounded-xl bg-white/[0.03] border border-white/10 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 min-w-0">
              <ShieldCheck
                className={`w-3.5 h-3.5 shrink-0 ${
                  isMainAdmin ? 'text-emerald-400' : 'text-sky-400'
                }`}
              />
              <span className="font-bold text-white truncate">@{currentUser.username}</span>
            </div>
            <span
              className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                isMainAdmin
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
              }`}
            >
              {isMainAdmin ? 'Main Admin' : 'Staff'}
            </span>
          </div>

          {/* Vertical Navigation Items */}
          {renderSidebarNavItems()}
        </div>

        {/* Desktop Sidebar Footer */}
        <div className="pt-5 border-t border-white/10 space-y-2 mt-6">
          <button
            type="button"
            onClick={() => setIsChangePasswordOpen(true)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 rounded-xl transition-all cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5 text-amber-400" />
            <span>Change Password</span>
          </button>

          <Link
            href="/"
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
            <span>Visit Customer Arena</span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>

          <div className="pt-3 mt-2 border-t border-white/10 text-center">
            <p className="text-[11px] text-slate-500 tracking-wide">
              Developed by{' '}
              <span className="text-emerald-400 font-medium">Kodvelo</span>
            </p>
          </div>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 w-full min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight leading-tight">
              Super Clasico Arena Bookings &amp; Revenue
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              Live multi-sport calendar reservations and advance payment receipts.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
            <button
              type="button"
              onClick={handleToggleSound}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer whitespace-nowrap ${
                soundEnabled
                  ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25'
                  : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title="Toggle real-time new booking notification sound"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-emerald-400 shrink-0" />
              ) : (
                <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
              )}
              <span>Sound: {soundEnabled ? 'ON' : 'OFF'}</span>
            </button>

            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-all text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              title="Refresh database"
            >
              <RefreshCw className={`w-4 h-4 shrink-0 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
              <span>Sync Data</span>
            </button>

            {canManualBook && (
              <button
                onClick={() => {
                  setAddModalError(null);
                  setIsAddModalOpen(true);
                }}
                className="col-span-2 sm:col-span-1 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>+ Manual Booking</span>
              </button>
            )}
          </div>
        </div>

        {activeTab === 'users' && isMainAdmin ? (
          <AdminUsersTab onToast={showToast} />
        ) : activeTab === 'due_collection' ? (
          <AdminDueCollectionTab
            bookings={bookings}
            canEdit={canEdit}
            onCollectDue={(b) => setDueModalBooking(b)}
          />
        ) : activeTab === 'reports' ? (
          <AdminReportsTab refreshSignal={reportsRefreshSignal} />
        ) : activeTab === 'reviews' ? (
          /* Reviews Moderation Section */
          <div className="space-y-4">
            <div className="p-4 sm:p-5 rounded-2xl glass-panel border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-white flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                  <span>Player Reviews Moderation</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Review live player feedback submitted on the main website and remove spam or fake entries.
                </p>
              </div>
              <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 text-xs font-bold w-fit">
                {reviews.length} {reviews.length === 1 ? 'Review' : 'Reviews'} Published
              </span>
            </div>

            {isLoadingReviews ? (
              <div className="p-10 rounded-2xl glass-panel border border-white/10 text-center text-slate-400 text-sm">
                Loading submitted reviews...
              </div>
            ) : reviews.length === 0 ? (
              <div className="p-10 rounded-2xl glass-panel border border-white/10 text-center space-y-2">
                <Star className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-sm font-semibold text-slate-300">No player reviews yet</p>
                <p className="text-xs text-slate-500">
                  Reviews submitted by players on the main site will appear here for moderation.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {reviews.map((review) => {
                  const isDeleting = deletingReviewId === review.id;
                  return (
                    <div
                      key={review.id}
                      className="p-5 rounded-2xl glass-panel border border-white/10 shadow-xl flex flex-col justify-between gap-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-emerald-500 to-amber-400 text-white font-bold text-xs flex items-center justify-center uppercase shrink-0">
                              {review.name.trim()[0] || 'P'}
                            </div>
                            <div className="min-w-0">
                              <span className="block font-bold text-white text-sm truncate">
                                {review.name}
                              </span>
                              <span className="block text-[11px] text-slate-400">
                                {new Date(review.createdAt).toLocaleString()}
                              </span>
                            </div>
                          </div>

                          <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-[11px] font-semibold shrink-0">
                            {review.facility}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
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
                          <span className="text-xs font-bold text-amber-400 ml-1">
                            {review.rating}/5
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm text-slate-300 leading-relaxed break-words">
                          &ldquo;{review.comment}&rdquo;
                        </p>
                      </div>

                      {canDelete && (
                        <div className="pt-3 border-t border-white/10 flex items-center justify-end">
                          <button
                            type="button"
                            onClick={() => handleDeleteReview(review.id, review.name)}
                            disabled={isDeleting}
                            className="px-3.5 py-2 rounded-xl text-xs font-bold bg-rose-600/15 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{isDeleting ? 'Deleting...' : 'Delete Review'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ) : (
          <>
        {/* 4 Analytics Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 sm:mb-8">
          <div className="p-5 rounded-2xl glass-card border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Total Bookings</span>
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black text-white">{totalCount}</span>
            <span className="block text-[11px] text-slate-500 mt-1">Across 5 sports</span>
          </div>

          <div className="p-5 rounded-2xl glass-card border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Advance Collected</span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">
              ৳{totalAdvanceCollected.toLocaleString('en-US')}
            </span>
            <span className="block text-[11px] text-emerald-500/80 mt-1">30% / 50% / 100% Collected</span>
          </div>

          <div className="p-5 rounded-2xl glass-card border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Total Slot Value</span>
              <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black text-white">
              ৳{totalRevenue.toLocaleString('en-US')}
            </span>
            <span className="block text-[11px] text-slate-500 mt-1">Total projected gross</span>
          </div>

          <div className="p-5 rounded-2xl glass-card border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Pending Review</span>
              <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
                <Clock3 className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black text-amber-400">{pendingCount}</span>
            <span className="block text-[11px] text-amber-500/80 mt-1">
              {approvedCount} approved • {rejectedCount} rejected
            </span>
          </div>
        </div>

        {/* Search, Date Calendar Filter & Status Bar */}
        <div className="p-4 rounded-2xl glass-panel border border-white/10 mb-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 sm:gap-4">
          {/* Search Input */}
          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, TrxID, method..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl glass-input text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 placeholder:text-slate-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Date Calendar Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <span className="text-xs text-slate-400 shrink-0 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" /> Date:
            </span>
            <input
              type="date"
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className="flex-1 sm:flex-initial w-full sm:w-auto px-3 py-2 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
            />
            {selectedDateFilter && (
              <button
                onClick={() => setSelectedDateFilter('')}
                className="px-2.5 py-2 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-semibold hover:bg-rose-500/30 whitespace-nowrap shrink-0"
              >
                Clear
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="grid grid-cols-4 sm:flex sm:items-center gap-1.5 w-full sm:w-auto">
            {[
              { value: 'ALL', label: 'All' },
              { value: 'pending', label: 'Pending' },
              { value: 'approved', label: 'Approved' },
              { value: 'rejected', label: 'Rejected' },
            ].map((status) => (
              <button
                key={status.value}
                onClick={() => setSelectedStatusFilter(status.value)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold text-center transition-all cursor-pointer whitespace-nowrap ${
                  selectedStatusFilter === status.value
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {status.label}
              </button>
            ))}
          </div>
        </div>

        {/* Shared-Pitch Conflict Alert Banner */}
        {conflictAlert && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-950/70 border border-rose-500/50 text-rose-200 text-xs sm:text-sm flex items-start justify-between gap-3 shadow-lg">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-rose-100 block">Shared Pitch Conflict Blocked</span>
                <span>{conflictAlert}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setConflictAlert(null)}
              className="p-1 rounded-lg text-rose-300 hover:text-white hover:bg-white/10 shrink-0 cursor-pointer"
              aria-label="Dismiss alert"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Mobile Card View (< md) */}
        <div className="block md:hidden space-y-4">
          {filteredBookings.length === 0 ? (
            <div className="p-8 rounded-2xl glass-panel border border-white/10 text-center space-y-2">
              <Calendar className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-sm font-semibold text-slate-300">No bookings match criteria</p>
              <p className="text-xs text-slate-500">
                Try resetting date filters or add a manual walk-in reservation.
              </p>
            </div>
          ) : (
            filteredBookings.map((b) => {
              const isUpdating = updatingId === b.id;
              const isPending = b.status === 'pending';
              const isApproved = b.status === 'approved';
              return (
                <div
                  key={b.id}
                  className="p-4 rounded-2xl glass-panel border border-white/10 shadow-xl space-y-3.5"
                >
                  {/* Card Top: Customer & Status */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-9 h-9 rounded-full bg-slate-800 text-slate-200 flex items-center justify-center font-bold text-xs shrink-0 border border-white/10">
                        {b.name[0]}
                      </div>
                      <div className="min-w-0">
                        <span className="block font-bold text-white text-sm leading-snug truncate">
                          {b.name}
                        </span>
                        <span className="block text-[11px] font-mono text-slate-500">
                          {b.id}
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0">{getStatusBadge(b.status)}</div>
                  </div>

                  {/* Contact & Sport */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <a
                      href={`tel:${b.phone}`}
                      className="font-medium text-slate-200 hover:text-emerald-400 flex items-center gap-1.5"
                    >
                      <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{b.phone}</span>
                    </a>
                    {getSportBadge(b.sport)}
                  </div>

                  {/* Date & Time Slot */}
                  <div className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                      <Calendar className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{b.date}</span>
                    </div>
                    <div className="flex items-center gap-1.5 font-medium text-amber-300">
                      <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span>{b.timeSlot}</span>
                    </div>
                  </div>

                  {/* Payment Percentage, Paid/Due Amounts, Method & Copyable TrxID */}
                  {(() => {
                    const pay = getPaymentBreakdown(b);
                    return (
                      <div className="p-3 rounded-xl bg-black/25 border border-white/10 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            {getPaymentMethodBadge(b.paymentMethod)}
                            {getPaymentPercentBadge(b)}
                          </div>
                          <span className="text-[11px] font-semibold text-slate-400">
                            Total {formatPriceForSport(b.sport, pay.total)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div className="px-2.5 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                            <span className="block text-[10px] text-slate-400">Paid</span>
                            <span className="font-bold text-emerald-400">
                              {formatPriceForSport(b.sport, pay.paid)}
                            </span>
                          </div>
                          <div className="px-2.5 py-1.5 rounded-lg bg-white/[0.04] border border-white/10">
                            <span className="block text-[10px] text-slate-400">Due at Venue</span>
                            <span className={`font-bold ${pay.due > 0 ? 'text-amber-300' : 'text-emerald-400'}`}>
                              {formatPriceForSport(b.sport, pay.due)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 bg-white/5 border border-white/10 px-2.5 py-1.5 rounded-lg">
                          <div className="flex items-center gap-1.5 min-w-0">
                            <Receipt className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="text-xs font-mono font-bold text-amber-300 select-all truncate">
                              {b.transactionId || 'No TrxID'}
                            </span>
                          </div>
                          {b.transactionId && (
                            <button
                              type="button"
                              onClick={() => handleCopyTrxId(b.transactionId)}
                              className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors shrink-0 cursor-pointer"
                              title="Copy Transaction ID"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                        {b.dueCollectedAt && (
                          <div className="text-[10px] text-emerald-300/90 flex items-center gap-1.5 px-1">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>
                              Due settled via {b.duePaymentMethod || 'Cash'} on{' '}
                              {new Date(b.dueCollectedAt).toLocaleDateString()}
                            </span>
                          </div>
                        )}

                        {canEdit && pay.due > 0 && b.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => setDueModalBooking(b)}
                            className="w-full py-2 px-3 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Banknote className="w-3.5 h-3.5 shrink-0" />
                            <span>Collect Due ({formatPriceForSport(b.sport, pay.due)})</span>
                          </button>
                        )}
                      </div>
                    );
                  })()}

                  {b.notes && (
                    <p className="text-[11px] text-amber-300/80 italic break-words">
                      Note: {b.notes}
                    </p>
                  )}

                  {/* Card Actions (Permission-Gated) */}
                  <div className="pt-3 border-t border-white/10 flex flex-wrap items-center gap-2">
                    {canEdit && (
                      isPending ? (
                        <>
                          <button
                            onClick={() => handleSetStatus(b.id, 'approved')}
                            disabled={isUpdating}
                            className="flex-1 min-w-[100px] px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                          >
                            <Check className="w-3.5 h-3.5 shrink-0" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleSetStatus(b.id, 'rejected')}
                            disabled={isUpdating}
                            className="flex-1 min-w-[100px] px-3 py-2 rounded-xl text-xs font-bold bg-rose-600/20 hover:bg-rose-600/35 text-rose-300 border border-rose-500/40 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                          >
                            <X className="w-3.5 h-3.5 shrink-0" />
                            <span>Reject</span>
                          </button>
                        </>
                      ) : isApproved ? (
                        <button
                          onClick={() => handleSetStatus(b.id, 'rejected')}
                          disabled={isUpdating}
                          className="flex-1 min-w-[100px] px-3 py-2 rounded-xl text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <X className="w-3.5 h-3.5 shrink-0" />
                          <span>Reject</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => handleSetStatus(b.id, 'approved')}
                          disabled={isUpdating}
                          className="flex-1 min-w-[100px] px-3 py-2 rounded-xl text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/40 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5 shrink-0" />
                          <span>Approve</span>
                        </button>
                      )
                    )}

                    <a
                      href={buildWhatsAppUrl(b)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 min-w-[110px] px-3 py-2 rounded-xl text-xs font-bold bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#25D366] border border-[#25D366]/40 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      title="Send WhatsApp confirmation message"
                    >
                      <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>WhatsApp</span>
                    </a>

                    {canDelete && (
                      <button
                        onClick={() => handleDelete(b.id, b.name)}
                        disabled={isUpdating}
                        className="px-3 py-2 rounded-xl text-slate-400 hover:text-rose-400 bg-white/5 hover:bg-rose-500/10 border border-white/10 hover:border-rose-500/30 transition-all cursor-pointer disabled:opacity-50"
                        title="Delete booking"
                        aria-label="Delete booking"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Bookings Data Table (>= md) */}
        <div className="hidden md:block rounded-3xl glass-panel border border-white/10 shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-arena-surface border-b border-white/10 text-slate-400 uppercase text-[11px] font-bold tracking-wider">
                  <th className="py-4 px-4 sm:px-6">Customer</th>
                  <th className="py-4 px-4">Contact Phone</th>
                  <th className="py-4 px-4">Sport</th>
                  <th className="py-4 px-4">Date & Slot</th>
                  <th className="py-4 px-4">Payment & TrxID</th>
                  <th className="py-4 px-4">Status</th>
                  <th className="py-4 px-4 sm:px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredBookings.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-12 text-center text-slate-400">
                      <div className="max-w-xs mx-auto space-y-2">
                        <Calendar className="w-8 h-8 text-slate-600 mx-auto" />
                        <p className="text-sm font-semibold text-slate-300">No bookings match criteria</p>
                        <p className="text-xs text-slate-500">
                          Try resetting date filters or add a manual walk-in reservation.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredBookings.map((b) => {
                    const isUpdating = updatingId === b.id;
                    const isPending = b.status === 'pending';
                    const isApproved = b.status === 'approved';
                    return (
                      <tr key={b.id} className="hover:bg-white/[0.02] transition-colors group">
                        {/* Customer */}
                        <td className="py-4 px-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-slate-800 text-slate-200 flex items-center justify-center font-bold text-xs shrink-0 border border-white/10">
                              {b.name[0]}
                            </div>
                            <div>
                              <span className="block font-bold text-white leading-snug">
                                {b.name}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">
                                {b.id}
                              </span>
                              {b.notes && (
                                <span className="block text-[11px] text-amber-300/80 italic mt-0.5 max-w-xs truncate" title={b.notes}>
                                  Note: {b.notes}
                                </span>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Phone */}
                        <td className="py-4 px-4 text-slate-300">
                          <a
                            href={`tel:${b.phone}`}
                            className="font-medium hover:text-emerald-400 flex items-center gap-1.5"
                          >
                            <Phone className="w-3.5 h-3.5 text-slate-500" />
                            <span>{b.phone}</span>
                          </a>
                        </td>

                        {/* Sport */}
                        <td className="py-4 px-4">
                          {getSportBadge(b.sport)}
                        </td>

                        {/* Date & Slot */}
                        <td className="py-4 px-4">
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-1.5 font-semibold text-slate-200">
                              <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                              <span>{b.date}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-slate-400">
                              <Clock className="w-3.5 h-3.5 text-amber-400" />
                              <span>{b.timeSlot}</span>
                            </div>
                          </div>
                        </td>

                        {/* Payment Method, Percentage, Paid/Due & TrxID */}
                        <td className="py-4 px-4">
                          {(() => {
                            const pay = getPaymentBreakdown(b);
                            return (
                              <div className="space-y-1.5">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {getPaymentMethodBadge(b.paymentMethod)}
                                  {getPaymentPercentBadge(b)}
                                </div>
                                <div className="flex items-center gap-2 text-[11px]">
                                  <span className="font-bold text-emerald-400">
                                    Paid: {formatPriceForSport(b.sport, pay.paid)}
                                  </span>
                                  <span className="text-slate-600">•</span>
                                  <span className={pay.due > 0 ? 'font-semibold text-amber-300' : 'text-slate-400'}>
                                    Due: {formatPriceForSport(b.sport, pay.due)}
                                  </span>
                                </div>
                                <div className="flex items-center gap-1 text-[11px] font-mono text-amber-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded w-fit">
                                  <Receipt className="w-3 h-3 text-slate-400 shrink-0" />
                                  <span>{b.transactionId || 'No TrxID'}</span>
                                </div>
                                {b.dueCollectedAt && (
                                  <span className="block text-[10px] text-emerald-300/85">
                                    Due settled via {b.duePaymentMethod || 'Cash'}
                                  </span>
                                )}
                                {canEdit && pay.due > 0 && b.status !== 'rejected' && (
                                  <button
                                    type="button"
                                    onClick={() => setDueModalBooking(b)}
                                    className="mt-1 px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 font-bold text-[11px] inline-flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap"
                                  >
                                    <Banknote className="w-3 h-3 shrink-0" />
                                    <span>Collect Due ({formatPriceForSport(b.sport, pay.due)})</span>
                                  </button>
                                )}
                              </div>
                            );
                          })()}
                        </td>

                        {/* Current Status */}
                        <td className="py-4 px-4">
                          {getStatusBadge(b.status)}
                        </td>

                        {/* Actions (Permission-Gated) */}
                        <td className="py-4 px-4 sm:px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {canEdit && (
                              isPending ? (
                                <>
                                  <button
                                    onClick={() => handleSetStatus(b.id, 'approved')}
                                    disabled={isUpdating}
                                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-md flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Approve</span>
                                  </button>
                                  <button
                                    onClick={() => handleSetStatus(b.id, 'rejected')}
                                    disabled={isUpdating}
                                    className="px-3 py-1.5 rounded-lg text-xs font-bold bg-rose-600/20 hover:bg-rose-600/35 text-rose-300 border border-rose-500/40 flex items-center gap-1 transition-all cursor-pointer disabled:opacity-50"
                                  >
                                    <X className="w-3.5 h-3.5" />
                                    <span>Reject</span>
                                  </button>
                                </>
                              ) : isApproved ? (
                                <button
                                  onClick={() => handleSetStatus(b.id, 'rejected')}
                                  disabled={isUpdating}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 transition-all cursor-pointer disabled:opacity-50"
                                >
                                  Reject
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleSetStatus(b.id, 'approved')}
                                  disabled={isUpdating}
                                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600/20 hover:bg-emerald-600/35 text-emerald-300 border border-emerald-500/40 transition-all cursor-pointer disabled:opacity-50"
                                >
                                  Approve
                                </button>
                              )
                            )}

                            <a
                              href={buildWhatsAppUrl(b)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="px-2.5 py-1.5 rounded-lg text-xs font-bold bg-[#25D366]/15 hover:bg-[#25D366]/25 text-[#25D366] border border-[#25D366]/40 flex items-center gap-1 transition-all cursor-pointer"
                              title="Send WhatsApp confirmation message"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>

                            {canDelete && (
                              <button
                                onClick={() => handleDelete(b.id, b.name)}
                                disabled={isUpdating}
                                className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer disabled:opacity-50"
                                title="Delete booking"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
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
          </>
        )}

        {/* Admin Panel Footer */}
        <footer className="mt-10 pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500 text-center sm:text-left">
          <span>© {new Date().getFullYear()} Super Clasico Arena • Manager Portal</span>
          <span className="tracking-wide text-slate-400">
            Developed by{' '}
            <span className="text-emerald-400 font-medium">Kodvelo</span>
          </span>
        </footer>
      </main>

      {/* Add Manual Booking Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md sm:max-w-lg mx-4 sm:mx-auto my-auto max-h-[90vh] overflow-y-auto p-5 sm:p-8 rounded-3xl glass-panel border border-white/20 shadow-2xl bg-arena-surface"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-5 sm:mb-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-bold text-white">Log Walk-In / Phone Booking</h3>
                  <p className="text-xs text-slate-400">Add reservation directly to arena schedule</p>
                </div>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateManualBooking} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    placeholder=""
                    required
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      placeholder=""
                      required
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Email (Optional)
                    </label>
                    <input
                      type="email"
                      value={newCustomerEmail}
                      onChange={(e) => setNewCustomerEmail(e.target.value)}
                      placeholder=""
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Sport Arena
                    </label>
                    <select
                      value={newSport}
                      onChange={(e) => {
                        const nextSport = e.target.value as SportType;
                        setNewSport(nextSport);
                        const nextSlots = getTimeSlotsForSport(nextSport);
                        if (!nextSlots.some((s) => s.time === newTimeSlot)) {
                          setNewTimeSlot(nextSlots[0]?.time || '07:00 PM - 08:00 PM');
                        }
                      }}
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Football Turf">Football Turf (Main Turf)</option>
                      <option value="Long Pitch Cricket">Long Pitch Cricket (Main Turf)</option>
                      <option value="Badminton Court">Badminton Court (Court Turf)</option>
                      <option value="Short Pitch Cricket">Short Pitch Cricket (Court Turf)</option>
                      <option value="Swimming Pool" disabled>Swimming Pool (Coming Soon)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={newDate}
                      min={getBangladeshTodayDateStr()}
                      onChange={(e) => setNewDate(e.target.value)}
                      required
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Available Time Slot *
                  </label>
                  <select
                    value={newTimeSlot}
                    onChange={(e) => setNewTimeSlot(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                  >
                    {getTimeSlotsForSport(newSport).map((s) => {
                      const slotLock = getSlotLockInfo(newDate, newSport, s.time);
                      const isLocked = slotLock !== null;
                      const isPassed = isSlotInPast(newDate, s.time);
                      return (
                        <option key={s.id} value={s.time} disabled={isLocked || isPassed}>
                          {s.time} ({s.category}) — ৳
                          {getSlotPrice(newSport, s.time).toLocaleString('en-US')}
                          {isPassed
                            ? ' [Passed]'
                            : slotLock
                            ? slotLock.status === 'pending'
                              ? ` [Pending: ${slotLock.sport}]`
                              : ` [Booked: ${slotLock.sport}]`
                            : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                {/* Live Price Preview for Selected Manual Slot */}
                {(() => {
                  const slotRate = getSlotPrice(newSport, newTimeSlot);
                  const pctNum = Number(newPaymentPercent) as PaymentPercentage;
                  const calc = computePaymentAmounts(slotRate, pctNum);
                  return (
                    <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-between gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 block text-[10px]">Total Amount</span>
                        <span className="font-bold text-white">৳{calc.totalPrice.toLocaleString('en-US')}</span>
                      </div>
                      <div>
                        <span className="text-emerald-300 block text-[10px]">Paid Now ({newPaymentPercent}%)</span>
                        <span className="font-black text-emerald-400">৳{calc.paidAmount.toLocaleString('en-US')}</span>
                      </div>
                      <div className="text-right">
                        <span className="text-slate-400 block text-[10px]">Due at Arena</span>
                        <span className={`font-bold ${calc.dueAmount === 0 ? 'text-emerald-400' : 'text-amber-300'}`}>
                          ৳{calc.dueAmount.toLocaleString('en-US')}
                        </span>
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Payment Percentage *
                    </label>
                    <select
                      value={newPaymentPercent}
                      onChange={(e) => setNewPaymentPercent(e.target.value as '30' | '50' | '100')}
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
                    >
                      <option value="30">30% Advance</option>
                      <option value="50">50% Advance</option>
                      <option value="100">100% Full Paid</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Payment Method *
                    </label>
                    <select
                      value={newPaymentMethod}
                      onChange={(e) => setNewPaymentMethod(e.target.value as PaymentMethod)}
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Cash">Cash</option>
                      <option value="bKash">bKash</option>
                      <option value="Nagad">Nagad</option>
                      <option value="Rocket">Rocket</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Transaction ID / Receipt Ref {newPaymentMethod === 'Cash' ? '(Optional for Cash)' : '(Optional)'}
                  </label>
                  <input
                    type="text"
                    value={newTransactionId}
                    onChange={(e) => setNewTransactionId(e.target.value)}
                    placeholder=""
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Notes
                  </label>
                  <input
                    type="text"
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder=""
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {addModalError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{addModalError}</span>
                  </div>
                )}

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    disabled={isSavingManual}
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingManual}
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
                  >
                    {isSavingManual ? 'Saving & Approving...' : 'Confirm & Save Booking'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Change Password Modal (Any Logged-in Admin User) */}
      <ChangePasswordModal
        isOpen={isChangePasswordOpen}
        username={currentUser.username}
        onClose={() => setIsChangePasswordOpen(false)}
        onSuccess={(msg) => showToast(msg)}
      />

      {/* Collect Due Payment Modal (stays open to show printable voucher after settling) */}
      <CollectDueModal
        booking={dueModalBooking}
        onClose={() => setDueModalBooking(null)}
        onCollected={async (_updated, netCollected, discountApplied, method) => {
          await refreshBookings();
          setReportsRefreshSignal((n) => n + 1);
          showToast(
            `Collected ৳${netCollected.toLocaleString('en-US')} via ${method}${
              discountApplied > 0
                ? ` (৳${discountApplied.toLocaleString('en-US')} discount)`
                : ''
            } — marked Full Paid!`
          );
        }}
      />
    </div>
  );
}
