'use client';

import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CalendarPickerProps {
  selectedDate: string; // YYYY-MM-DD
  onSelectDate: (dateStr: string) => void;
  bookedDatesCount?: Record<string, number>;
}

export default function CalendarPicker({
  selectedDate,
  onSelectDate,
  bookedDatesCount = {},
}: CalendarPickerProps) {
  // Current viewing month/year
  const today = new Date();
  const [currentMonthDate, setCurrentMonthDate] = useState<Date>(() => {
    if (selectedDate) {
      const [year, month] = selectedDate.split('-').map(Number);
      return new Date(year, month - 1, 1);
    }
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });

  const year = currentMonthDate.getFullYear();
  const month = currentMonthDate.getMonth(); // 0-indexed

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Days calculations
  const firstDayOfWeek = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrevMonth = new Date(year, month, 0).getDate();

  // Navigation handlers
  const handlePrevMonth = () => {
    // Prevent navigating before the current month of this year
    const prevMonthDate = new Date(year, month - 1, 1);
    const minMonthDate = new Date(today.getFullYear(), today.getMonth(), 1);
    if (prevMonthDate >= minMonthDate) {
      setCurrentMonthDate(prevMonthDate);
    }
  };

  const handleNextMonth = () => {
    setCurrentMonthDate(new Date(year, month + 1, 1));
  };

  // Is previous button disabled (cannot go to past months)
  const isPrevDisabled =
    year === today.getFullYear() && month <= today.getMonth();

  // Generate date grid items
  const calendarCells = [];

  // 1. Previous month trailing days
  for (let i = firstDayOfWeek - 1; i >= 0; i--) {
    const dayNum = daysInPrevMonth - i;
    calendarCells.push({
      dayNum,
      dateStr: '',
      isCurrentMonth: false,
      isPast: true,
      isToday: false,
      isSelected: false,
    });
  }

  // 2. Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const cellDate = new Date(year, month, d, 23, 59, 59);
    const startOfToday = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const isPast = cellDate < startOfToday;
    const isToday =
      d === today.getDate() &&
      month === today.getMonth() &&
      year === today.getFullYear();
    const isSelected = selectedDate === dStr;

    calendarCells.push({
      dayNum: d,
      dateStr: dStr,
      isCurrentMonth: true,
      isPast,
      isToday,
      isSelected,
    });
  }

  // 3. Next month trailing days to complete grid (42 cells)
  const totalCells = Math.ceil(calendarCells.length / 7) * 7;
  const remaining = totalCells - calendarCells.length;
  for (let n = 1; n <= remaining; n++) {
    calendarCells.push({
      dayNum: n,
      dateStr: '',
      isCurrentMonth: false,
      isPast: false,
      isToday: false,
      isSelected: false,
    });
  }

  return (
    <div className="w-full rounded-2xl bg-arena-surface/80 border border-white/10 p-4 sm:p-5 shadow-xl select-none">
      {/* Calendar Header with Month/Year and Nav buttons */}
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-white/10">
        <div className="flex items-center gap-2">
          <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <CalendarIcon className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
              <span>{monthNames[month]}</span>
              <span className="text-emerald-400 font-bold">{year}</span>
            </h4>
          </div>
        </div>

        {/* Navigation Arrows */}
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handlePrevMonth}
            disabled={isPrevDisabled}
            className={`p-2 rounded-xl border transition-all ${
              isPrevDisabled
                ? 'opacity-25 border-transparent cursor-not-allowed text-slate-600'
                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white hover:bg-white/10 cursor-pointer'
            }`}
            aria-label="Previous Month"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleNextMonth}
            className="p-2 rounded-xl bg-white/5 border border-white/10 text-slate-300 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
            aria-label="Next Month"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Days of Week Header */}
      <div className="grid grid-cols-7 gap-1 mb-2 text-center">
        {daysOfWeek.map((day) => (
          <div
            key={day}
            className="text-[11px] font-bold uppercase tracking-wider text-slate-400 py-1"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {calendarCells.map((cell, idx) => {
          if (!cell.isCurrentMonth) {
            return (
              <div
                key={idx}
                className="h-10 sm:h-11 flex items-center justify-center text-xs text-slate-700 select-none opacity-20"
              >
                {cell.dayNum}
              </div>
            );
          }

          if (cell.isPast) {
            return (
              <button
                type="button"
                key={idx}
                disabled
                className="h-10 sm:h-11 rounded-xl flex flex-col items-center justify-center text-xs text-slate-600 bg-white/[0.01] cursor-not-allowed opacity-40 line-through select-none"
                title="Past dates are unavailable"
              >
                <span>{cell.dayNum}</span>
              </button>
            );
          }

          const hasBookings = cell.dateStr && bookedDatesCount[cell.dateStr];

          return (
            <motion.button
              type="button"
              key={idx}
              whileTap={{ scale: 0.94 }}
              onClick={() => cell.dateStr && onSelectDate(cell.dateStr)}
              className={`h-10 sm:h-11 rounded-xl flex flex-col items-center justify-center text-xs font-semibold relative transition-all duration-200 cursor-pointer ${
                cell.isSelected
                  ? 'bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-black shadow-lg shadow-emerald-500/30 ring-2 ring-emerald-400'
                  : cell.isToday
                  ? 'bg-emerald-950/80 border border-emerald-500/50 text-emerald-300 font-bold hover:bg-emerald-900/60'
                  : 'bg-white/[0.03] text-slate-200 hover:bg-white/10 hover:text-white border border-transparent hover:border-white/10'
              }`}
            >
              <span>{cell.dayNum}</span>

              {/* Today Label Tag */}
              {cell.isToday && !cell.isSelected && (
                <span className="text-[8px] text-emerald-400 font-extrabold uppercase tracking-tighter -mt-0.5">
                  Today
                </span>
              )}

              {/* Booking Indicator Dot */}
              {hasBookings && !cell.isSelected && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-amber-400" />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Legend Footer */}
      <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-[10px] text-slate-400">
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-emerald-500 inline-block" />
          <span>Selected</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded border border-emerald-500/60 bg-emerald-950 inline-block" />
          <span>Today</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded bg-white/5 text-slate-600 line-through inline-block text-center text-[8px] leading-3">✕</span>
          <span>Past (Disabled)</span>
        </div>
      </div>
    </div>
  );
}

