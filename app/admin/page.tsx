'use client';

import React, { useState, useMemo } from 'react';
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
  Zap,
  Waves,
  DollarSign,
  CreditCard,
  Lock,
  ArrowLeft,
  X,
  Check,
  Sparkles,
  Layers,
  Receipt,
  ExternalLink,
} from 'lucide-react';
import { useBookings } from '@/context/BookingContext';
import { Booking, BookingStatus, PaymentMethod, PaymentStatus, SportType } from '@/lib/types';
import { FACILITIES, TIME_SLOTS } from '@/lib/data';

export default function AdminDashboardPage() {
  const {
    bookings,
    isLoading,
    toggleBookingStatus,
    updateStatus,
    removeBooking,
    refreshBookings,
    addBooking,
  } = useBookings();

  // Auth Gate State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [adminEmail, setAdminEmail] = useState<string>('admin@superclasico.com');
  const [adminPassword, setAdminPassword] = useState<string>('arena2026');
  const [loginError, setLoginError] = useState<string | null>(null);

  // Table Filters & Search
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSportFilter, setSelectedSportFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');
  const [selectedDateFilter, setSelectedDateFilter] = useState<string>('');
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Modal State for New Booking
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newCustomerName, setNewCustomerName] = useState<string>('');
  const [newCustomerPhone, setNewCustomerPhone] = useState<string>('');
  const [newCustomerEmail, setNewCustomerEmail] = useState<string>('');
  const [newSport, setNewSport] = useState<SportType>('Football Turf');
  const [newDate, setNewDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [newTimeSlot, setNewTimeSlot] = useState<string>('07:00 PM - 08:00 PM');
  const [newPaymentStatus, setNewPaymentStatus] = useState<PaymentStatus>('Advance Paid (50%)');
  const [newPaymentMethod, setNewPaymentMethod] = useState<PaymentMethod>('bKash');
  const [newNotes, setNewNotes] = useState<string>('');
  const [addModalError, setAddModalError] = useState<string | null>(null);

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === 'arena2026' || adminPassword === 'admin123' || adminPassword.length >= 4) {
      setIsAuthenticated(true);
      setLoginError(null);
    } else {
      setLoginError('Invalid credentials. You can use password: "arena2026" or "admin123"');
    }
  };

  const handleManualRefresh = async () => {
    setIsRefreshing(true);
    await refreshBookings();
    setTimeout(() => {
      setIsRefreshing(false);
      showToast('Database synced in real time');
    }, 350);
  };

  const handleToggleStatus = async (id: string, currentStatus: BookingStatus) => {
    const success = await toggleBookingStatus(id);
    if (success) {
      const next = currentStatus === 'Approved' ? 'Pending' : 'Approved';
      showToast(`Booking ${id} status set to ${next}`);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove reservation for ${name} (${id})?`)) {
      const success = await removeBooking(id);
      if (success) {
        showToast(`Booking ${id} removed`);
      }
    }
  };

  const handleCreateManualBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddModalError(null);

    if (!newCustomerName.trim()) {
      setAddModalError('Customer name is required');
      return;
    }
    if (!newCustomerPhone.trim()) {
      setAddModalError('Customer phone is required');
      return;
    }

    const facility = FACILITIES.find((f) => f.name === newSport) || FACILITIES[0];
    const total = facility.pricePerHour;
    const advance = newPaymentStatus === 'Advance Paid (50%)' ? Math.round(total * 0.5) : total;

    const res = await addBooking({
      name: newCustomerName,
      phone: newCustomerPhone,
      email: newCustomerEmail.trim() || undefined,
      sport: newSport,
      date: newDate,
      timeSlot: newTimeSlot,
      totalPrice: total,
      advanceAmount: advance,
      paymentStatus: newPaymentStatus,
      paymentMethod: newPaymentMethod,
      transactionId: `ADM-TXN-${Math.floor(10000 + Math.random() * 90000)}`,
      notes: newNotes ? `[Admin Entry] ${newNotes}` : '[Admin Entry]',
    });

    if (res.success) {
      setIsAddModalOpen(false);
      setNewCustomerName('');
      setNewCustomerPhone('');
      setNewCustomerEmail('');
      setNewNotes('');
      showToast('New slot reservation logged successfully');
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
  const approvedCount = bookings.filter((b) => b.status === 'Approved').length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalPrice || 50), 0);
  const totalAdvanceCollected = bookings.reduce((sum, b) => sum + (b.advanceAmount || 25), 0);

  const getSportBadge = (s: SportType) => {
    switch (s) {
      case 'Football Turf':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Flame className="w-3.5 h-3.5" />
            <span>Football</span>
          </span>
        );
      case 'Cricket Pitch':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Trophy className="w-3.5 h-3.5" />
            <span>Cricket</span>
          </span>
        );
      case 'Badminton Court':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Zap className="w-3.5 h-3.5" />
            <span>Badminton</span>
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

  const getPaymentStatusBadge = (status: PaymentStatus, advanceAmount: number, method?: PaymentMethod) => {
    return (
      <div className="space-y-0.5">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
          <CreditCard className="w-3 h-3 text-emerald-400" />
          <span>${advanceAmount} ({status.includes('50%') ? '50% Adv' : 'Full'})</span>
        </span>
        {method && (
          <span className="block text-[10px] text-slate-400">
            via {method}
          </span>
        )}
      </div>
    );
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-arena-dark relative overflow-hidden">
        <div className="absolute w-[500px] h-[500px] bg-emerald-600/15 rounded-full blur-[140px] pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md p-8 rounded-3xl glass-panel border border-white/10 shadow-2xl relative z-10"
        >
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500 to-amber-400 p-0.5 mx-auto mb-4 shadow-lg shadow-emerald-500/20">
              <div className="w-full h-full bg-arena-dark rounded-[14px] flex items-center justify-center">
                <Lock className="w-7 h-7 text-emerald-400" />
              </div>
            </div>
            <h1 className="text-2xl font-black text-white">Arena Manager Portal</h1>
            <p className="text-xs text-slate-400 mt-1">Super Clasico Arena Management System</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Manager Email
              </label>
              <input
                type="email"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Admin Password
              </label>
              <input
                type="password"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
              />
            </div>

            {loginError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs">
                {loginError}
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all cursor-pointer"
            >
              Sign In to Dashboard
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-white/10 text-center">
            <Link
              href="/"
              className="text-xs text-slate-400 hover:text-emerald-400 inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Super Clasico Arena Home</span>
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#080c14]">
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 px-4 py-3 rounded-xl bg-emerald-950 border border-emerald-400 text-emerald-200 text-sm font-semibold shadow-2xl flex items-center gap-2"
          >
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-arena-surface/90 border-b lg:border-b-0 lg:border-r border-white/10 p-5 flex flex-col justify-between shrink-0">
        <div>
          {/* Logo */}
          <div className="flex items-center gap-3 pb-6 border-b border-white/10 mb-6">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-amber-400 p-0.5 shadow-md">
              <div className="w-full h-full bg-arena-dark rounded-[10px] flex items-center justify-center">
                <Trophy className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
            <div>
              <span className="block text-sm font-black text-white uppercase tracking-wider">
                Super Clasico
              </span>
              <span className="text-[10px] text-amber-400 uppercase font-bold tracking-widest">
                Manager Dashboard
              </span>
            </div>
          </div>

          {/* Navigation Items */}
          <nav className="space-y-1.5">
            <button
              onClick={() => {
                setSelectedSportFilter('ALL');
                setSelectedStatusFilter('ALL');
                setSelectedDateFilter('');
              }}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                selectedSportFilter === 'ALL' && selectedStatusFilter === 'ALL' && !selectedDateFilter
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Layers className="w-4 h-4" />
                <span>All Reservations</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-white/10 text-[10px] font-bold text-white">
                {bookings.length}
              </span>
            </button>

            <button
              onClick={() => setSelectedSportFilter('Football Turf')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                selectedSportFilter === 'Football Turf'
                  ? 'bg-emerald-600/20 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Flame className="w-4 h-4 text-emerald-400" />
                <span>Football Turf</span>
              </div>
              <span className="text-[10px] text-slate-500">
                {bookings.filter((b) => b.sport === 'Football Turf').length}
              </span>
            </button>

            <button
              onClick={() => setSelectedSportFilter('Cricket Pitch')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                selectedSportFilter === 'Cricket Pitch'
                  ? 'bg-amber-600/20 text-amber-300 border border-amber-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>Cricket Pitch</span>
              </div>
              <span className="text-[10px] text-slate-500">
                {bookings.filter((b) => b.sport === 'Cricket Pitch').length}
              </span>
            </button>

            <button
              onClick={() => setSelectedSportFilter('Badminton Court')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                selectedSportFilter === 'Badminton Court'
                  ? 'bg-cyan-600/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-cyan-400" />
                <span>Badminton Court</span>
              </div>
              <span className="text-[10px] text-slate-500">
                {bookings.filter((b) => b.sport === 'Badminton Court').length}
              </span>
            </button>

            <button
              onClick={() => setSelectedSportFilter('Swimming Pool')}
              className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                selectedSportFilter === 'Swimming Pool'
                  ? 'bg-sky-600/20 text-sky-300 border border-sky-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <Waves className="w-4 h-4 text-sky-400" />
                <span>Swimming Pool</span>
              </div>
              <span className="text-[10px] text-slate-500">
                {bookings.filter((b) => b.sport === 'Swimming Pool').length}
              </span>
            </button>
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="pt-6 border-t border-white/10 space-y-3 mt-6">
          <Link
            href="/"
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-xl transition-all"
          >
            <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
            <span>Visit Customer Arena</span>
          </Link>

          <button
            onClick={() => setIsAuthenticated(false)}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-xl transition-all"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        {/* Top Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Arena Bookings & Revenue
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">
              Live multi-sport calendar reservations and advance payment receipts.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleManualRefresh}
              disabled={isRefreshing}
              className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 hover:text-white transition-all text-xs font-semibold flex items-center gap-1.5"
              title="Refresh database"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-emerald-400' : ''}`} />
              <span className="hidden sm:inline">Sync Data</span>
            </button>

            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs sm:text-sm shadow-lg shadow-emerald-500/20 flex items-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Manual Booking</span>
            </button>
          </div>
        </div>

        {/* 4 Analytics Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <div className="p-5 rounded-2xl glass-card border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Total Bookings</span>
              <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black text-white">{totalCount}</span>
            <span className="block text-[11px] text-slate-500 mt-1">Across 4 sports</span>
          </div>

          <div className="p-5 rounded-2xl glass-card border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Advance Collected</span>
              <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
                <CreditCard className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black text-emerald-400">${totalAdvanceCollected}</span>
            <span className="block text-[11px] text-emerald-500/80 mt-1">50% Advance Online</span>
          </div>

          <div className="p-5 rounded-2xl glass-card border border-white/5">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-slate-400">Total Slot Value</span>
              <div className="p-2 rounded-xl bg-teal-500/10 text-teal-400">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <span className="text-2xl sm:text-3xl font-black text-white">${totalRevenue}</span>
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
            <span className="block text-[11px] text-amber-500/80 mt-1">{approvedCount} slots approved</span>
          </div>
        </div>

        {/* Search, Date Calendar Filter & Status Bar */}
        <div className="p-4 rounded-2xl glass-panel border border-white/10 mb-6 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
          {/* Search Input */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, phone, txn ID..."
              className="w-full pl-10 pr-4 py-2 rounded-xl glass-input text-xs sm:text-sm text-white focus:outline-none focus:border-emerald-500 placeholder:text-slate-500"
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
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 shrink-0 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5 text-emerald-400" /> Date:
            </span>
            <input
              type="date"
              value={selectedDateFilter}
              onChange={(e) => setSelectedDateFilter(e.target.value)}
              className="px-3 py-1.5 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
            />
            {selectedDateFilter && (
              <button
                onClick={() => setSelectedDateFilter('')}
                className="px-2 py-1 rounded-lg bg-rose-500/20 text-rose-300 text-xs font-semibold hover:bg-rose-500/30"
              >
                Clear Date
              </button>
            )}
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
            {['ALL', 'Pending', 'Approved'].map((status) => (
              <button
                key={status}
                onClick={() => setSelectedStatusFilter(status)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                  selectedStatusFilter === status
                    ? 'bg-emerald-600 text-white font-bold'
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        {/* Bookings Data Table */}
        <div className="rounded-3xl glass-panel border border-white/10 shadow-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-arena-surface border-b border-white/10 text-slate-400 uppercase text-[11px] font-bold tracking-wider">
                  <th className="py-4 px-4 sm:px-6">Customer</th>
                  <th className="py-4 px-4">Contact Phone</th>
                  <th className="py-4 px-4">Sport</th>
                  <th className="py-4 px-4">Date & Slot</th>
                  <th className="py-4 px-4">Advance Paid</th>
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
                    const isApproved = b.status === 'Approved';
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
                                {b.id} {b.transactionId ? `• ${b.transactionId}` : ''}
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

                        {/* Advance Paid */}
                        <td className="py-4 px-4">
                          {getPaymentStatusBadge(
                            b.paymentStatus || 'Advance Paid (50%)',
                            b.advanceAmount || Math.round((b.totalPrice || 50) * 0.5),
                            b.paymentMethod
                          )}
                        </td>

                        {/* Status Toggle Button */}
                        <td className="py-4 px-4">
                          <button
                            onClick={() => handleToggleStatus(b.id, b.status)}
                            className={`px-3 py-1 rounded-full text-xs font-bold border flex items-center gap-1.5 transition-all cursor-pointer ${
                              isApproved
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20'
                                : 'bg-amber-500/10 border-amber-500/30 text-amber-400 hover:bg-amber-500/20'
                            }`}
                            title="Click to toggle status (Pending / Approved)"
                          >
                            {isApproved ? (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Approved</span>
                              </>
                            ) : (
                              <>
                                <Clock3 className="w-3.5 h-3.5 text-amber-400" />
                                <span>Pending</span>
                              </>
                            )}
                          </button>
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-4 sm:px-6 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleToggleStatus(b.id, b.status)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                                isApproved
                                  ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                  : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-md'
                              }`}
                            >
                              {isApproved ? 'Mark Pending' : 'Approve'}
                            </button>

                            <button
                              onClick={() => handleDelete(b.id, b.name)}
                              className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 transition-all cursor-pointer"
                              title="Delete booking"
                            >
                              <Trash2 className="w-4 h-4" />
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
      </main>

      {/* Add Manual Booking Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg p-6 sm:p-8 rounded-3xl glass-panel border border-white/20 shadow-2xl bg-arena-surface"
            >
              <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
                <div>
                  <h3 className="text-xl font-bold text-white">Log Walk-In / Phone Booking</h3>
                  <p className="text-xs text-slate-400">Add reservation directly to arena schedule</p>
                </div>
                <button
                  onClick={() => setIsAddModalOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/10"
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
                    placeholder="Full name"
                    required
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      value={newCustomerPhone}
                      onChange={(e) => setNewCustomerPhone(e.target.value)}
                      placeholder="+1 (555)..."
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
                      placeholder="player@email.com"
                      className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Sport Arena
                    </label>
                    <select
                      value={newSport}
                      onChange={(e) => setNewSport(e.target.value as SportType)}
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Football Turf">Football Turf</option>
                      <option value="Cricket Pitch">Cricket Pitch</option>
                      <option value="Badminton Court">Badminton Court</option>
                      <option value="Swimming Pool">Swimming Pool</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Date
                    </label>
                    <input
                      type="date"
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      required
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Time Slot
                  </label>
                  <select
                    value={newTimeSlot}
                    onChange={(e) => setNewTimeSlot(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs sm:text-sm focus:outline-none focus:border-emerald-500"
                  >
                    {TIME_SLOTS.map((s) => (
                      <option key={s.id} value={s.time}>
                        {s.time} ({s.category})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Payment Option
                    </label>
                    <select
                      value={newPaymentStatus}
                      onChange={(e) => setNewPaymentStatus(e.target.value as PaymentStatus)}
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
                    >
                      <option value="Advance Paid (50%)">Advance Paid (50%)</option>
                      <option value="Paid in Full (100%)">Paid in Full (100%)</option>
                      <option value="Pay at Venue (Pending)">Pay at Venue (Pending)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Payment Method
                    </label>
                    <select
                      value={newPaymentMethod}
                      onChange={(e) => setNewPaymentMethod(e.target.value as PaymentMethod)}
                      className="w-full px-3 py-2.5 rounded-xl glass-input text-white text-xs focus:outline-none focus:border-emerald-500"
                    >
                      <option value="bKash">bKash</option>
                      <option value="Nagad">Nagad</option>
                      <option value="Stripe / Credit Card">Card / Stripe</option>
                      <option value="Cash at Venue">Cash at Venue</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Notes
                  </label>
                  <input
                    type="text"
                    value={newNotes}
                    onChange={(e) => setNewNotes(e.target.value)}
                    placeholder="e.g. Paid in cash at reception"
                    className="w-full px-4 py-2.5 rounded-xl glass-input text-white text-sm focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {addModalError && (
                  <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-500/30 text-rose-300 text-xs">
                    {addModalError}
                  </div>
                )}

                <div className="pt-4 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-slate-300 hover:text-white"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white font-bold text-xs shadow-lg shadow-emerald-500/20 cursor-pointer"
                  >
                    Save Slot Booking
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
