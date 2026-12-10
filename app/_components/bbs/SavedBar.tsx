"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useRef, useState } from "react";

import { BAR_VISIBLE, openSaved, useSaved } from "@/app/_lib/saved";

import { CartIcon, HeartIcon } from "./Saved";
import { telHref } from "@/app/_lib/contacts";

import { HOVER_EASE, MOB_L, MOB_SB } from "./ui";

// Шапка-магазин (вариант C с канваса): синяя полоса сверху — адрес, телефон,
// «Обране», «Кошик»; в основной шапке лупа, поиск выпадает панелью под ней.
// На мобиле — иконки в закреплённой шапке. Пока полоса или иконки на экране,
// плавающий виджет спрятан.

type Result = {
  total: number;
  filters: { label: string; group: string; href: string; hex?: string | null }[];
  products: { href: string; name: string; brand: string; subtitle: string; image: string | null }[];
};

function SearchIcon({ className = "size-[20px]" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M16 16l4 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Поле поиска с выпадающими подсказками: фильтры каталога и товары. */
function Search({ compact, autoFocus = false }: { compact: boolean; autoFocus?: boolean }) {
  const router = useRouter();
  const id = useId();
  const [q, setQ] = useState("");
  const [res, setRes] = useState<Result | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const box = useRef<HTMLDivElement>(null);

  // Запрос с паузой 200 мс; устаревший ответ отбрасываем.
  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetch(`/api/search/?q=${encodeURIComponent(term)}`, { signal: ctrl.signal })
        .then((r) => r.json())
        .then((data: Result) => {
          setRes(data);
          setActive(-1);
        })
        .catch(() => {});
    }, 200);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  const shown = q.trim().length >= 2 ? res : null;
  const links = shown ? [...shown.filters.map((f) => f.href), ...shown.products.map((p) => p.href)] : [];
  const go = (href: string) => {
    setOpen(false);
    router.push(href);
  };

  return (
    <div ref={box} className="relative min-w-px flex-1">
      <label
        className={`flex items-center gap-[12px] bg-white text-card-gray shadow-[inset_0_0_0_1px_var(--color-light-gray)] transition-shadow ${HOVER_EASE} focus-within:shadow-[inset_0_0_0_1px_var(--color-blue)] ${
          compact ? "px-[12px] py-[10px]" : "px-[16px] py-[12px]"
        }`}
      >
        <SearchIcon />
        <input
          type="search"
          autoFocus={autoFocus}
          role="combobox"
          aria-expanded={open && !!shown}
          aria-controls={`${id}-list`}
          aria-activedescendant={active >= 0 ? `${id}-${active}` : undefined}
          aria-label="Пошук товарів"
          placeholder={compact ? "Пошук: колір, колекція…" : "Пошук за назвою, кольором, колекцією або артикулом"}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Escape") setOpen(false);
            if (!links.length) return;
            if (e.key === "ArrowDown") {
              e.preventDefault();
              setActive((i) => (i + 1) % links.length);
            }
            if (e.key === "ArrowUp") {
              e.preventDefault();
              setActive((i) => (i <= 0 ? links.length - 1 : i - 1));
            }
            if (e.key === "Enter") {
              e.preventDefault();
              go(links[Math.max(active, 0)]);
            }
          }}
          className={`min-w-px flex-1 bg-transparent p-0 ${MOB_L} text-ink outline-none placeholder:text-card-gray [&::-webkit-search-cancel-button]:hidden`}
        />
      </label>

      {open && shown && (
        <div
          id={`${id}-list`}
          role="listbox"
          className="absolute inset-x-0 top-full z-50 mt-[8px] flex max-h-[min(70dvh,32rem)] flex-col overflow-y-auto bg-white py-[8px] shadow-[0_24px_60px_rgb(0_0_0/0.14),0_4px_12px_rgb(0_0_0/0.06)]"
        >
          {shown.filters.length > 0 && (
            <div className="flex flex-wrap gap-[8px] px-[16px] py-[8px]">
              {shown.filters.map((f, i) => (
                <a
                  key={f.href}
                  id={`${id}-${i}`}
                  role="option"
                  aria-selected={active === i}
                  href={f.href}
                  onClick={(e) => {
                    e.preventDefault();
                    go(f.href);
                  }}
                  className={`flex items-center gap-[8px] bg-light-gray px-[0.75em] py-[0.5em] ${MOB_L} text-[14px] text-ink transition-colors ${HOVER_EASE} hover:text-red ${
                    active === i ? "text-red" : ""
                  }`}
                >
                  {f.hex && (
                    <span
                      aria-hidden
                      className="size-[12px] shrink-0 rounded-full shadow-[inset_0_0_0_1px_rgb(0_0_0/0.15)]"
                      style={{ background: f.hex }}
                    />
                  )}
                  <span className="text-card-gray">{f.group}:</span>
                  <span>{f.label}</span>
                </a>
              ))}
            </div>
          )}
          {shown.products.map((p, k) => {
            const i = shown.filters.length + k;
            return (
              <a
                key={p.href}
                id={`${id}-${i}`}
                role="option"
                aria-selected={active === i}
                href={p.href}
                onClick={(e) => {
                  e.preventDefault();
                  go(p.href);
                }}
                className={`flex items-center gap-[12px] px-[16px] py-[8px] transition-colors ${HOVER_EASE} hover:bg-light-gray ${
                  active === i ? "bg-light-gray" : ""
                }`}
              >
                <span className="relative aspect-square w-[48px] shrink-0 overflow-hidden bg-light-gray">
                  {p.image && <img src={p.image} alt="" className="absolute inset-0 size-full object-cover" />}
                </span>
                <span className="flex min-w-px flex-col gap-[4px]">
                  <span className={`${MOB_SB} leading-[1.2] text-ink`}>
                    {p.name} <span className="font-normal text-card-gray">{p.brand}</span>
                  </span>
                  {p.subtitle && <span className={`${MOB_L} text-[14px] leading-[1.3] text-card-gray`}>{p.subtitle}</span>}
                </span>
              </a>
            );
          })}
          {shown.total === 0 && shown.filters.length === 0 && (
            <p className={`px-[16px] py-[12px] ${MOB_L} text-card-gray`}>Нічого не знайдено. Спробуйте колір або колекцію.</p>
          )}
          {shown.total > shown.products.length && (
            <p className={`px-[16px] pt-[8px] pb-[4px] ${MOB_L} text-[14px] text-card-gray`}>
              Ще {shown.total - shown.products.length} — уточніть запит
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** Сообщить виджету, что элемент с «Обране / Кошик» на экране. */
function useBarVisibility() {
  const ref = useRef<HTMLDivElement>(null);
  const id = useId();
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const send = (visible: boolean) =>
      window.dispatchEvent(new CustomEvent(BAR_VISIBLE, { detail: { id, visible } }));
    const io = new IntersectionObserver(([e]) => send(e.isIntersecting));
    io.observe(el);
    return () => {
      io.disconnect();
      send(false);
    };
  }, [id]);
  return ref;
}

const HEART_D = "M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z";

/** Десктоп: синяя полоса над шапкой — адрес шоуруму, телефон, обране, кошик. */
export function TopBar({ phone, address, className = "" }: { phone: string; address: string; className?: string }) {
  const saved = useSaved();
  const ref = useBarVisibility();
  const link = `flex items-center gap-[8px] py-[12px] text-white transition-colors ${HOVER_EASE} hover:text-back-card-gray`;
  return (
    <div ref={ref} className={`flex w-full min-w-[1280px] justify-center bg-blue ${className}`}>
      <div className="flex w-[1280px] items-center gap-[32px] px-[80px] text-[15px] leading-[16px]">
        <Link href="/kontakty/" className={`${link} font-light`}>
          Шоурум: {address.replace(/,\s*Україна$/, "")}
        </Link>
        <span className="flex-1" />
        <a href={telHref(phone)} className={`${link} font-semibold tabular-nums`}>
          {phone}
        </a>
        <button type="button" onClick={() => openSaved("liked")} className={`${link} cursor-pointer`}>
          <svg viewBox="0 0 24 24" aria-hidden className="size-[18px]">
            <path d={HEART_D} fill={saved.liked.length ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" />
          </svg>
          Обране <span className="font-semibold tabular-nums">{saved.liked.length}</span>
        </button>
        <button type="button" onClick={() => openSaved("cart")} className={`${link} cursor-pointer`}>
          <CartIcon className="size-[18px]" />
          Кошик <span className="font-semibold tabular-nums">{saved.cart.length}</span>
        </button>
      </div>
    </div>
  );
}

/** Закрыть панель поиска при переходе на другую страницу. */
function useClosedOnNavigate(close: () => void) {
  const path = usePathname();
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    close();
  }, [path, close]);
}

const SEARCH_BTN = `flex shrink-0 cursor-pointer items-center justify-center p-[10px] text-ink transition-colors ${HOVER_EASE} hover:text-red`;

/**
 * Десктоп: лупа в основной шапке, панель поиска под шапкой (как мега-меню).
 * Позиционируется от <header> — у обёртки нет position.
 */
export function HeaderSearch() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useClosedOnNavigate(close);
  return (
    <>
      <button
        type="button"
        aria-label={open ? "Закрити пошук" : "Пошук"}
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={`${SEARCH_BTN} ${open ? "text-red" : ""}`}
      >
        {open ? <CloseIcon /> : <SearchIcon />}
      </button>
      {open && (
        <div
          className="absolute inset-x-0 top-full z-[3] flex justify-center bg-white shadow-[inset_0_-1px_0_var(--color-light-gray),0_24px_48px_rgb(0_0_0/0.08)]"
          onKeyDown={(e) => e.key === "Escape" && close()}
        >
          <div className="flex w-[1280px] px-[80px] py-[16px]">
            <Search compact={false} autoFocus />
          </div>
        </div>
      )}
    </>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[20px]">
      <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Мобилка: лупа, обране и кошик в закреплённой шапке; поиск — строкой под ней. */
export function MobileSavedIcons() {
  const saved = useSaved();
  const ref = useBarVisibility();
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  useClosedOnNavigate(close);
  const badge = (n: number) =>
    n > 0 && (
      <span className="absolute top-[2px] right-[2px] flex min-w-[1.4em] justify-center rounded-full bg-red px-[0.3em] text-[11px] leading-[1.4em] font-semibold text-white tabular-nums">
        {n}
      </span>
    );
  const btn = `relative flex shrink-0 cursor-pointer items-center justify-center p-[8px] text-ink transition-colors ${HOVER_EASE} hover:text-red`;
  return (
    <div ref={ref} className="ml-auto flex items-center">
      <button type="button" aria-label={open ? "Закрити пошук" : "Пошук"} aria-expanded={open} onClick={() => setOpen((o) => !o)} className={btn}>
        {open ? <CloseIcon /> : <SearchIcon />}
      </button>
      <button type="button" aria-label={`Обране: ${saved.liked.length}`} onClick={() => openSaved("liked")} className={btn}>
        <HeartIcon filled={saved.liked.length > 0} className={`size-[20px] ${saved.liked.length ? "text-red" : ""}`} />
        {badge(saved.liked.length)}
      </button>
      <button type="button" aria-label={`Кошик: ${saved.cart.length}`} onClick={() => openSaved("cart")} className={btn}>
        <CartIcon />
        {badge(saved.cart.length)}
      </button>
      {open && (
        <div
          className="absolute inset-x-0 top-full bg-white px-[16px] py-[8px] shadow-[inset_0_-1px_0_var(--color-light-gray),0_16px_32px_rgb(0_0_0/0.08)]"
          onKeyDown={(e) => e.key === "Escape" && close()}
        >
          <Search compact autoFocus />
        </div>
      )}
    </div>
  );
}
