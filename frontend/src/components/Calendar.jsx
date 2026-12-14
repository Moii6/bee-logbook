import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const WEEK_DAYS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];

// Parse ISO date string as local date (avoids UTC offset shifting the day)
const toLocal = (dateStr) => {
  const d = new Date(dateStr);
  return new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
};

const sameDay = (a, b) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export default function Calendar({ events, selectedDate, onSelectDay, onMonthChange }) {
  const [viewDate, setViewDate] = useState(new Date());

  const goToMonth = (d) => {
    setViewDate(d);
    onMonthChange?.(d);
  };

  const year  = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const today = new Date();

  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth  = new Date(year, month + 1, 0).getDate();

  const eventDaysInMonth = new Set(
    events.flatMap((e) => {
      const start = toLocal(e.startDate);
      const end   = toLocal(e.endDate);
      const days  = [];
      const cur   = new Date(start);
      while (cur <= end) {
        if (cur.getFullYear() === year && cur.getMonth() === month) {
          days.push(cur.getDate());
        }
        cur.setDate(cur.getDate() + 1);
      }
      return days;
    })
  );

  const monthLabel = viewDate.toLocaleDateString('es-MX', {
    month: 'long',
    year: 'numeric',
  });

  const cells = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const handleSelect = (day) => {
    if (!day) return;
    const date = new Date(year, month, day);
    // Tocar de nuevo el día seleccionado lo deselecciona
    onSelectDay(selectedDate && sameDay(date, selectedDate) ? null : date);
  };

  return (
    <div className="calendar">
      <div className="cal-header">
        <button className="cal-nav" onClick={() => goToMonth(new Date(year, month - 1, 1))}>
          <ChevronLeft size={18} />
        </button>
        <span className="cal-month-label">{monthLabel}</span>
        <button className="cal-nav" onClick={() => goToMonth(new Date(year, month + 1, 1))}>
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="cal-grid">
        {WEEK_DAYS.map((d) => (
          <div key={d} className="cal-weekday">{d}</div>
        ))}
        {cells.map((day, i) => {
          if (!day) return <div key={`e-${i}`} />;
          const dayDate  = new Date(year, month, day);
          const isToday  = sameDay(dayDate, today);
          const isSel    = selectedDate && sameDay(dayDate, selectedDate);
          const hasEvent = eventDaysInMonth.has(day);

          return (
            <button
              key={day}
              className={[
                'cal-day',
                hasEvent  ? 'has-event' : '',
                isToday   ? 'is-today'  : '',
                isSel     ? 'is-selected' : '',
              ].join(' ')}
              onClick={() => handleSelect(day)}
            >
              {day}
            </button>
          );
        })}
      </div>
    </div>
  );
}
