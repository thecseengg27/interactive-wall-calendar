'use client';

import { useState, useEffect } from 'react';

export default function Home() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [notesText, setNotesText] = useState('');

  const getCurrentNoteKey = (): string => {
    if (startDate && endDate) {
      const s = startDate.toISOString().split('T')[0];
      const e = endDate.toISOString().split('T')[0];
      return `range-${s}-${e}`;
    }
    const y = currentMonth.getFullYear();
    const m = currentMonth.getMonth() + 1;
    return `month-${y}-${m}`;
  };

  useEffect(() => {
    const key = getCurrentNoteKey();
    const saved = localStorage.getItem(key);
    setNotesText(saved || '');
  }, [currentMonth, startDate, endDate]);

  useEffect(() => {
    const key = getCurrentNoteKey();
    if (key) localStorage.setItem(key, notesText);
  }, [notesText, currentMonth, startDate, endDate]);

  const generateCalendarDays = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const prevMonthLastDay = new Date(year, month, 0).getDate();

    const days: { date: Date; isCurrentMonth: boolean }[] = [];

    for (let i = firstDay - 1; i >= 0; i--) {
      days.push({ date: new Date(year, month - 1, prevMonthLastDay - i), isCurrentMonth: false });
    }
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ date: new Date(year, month, i), isCurrentMonth: true });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), isCurrentMonth: false });
    }
    return days;
  };

  const isSameDay = (d1: Date, d2: Date | null) => {
    if (!d2) return false;
    return d1.toDateString() === d2.toDateString();
  };

  const isInRange = (day: Date) => {
    if (!startDate || !endDate) return false;
    return day >= startDate && day <= endDate;
  };

  const handleDayClick = (date: Date, isCurrentMonth: boolean) => {
    if (!isCurrentMonth) return;
    if (!startDate || (startDate && endDate)) {
      setStartDate(date);
      setEndDate(null);
    } else {
      if (date < startDate) {
        setEndDate(startDate);
        setStartDate(date);
      } else {
        setEndDate(date);
      }
    }
  };

  const clearRange = () => {
    setStartDate(null);
    setEndDate(null);
  };

  const prevMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1));
  };

  const goToToday = () => {
    setCurrentMonth(new Date());
    setStartDate(null);
    setEndDate(null);
  };

  const days = generateCalendarDays();
  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const formatRange = () => {
    if (!startDate || !endDate) return '';
    const opt: Intl.DateTimeFormatOptions = { month: 'short', day: 'numeric', year: 'numeric' };
    return `${startDate.toLocaleDateString('en-US', opt)} – ${endDate.toLocaleDateString('en-US', opt)}`;
  };

  return (
    <div className="min-h-screen bg-[#f5f0e8] py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-5xl font-bold text-amber-950 tracking-widest">WALL CALENDAR</h1>
          <p className="text-amber-700 mt-1 text-lg">Interactive • Responsive • Inspired by the reference</p>
        </div>

        <div className="relative mb-10 rounded-3xl overflow-hidden shadow-2xl border-8 border-amber-900">
          <img src="https://picsum.photos/id/1015/1200/420" alt="Calendar hero image" className="w-full h-[420px] object-cover" />
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 bg-white rounded-3xl shadow-xl p-8 border border-amber-200">
            <div className="flex items-center justify-between mb-6">
              <button onClick={prevMonth} className="px-5 py-3 hover:bg-amber-100 rounded-2xl text-3xl transition-colors">←</button>
              <h2 className="text-5xl font-bold text-amber-950">
                {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
              </h2>
              <button onClick={nextMonth} className="px-5 py-3 hover:bg-amber-100 rounded-2xl text-3xl transition-colors">→</button>
            </div>

            <button onClick={goToToday} className="mb-6 px-6 py-2 text-sm font-medium bg-amber-100 hover:bg-amber-200 rounded-3xl transition-colors">← Today</button>

            <div className="grid grid-cols-7 gap-px bg-amber-200 p-px rounded-3xl mb-2">
              {weekDays.map((day) => (
                <div key={day} className="bg-white py-4 text-center text-sm font-semibold text-amber-600">{day}</div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-px bg-amber-200 p-px rounded-3xl">
              {days.map(({ date, isCurrentMonth }, i) => {
                const isStart = isSameDay(date, startDate);
                const isEnd = isSameDay(date, endDate);
                const inRange = isInRange(date);
                return (
                  <div
                    key={i}
                    onClick={() => handleDayClick(date, isCurrentMonth)}
                    className={`aspect-square flex items-center justify-center text-2xl font-medium rounded-2xl transition-all select-none
                      ${isCurrentMonth ? 'text-amber-950 hover:bg-amber-50' : 'text-amber-300 cursor-default'}
                      ${inRange ? 'bg-blue-100' : ''}
                      ${isStart ? 'bg-blue-600 text-white ring-2 ring-blue-300' : ''}
                      ${isEnd ? 'bg-blue-600 text-white ring-2 ring-blue-300' : ''}
                    `}
                  >
                    {date.getDate()}
                  </div>
                );
              })}
            </div>

            {startDate && endDate && (
              <div className="mt-8 p-6 bg-amber-50 border border-amber-200 rounded-3xl flex items-center justify-between">
                <div>
                  <div className="uppercase text-xs tracking-widest text-amber-600">Selected Range</div>
                  <div className="text-3xl font-semibold text-amber-950">{formatRange()}</div>
                </div>
                <button onClick={clearRange} className="px-8 py-4 bg-white border border-amber-300 hover:border-red-300 hover:text-red-600 rounded-3xl transition-colors">Clear</button>
              </div>
            )}
          </div>

          <div className="lg:w-96 bg-white rounded-3xl shadow-xl p-8 border border-amber-200 flex flex-col">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">📝</span>
              <h3 className="text-3xl font-semibold text-amber-950">Notes</h3>
            </div>

            <p className="text-amber-600 mb-4 text-sm font-medium">
              {startDate && endDate ? `For range: ${formatRange()}` : `Monthly memo — ${currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}`}
            </p>

            <textarea
              value={notesText}
              onChange={(e) => setNotesText(e.target.value)}
              placeholder="Write your memos, events, or ideas here..."
              className="flex-1 w-full p-6 border border-amber-200 rounded-3xl focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none text-amber-950 placeholder:text-amber-400"
            />

            <div className="mt-4 text-xs text-amber-500 text-right italic">💾 Saved automatically</div>
          </div>
        </div>

        <div className="text-center mt-16 text-amber-400 text-sm">
          Built for the Frontend Engineering Challenge • Fully responsive • localStorage persistence
        </div>
      </div>
    </div>
  );
}