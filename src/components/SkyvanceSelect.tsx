import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
  hint?: string;
  icon?: React.ReactNode;
}

interface SkyvanceSelectProps<T extends string> {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
  hideLabel?: boolean;
  compact?: boolean;
  className?: string;
}

export function SkyvanceSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  hideLabel = false,
  compact = false,
  className = '',
}: SkyvanceSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption =
    options.find((opt) => opt.value === value) ?? options[0];

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className={`relative ${className}`.trim()} ref={containerRef}>
      {!hideLabel && (
        <span className="mb-1.5 block text-[13px] font-bold text-[#C9CDD3]">
          {label}
        </span>
      )}

      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={label}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 rounded-full border bg-[#0E0E0E] text-left font-semibold text-[#F2F3F5] transition outline-none ${
          compact ? 'min-h-[38px] px-3.5 py-1.5 text-[13px]' : 'min-h-[44px] px-4 py-2.5 text-[14px]'
        } ${
          open
            ? 'border-[#C0FF00]/65 shadow-[0_0_0_3px_rgba(192,255,0,0.12)]'
            : 'border-[#282828] hover:border-[#8C9199]/60'
        }`}
      >
        <span className="flex min-w-0 items-center gap-2">
          {selectedOption?.icon && (
            <span className="flex shrink-0 items-center justify-center">
              {selectedOption.icon}
            </span>
          )}
          <span className="truncate">{selectedOption?.label}</span>
        </span>
        <ChevronDown
          size={15}
          className={`shrink-0 text-[#8C9199] transition-transform duration-200 ${
            open ? 'rotate-180 text-[#C0FF00]' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label={label}
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 min-w-[175px] rounded-[20px] border border-[#282828] bg-[#161616] p-1.5 shadow-[0_18px_48px_rgba(0,0,0,0.88)]"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between gap-2 rounded-full px-3.5 py-2 text-left text-[13px] font-semibold transition ${
                  isSelected
                    ? 'bg-[#282828] text-[#FFFFFF]'
                    : 'text-[#C9CDD3] hover:bg-[#202020] hover:text-[#FFFFFF]'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  {option.icon && (
                    <span className="flex shrink-0 items-center justify-center">
                      {option.icon}
                    </span>
                  )}
                  <span className="truncate">{option.label}</span>
                  {option.hint && (
                    <span className="truncate text-[11.5px] font-medium text-[#787878]">
                      {option.hint}
                    </span>
                  )}
                </span>
                {isSelected && (
                  <Check size={14} strokeWidth={2.5} className="shrink-0 text-[#C0FF00]" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
