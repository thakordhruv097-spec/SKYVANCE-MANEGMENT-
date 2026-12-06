import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDisplayDate } from '../utils/projectHelpers';

interface SkyvanceDatePickerProps {
  id?: string;
  ariaLabel?: string;
  value: string; // ISO YYYY-MM-DD or ''
  onChange: (isoDate: string) => void;
  onBlur?: () => void;
  placeholder?: string;
  invalid?: boolean;
  compact?: boolean;
  align?: 'left' | 'right';
  className?: string;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

function parseIsoParts(iso: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  return {
    year: Number(m[1]),
    month: Number(m[2]) - 1,
    day: Number(m[3]),
  };
}

function toIsoDate(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function getTodayIso(): string {
  const now = new Date();
  return toIsoDate(now.getFullYear(), now.getMonth(), now.getDate());
}

export const SkyvanceDatePicker: React.FC<SkyvanceDatePickerProps> = ({
  id,
  ariaLabel,
  value,
  onChange,
  onBlur,
  placeholder = 'Select date',
  invalid = false,
  compact = false,
  align = 'left',
  className = '',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const todayIso = useMemo(() => getTodayIso(), []);
  const selectedParts = useMemo(() => parseIsoParts(value), [value]);
  const initialFocus = selectedParts ?? parseIsoParts(todayIso)!;

  const [viewYear, setViewYear] = useState(initialFocus.year);
  const [viewMonth, setViewMonth] = useState(initialFocus.month);

  useEffect(() => {
    if (open) {
      const target = parseIsoParts(value) ?? parseIsoParts(todayIso)!;
      setViewYear(target.year);
      setViewMonth(target.month);
    }
  }, [open, value, todayIso]);

  useEffect(() => {
    if (!open) return;

    const handleOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
        onBlur?.();
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        onBlur?.();
      }
    };

    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onBlur]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    const prevMonthDays = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();

    const cells: {
      iso: string;
      dayNum: number;
      inCurrentMonth: boolean;
    }[] = [];

    // Leading days from previous month
    for (let i = firstWeekday - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const prevM = viewMonth === 0 ? 11 : viewMonth - 1;
      const prevY = viewMonth === 0 ? viewYear - 1 : viewYear;
      cells.push({
        iso: toIsoDate(prevY, prevM, d),
        dayNum: d,
        inCurrentMonth: false,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({
        iso: toIsoDate(viewYear, viewMonth, d),
        dayNum: d,
        inCurrentMonth: true,
      });
    }

    // Trailing days to complete 6 rows cleanly (42 cells) or complete row
    const remainder = cells.length % 7;
    const trailing = remainder === 0 ? 0 : 7 - remainder;
    for (let d = 1; d <= trailing; d++) {
      const nextM = viewMonth === 11 ? 0 : viewMonth + 1;
      const nextY = viewMonth === 11 ? viewYear + 1 : viewYear;
      cells.push({
        iso: toIsoDate(nextY, nextM, d),
        dayNum: d,
        inCurrentMonth: false,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSelectIso = (iso: string) => {
    onChange(iso);
    setOpen(false);
  };

  const formattedValue = value ? formatDisplayDate(value) : '';

  return (
    <div className={`relative ${className}`.trim()} ref={containerRef}>
      <button
        id={id}
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-full border bg-[#0E0E0E] text-left font-medium transition outline-none ${
          compact
            ? 'min-h-[44px] px-3.5 py-2 text-[13px]'
            : 'min-h-[46px] px-4 py-2.5 text-[14px]'
        } ${
          open
            ? 'border-[#C0FF00]/65 shadow-[0_0_0_3px_rgba(192,255,0,0.12)]'
            : invalid
              ? 'border-[#FF5A52]'
              : 'border-[#282828] hover:border-[#8C9199]/60'
        }`}
      >
        <span
          className={`truncate ${
            formattedValue ? 'font-semibold text-[#F2F3F5]' : 'text-[#787878]'
          }`}
        >
          {formattedValue || placeholder}
        </span>
        <Calendar
          size={16}
          className={`shrink-0 transition-colors ${
            open ? 'text-[#C0FF00]' : 'text-[#8C9199]'
          }`}
        />
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Choose date"
          className={`absolute top-[calc(100%+8px)] z-50 w-[min(308px,calc(100vw-2.5rem))] rounded-[24px] border border-[#282828] bg-[#161616] p-4 shadow-[0_24px_60px_rgba(0,0,0,0.92)] ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {/* Calendar Header */}
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="text-[14.5px] font-extrabold text-[#FFFFFF]">
              {MONTH_NAMES[viewMonth]}{' '}
              <span className="text-[#8C9199]">{viewYear}</span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrevMonth}
                aria-label="Previous month"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#282828] bg-[#1D1D1D] text-[#C9CDD3] transition hover:border-[#8C9199]/60 hover:bg-[#282828] hover:text-[#FFFFFF]"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={goNextMonth}
                aria-label="Next month"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#282828] bg-[#1D1D1D] text-[#C9CDD3] transition hover:border-[#8C9199]/60 hover:bg-[#282828] hover:text-[#FFFFFF]"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Weekday Headers */}
          <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day) => (
              <span
                key={day}
                className="py-1 text-[11px] font-bold uppercase tracking-wider text-[#787878]"
              >
                {day}
              </span>
            ))}
          </div>

          {/* Day Grid */}
          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell) => {
              const isSelected = cell.iso === value;
              const isToday = cell.iso === todayIso;
              return (
                <button
                  key={cell.iso}
                  type="button"
                  aria-label={formatDisplayDate(cell.iso)}
                  aria-pressed={isSelected}
                  onClick={() => handleSelectIso(cell.iso)}
                  className={`relative flex h-9 w-full items-center justify-center rounded-full text-[13px] transition ${
                    isSelected
                      ? 'bg-[#C0FF00] font-extrabold text-[#0E0E0E] shadow-[0_4px_14px_rgba(192,255,0,0.3)]'
                      : isToday
                        ? 'border border-[#C0FF00]/55 bg-[#C0FF00]/10 font-bold text-[#C0FF00] hover:bg-[#C0FF00]/20'
                        : cell.inCurrentMonth
                          ? 'font-semibold text-[#F2F3F5] hover:bg-[#282828] hover:text-[#FFFFFF]'
                          : 'font-medium text-[#52565E] hover:bg-[#202020] hover:text-[#8C9199]'
                  }`}
                >
                  {cell.dayNum}
                </button>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#282828] pt-3">
            <button
              type="button"
              onClick={() => handleSelectIso('')}
              className="rounded-full px-3.5 py-1.5 text-[12px] font-bold text-[#8C9199] transition hover:bg-[#222222] hover:text-[#FFFFFF]"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => handleSelectIso(todayIso)}
              className="rounded-full border border-[#C0FF00]/35 bg-[#C0FF00]/12 px-3.5 py-1.5 text-[12px] font-bold text-[#C0FF00] transition hover:bg-[#C0FF00]/22"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

