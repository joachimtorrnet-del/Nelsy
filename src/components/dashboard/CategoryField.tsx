/**
 * Category picker for a service (website offer editor and app service editor).
 * A combobox: the pro's own categories, then suggestions, and free text to create one.
 * Stored in services.category; empty means no category.
 */
import { useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Plus, X } from 'lucide-react';
import { CATEGORY_MAX, categoryOptions, existingCategories, normalizeCategory } from '@/lib/serviceCategories';
import type { CategorizedService } from '@/lib/serviceCategories';

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** Her services, for her own categories (any shape with name + category). */
  services: readonly CategorizedService[];
  variant: 'web' | 'app';
  label?: string;
}

const STYLES = {
  web: {
    label: 'text-sm font-medium text-gray-700 block mb-1.5',
    input: 'w-full pl-3.5 pr-16 py-2.5 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-[#F52B8C] focus:border-transparent outline-none bg-white',
    list: 'absolute left-0 right-0 z-40 max-h-72 overflow-auto rounded-2xl border border-gray-100 bg-white py-1.5 shadow-xl',
    option: 'flex w-full items-center gap-2 px-3.5 py-2.5 text-left text-sm text-gray-800',
    activeOption: 'bg-[#FFF0F7]',
    group: 'px-3.5 pb-1 pt-2 text-[11px] font-bold uppercase tracking-widest text-gray-400',
    hint: 'mt-1.5 text-xs text-gray-400',
    icon: 16,
  },
  app: {
    label: 'mb-2 block text-[15px] font-semibold text-[#1A1A1A]',
    input: 'h-14 w-full rounded-2xl border-2 border-[#ECE6EC] bg-white pl-4 pr-24 text-[17px] outline-none transition placeholder:text-gray-400 focus:border-[#F52B8C]',
    list: 'absolute left-0 right-0 z-40 max-h-[300px] overflow-auto overscroll-contain rounded-[20px] bg-white py-2 shadow-[0_18px_48px_-12px_rgba(64,36,56,0.28)]',
    option: 'flex min-h-[48px] w-full items-center gap-3 px-4 text-left text-[17px] text-[#1A1A1A]',
    activeOption: 'bg-[#FFF0F7]',
    group: 'px-4 pb-1 pt-2 text-[12px] font-semibold uppercase tracking-wide text-gray-400',
    hint: 'mt-1.5 block text-[14px] text-gray-400',
    icon: 18,
  },
} as const;

export function CategoryField({ value, onChange, services, variant, label = 'Category' }: Props) {
  const s = STYLES[variant];
  const uid = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(0);
  // While typing, the list filters on the text; when just opened, it shows everything.
  const [filtering, setFiltering] = useState(false);
  // Open upward when the field sits near the bottom of the screen (under a sticky footer)
  const [dropUp, setDropUp] = useState(false);
  const openList = () => {
    const r = inputRef.current?.getBoundingClientRect();
    setDropUp(!!r && window.innerHeight - r.bottom < 340 && r.top > 340);
    setOpen(true);
  };

  const mine = useMemo(() => new Set(existingCategories(services)), [services]);
  const options = useMemo(() => categoryOptions(services, filtering ? value : ''), [services, value, filtering]);
  const typed = normalizeCategory(value);
  const exact = options.some((o) => o.toLocaleLowerCase() === typed.toLocaleLowerCase());
  const items: { value: string; create?: boolean }[] = [
    ...(typed && !exact && filtering ? [{ value: typed, create: true }] : []),
    ...options.map((o) => ({ value: o })),
  ];

  const pick = (v: string) => {
    onChange(normalizeCategory(v).slice(0, CATEGORY_MAX));
    setOpen(false);
    setFiltering(false);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!open) openList();
      else setHighlight((h) => Math.min(items.length - 1, h + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => Math.max(0, h - 1));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      if (items[highlight]) pick(items[highlight].value);
      else setOpen(false);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      setOpen(false);
    }
  };

  const listId = `${uid}-list`;
  const optionId = (i: number) => `${uid}-opt-${i}`;
  const firstSuggestion = items.findIndex((it) => !it.create && !mine.has(it.value));

  return (
    <div className="relative">
      <label htmlFor={`${uid}-input`} className={s.label}>
        {label} <span className="font-normal text-gray-400">optional</span>
      </label>
      <div className="relative">
        <input
          ref={inputRef}
          id={`${uid}-input`}
          role="combobox"
          aria-expanded={open}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={open && items[highlight] ? optionId(highlight) : undefined}
          autoComplete="off"
          enterKeyHint="done"
          maxLength={CATEGORY_MAX}
          className={s.input}
          value={value}
          placeholder="Gel-X, Acrylic, Pedicure..."
          onChange={(e) => { onChange(e.target.value); setFiltering(true); if (!open) openList(); setHighlight(0); }}
          onFocus={() => { openList(); setHighlight(0); }}
          onBlur={() => {
            // Let a tap on an option land first
            setTimeout(() => { setOpen(false); setFiltering(false); onChange(normalizeCategory(inputRef.current?.value ?? '')); }, 120);
          }}
          onKeyDown={onKeyDown}
        />
        <div className="absolute right-1 top-1/2 flex -translate-y-1/2 items-center">
          {value && (
            <button
              type="button"
              aria-label="Clear category"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => { onChange(''); setFiltering(false); inputRef.current?.focus(); }}
              className="flex h-11 w-9 items-center justify-center text-gray-400 hover:text-gray-600"
            >
              <X size={s.icon} />
            </button>
          )}
          <button
            type="button"
            tabIndex={-1}
            aria-label={open ? 'Close categories' : 'Show categories'}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => { if (open) setOpen(false); else { setFiltering(false); openList(); inputRef.current?.focus(); } }}
            className="flex h-11 w-9 items-center justify-center text-gray-400"
          >
            <ChevronDown size={s.icon} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
        {open && items.length > 0 && (
          <ul id={listId} role="listbox" aria-label="Categories" className={`${s.list} ${dropUp ? 'bottom-full mb-2' : 'top-full mt-2'}`}>
            {items.map((it, i) => {
              const selected = !it.create && it.value.toLocaleLowerCase() === typed.toLocaleLowerCase();
              return (
                <li key={`${it.create ? 'new' : 'opt'}-${it.value}`} role="presentation">
                  {i === 0 && !it.create && mine.has(it.value) && <p className={s.group} aria-hidden="true">Your categories</p>}
                  {i === firstSuggestion && <p className={s.group} aria-hidden="true">Suggestions</p>}
                  <div
                    id={optionId(i)}
                    role="option"
                    aria-selected={selected}
                    onMouseDown={(e) => e.preventDefault()}
                    onMouseEnter={() => setHighlight(i)}
                    onClick={() => pick(it.value)}
                    className={`${s.option} cursor-pointer ${i === highlight ? s.activeOption : ''}`}
                  >
                    {it.create ? (
                      <>
                        <Plus size={s.icon} className="shrink-0 text-[#F52B8C]" />
                        <span className="min-w-0 truncate">Create “<strong className="font-semibold">{it.value}</strong>”</span>
                      </>
                    ) : (
                      <>
                        <span className="min-w-0 flex-1 truncate">{it.value}</span>
                        {selected && <Check size={s.icon} className="shrink-0 text-[#F52B8C]" />}
                      </>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <p className={s.hint}>Clients see your services grouped by category on your page.</p>
    </div>
  );
}

