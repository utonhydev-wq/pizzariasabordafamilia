import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown } from 'lucide-react';

export interface CustomSelectOption {
  value: string;
  label: string;
  sublabel?: string;
  rightLabel?: string;
}

interface CustomSelectProps {
  label: string;
  placeholder?: string;
  options: CustomSelectOption[];
  value: string;
  onChange: (value: string) => void;
  ariaLabel?: string;
}

export const CustomSelect: React.FC<CustomSelectProps> = ({
  label,
  placeholder = 'Selecione uma opção',
  options,
  value,
  onChange,
  ariaLabel,
}) => {
  const [open, setOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number>(-1);
  const [coords, setCoords] = useState<{
    top: number;
    left: number;
    width: number;
    maxHeight: number;
  } | null>(null);

  const triggerRef = useRef<HTMLButtonElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const listboxId = useId();
  const labelId = useId();

  const selectedOption = options.find((opt) => opt.value === value);

  const updatePosition = () => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const preferredHeight = Math.min(280, options.length * 56 + 16);

    const openUpward = spaceBelow < 180 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(280, openUpward ? spaceAbove : spaceBelow));
    const top = openUpward
      ? Math.max(12, rect.top - Math.min(preferredHeight, maxHeight) - 6)
      : rect.bottom + 6;

    setCoords({
      top,
      left: Math.max(12, Math.min(rect.left, window.innerWidth - rect.width - 12)),
      width: Math.min(rect.width, window.innerWidth - 24),
      maxHeight,
    });
  };

  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    const selectedIdx = options.findIndex((o) => o.value === value);
    setHighlightedIndex(selectedIdx >= 0 ? selectedIdx : 0);
  }, [open, options.length, value]);

  useEffect(() => {
    if (!open) return;

    const handleOutsideClick = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node;
      if (
        triggerRef.current?.contains(target) ||
        listRef.current?.contains(target)
      ) {
        return;
      }
      setOpen(false);
    };

    const handleScrollOrResize = () => updatePosition();

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('touchstart', handleOutsideClick, { passive: true });
    window.addEventListener('resize', handleScrollOrResize);
    window.addEventListener('scroll', handleScrollOrResize, true);

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('touchstart', handleOutsideClick);
      window.removeEventListener('resize', handleScrollOrResize);
      window.removeEventListener('scroll', handleScrollOrResize, true);
    };
  }, [open]);

  const handleKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp' || event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        setOpen(true);
      }
      return;
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      setOpen(false);
      triggerRef.current?.focus();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev + 1) % options.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setHighlightedIndex((prev) => (prev <= 0 ? options.length - 1 : prev - 1));
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (highlightedIndex >= 0 && options[highlightedIndex]) {
        onChange(options[highlightedIndex].value);
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
  };

  return (
    <div className="space-y-1.5">
      <label
        id={labelId}
        className="block text-xs font-semibold text-[#57534E] dark:text-[#A8A29E]"
      >
        {label}
      </label>

      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-labelledby={ariaLabel ? undefined : labelId}
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        className="w-full min-h-[46px] px-3.5 py-2.5 rounded-2xl border border-[#E7E2DA] dark:border-white/[0.12] bg-white dark:bg-[#24201D] text-left flex items-center justify-between gap-3 text-base sm:text-sm text-[#1C1917] dark:text-[#FAF8F5] hover:border-[#B91C1C]/40 focus:outline-none focus:border-[#B91C1C] focus:ring-2 focus:ring-[#B91C1C]/20 transition-colors cursor-pointer"
      >
        <span className="min-w-0 flex-1 truncate">
          {selectedOption ? (
            <span className="font-medium">{selectedOption.label}</span>
          ) : (
            <span className="text-[#57534E]/75 dark:text-[#A8A29E]/75">{placeholder}</span>
          )}
        </span>

        <span className="flex items-center gap-2 shrink-0">
          {selectedOption?.rightLabel && (
            <span className="text-xs font-semibold tabular-nums text-[#B91C1C] dark:text-red-400">
              {selectedOption.rightLabel}
            </span>
          )}
          <ChevronDown
            aria-hidden="true"
            className={`w-4 h-4 text-[#57534E] dark:text-[#A8A29E] transition-transform duration-150 ${
              open ? 'rotate-180' : 'rotate-0'
            }`}
          />
        </span>
      </button>

      {open &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={listRef}
            id={listboxId}
            role="listbox"
            aria-labelledby={labelId}
            style={{
              position: 'fixed',
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              maxHeight: `${coords.maxHeight}px`,
            }}
            className="z-[80] overflow-y-auto overscroll-contain rounded-2xl border border-[#E7E2DA] dark:border-white/[0.12] bg-white dark:bg-[#1C1917] shadow-xl shadow-black/15 dark:shadow-black/50 p-1.5"
          >
            {options.map((option, idx) => {
              const isSelected = option.value === value;
              const isHighlighted = idx === highlightedIndex;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                    triggerRef.current?.focus();
                  }}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl text-left flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[#B91C1C]/10 text-[#B91C1C] dark:text-red-400'
                      : isHighlighted
                        ? 'bg-[#FAF8F5] dark:bg-[#24201D] text-[#1C1917] dark:text-[#FAF8F5]'
                        : 'text-[#1C1917] dark:text-[#FAF8F5]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold leading-snug truncate">{option.label}</p>
                    {option.sublabel && (
                      <p className="text-xs text-[#57534E] dark:text-[#A8A29E] truncate mt-0.5">
                        {option.sublabel}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {option.rightLabel && (
                      <span className="text-xs font-bold tabular-nums text-[#57534E] dark:text-[#A8A29E]">
                        {option.rightLabel}
                      </span>
                    )}
                    {isSelected && <Check className="w-4 h-4 shrink-0" aria-hidden="true" />}
                  </div>
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
};
