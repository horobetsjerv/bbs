"use client";

/* eslint-disable @next/next/no-img-element */
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

import { imgSrc } from "@/app/_lib/img";
import {
  BAR_VISIBLE,
  OPEN_SAVED,
  addSaved,
  clearSaved,
  hasSaved,
  openSaved,
  removeSaved,
  toggleSaved,
  useSaved,
  type SavedItem,
  type SavedList,
} from "@/app/_lib/saved";

import LeadFormFields from "./LeadFormFields";
import {
  H2_SB,
  H3_SB,
  H4_L,
  HOVER_EASE,
  MOB_L,
  MOB_SB,
  OutlineBtn,
  PrimaryBtn,
} from "./ui";

// Обране и кошик (созвон с клиентом): сердечко на фото товара, «Купити» на
// странице товара, виджет справа внизу — появляется после первого действия.
// Полного оформления заказа нет: кошик уходит заявкой через общую форму
// (Telegram, таблица), в сообщении — названия и ссылки товаров.

type ItemInput = Omit<SavedItem, "href"> & { href?: string };

/** Иконки одного набора: сетка 24, линия 2, скруглённые концы. */
export function HeartIcon({
  filled = false,
  className = "size-[20px]",
}: {
  filled?: boolean;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        d="M12 20.5s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.6a4.3 4.3 0 0 1 7.5 2.7c0 5.6-7.5 10.2-7.5 10.2z"
        fill={filled ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function CartIcon({
  className = "size-[20px]",
}: {
  className?: string;
}) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <path
        d="M5 8h14l-1.2 11.1a1 1 0 0 1-1 .9H7.2a1 1 0 0 1-1-.9L5 8zM9 10V7a3 3 0 0 1 6 0v3"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="size-[20px]">
      <path
        d="M6 6l12 12M18 6L6 18"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Адрес товара: явный (карточка) или текущей страницы (страница товара). */
function useItem(input: ItemInput): SavedItem {
  const path = usePathname();
  return { ...input, href: input.href ?? path };
}

/**
 * Сердечко поверх фото товара. Кладётся рядом со ссылкой карточки, а не
 * внутрь неё (кнопка внутри <a> — невалидная разметка).
 */
export function LikeButton({
  item: input,
  className = "",
}: {
  item: ItemInput;
  className?: string;
}) {
  const item = useItem(input);
  const saved = useSaved();
  const on = hasSaved(saved, "liked", item.href);
  return (
    <button
      type="button"
      aria-label={on ? "Прибрати з обраного" : "Додати в обране"}
      aria-pressed={on}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSaved("liked", item);
      }}
      className={`z-[4] flex cursor-pointer items-center justify-center rounded-full bg-white/90 p-[0.5em] shadow-[0_4px_16px_rgb(0_0_0/0.08),0_1px_3px_rgb(0_0_0/0.06)] transition-colors ${HOVER_EASE} hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
        on ? "text-red" : "text-ink hover:text-red"
      } ${className}`}
    >
      <HeartIcon filled={on} />
    </button>
  );
}

/** «Купити»: кладёт товар в кошик и открывает его с формой заявки. */
export function BuyButton({
  item: input,
  className = "",
}: {
  item: ItemInput;
  className?: string;
}) {
  const item = useItem(input);
  return (
    <PrimaryBtn
      py={14}
      className={className}
      onClick={() => {
        addSaved("cart", item);
        openSaved("cart");
      }}
    >
      Купити
    </PrimaryBtn>
  );
}

/**
 * «Додати в кошик»: кладёт товар без перехода — виджет снизу подпрыгивает.
 * Уже в кошике — «У кошику», клик открывает кошик.
 */
export function AddToCartButton({
  item: input,
  className = "",
}: {
  item: ItemInput;
  className?: string;
}) {
  const item = useItem(input);
  const inCart = hasSaved(useSaved(), "cart", item.href);
  return (
    <OutlineBtn
      className={`justify-center ${className}`}
      onClick={() => (inCart ? openSaved("cart") : addSaved("cart", item))}
    >
      {inCart ? "У кошику" : "Додати в кошик"}
    </OutlineBtn>
  );
}

/** Счётчик на кнопке виджета; при росте коротко подпрыгивает. */
function useBump(count: number) {
  const prev = useRef(count);
  const [bump, setBump] = useState(false);
  useEffect(() => {
    if (count > prev.current) {
      setBump(true);
      const t = setTimeout(() => setBump(false), 300);
      prev.current = count;
      return () => clearTimeout(t);
    }
    prev.current = count;
  }, [count]);
  return bump;
}

function WidgetButton({
  label,
  count,
  onClick,
  children,
}: {
  label: string;
  count: number;
  onClick: () => void;
  children: React.ReactNode;
}) {
  const bump = useBump(count);
  return (
    <button
      type="button"
      aria-label={`${label}: ${count}`}
      onClick={onClick}
      className={`relative flex cursor-pointer items-center gap-[0.5em] px-[1em] py-[0.75em] text-ink transition-[color,scale] duration-300 ease-out hover:text-red focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-blue motion-reduce:transition-none ${
        bump ? "scale-110" : "scale-100"
      }`}
    >
      {children}
      <span className={`text-trim ${MOB_SB} tabular-nums`}>{count}</span>
    </button>
  );
}

function Row({
  item,
  list,
  inCart,
  onNavigate,
}: {
  item: SavedItem;
  list: SavedList;
  inCart: boolean;
  onNavigate: () => void;
}) {
  return (
    <li className="flex items-center gap-[16px] py-[12px]">
      <a
        href={item.href}
        onClick={onNavigate}
        className="relative aspect-square w-[64px] shrink-0 overflow-hidden bg-light-gray"
      >
        {item.image && (
          <img
            {...imgSrc(item.image, 64, 64)}
            alt=""
            width={64}
            height={64}
            className="absolute inset-0 size-full object-cover"
          />
        )}
      </a>
      <div className="flex min-w-px flex-1 flex-col items-start gap-[8px]">
        <a
          href={item.href}
          onClick={onNavigate}
          className={`${MOB_SB} leading-[1.3] text-ink transition-colors ${HOVER_EASE} hover:text-red`}
        >
          {item.title}
        </a>
        {item.subtitle && (
          <span className={`text-trim ${MOB_L} text-[14px] text-card-gray`}>
            {item.subtitle}
          </span>
        )}
        {list === "liked" && (
          <button
            type="button"
            disabled={inCart}
            onClick={() => addSaved("cart", item)}
            className={`flex cursor-pointer items-center gap-[6px] ${MOB_L} text-[14px] text-blue transition-colors ${HOVER_EASE} hover:text-red disabled:cursor-default disabled:text-card-gray`}
          >
            <CartIcon className="size-[16px]" />
            <span className="text-trim">{inCart ? "У кошику" : "У кошик"}</span>
          </button>
        )}
      </div>
      <button
        type="button"
        aria-label={`Прибрати ${item.title}`}
        onClick={() => removeSaved(list, item.href)}
        className={`flex shrink-0 cursor-pointer p-[8px] text-card-gray transition-colors ${HOVER_EASE} hover:text-red`}
      >
        <CloseIcon />
      </button>
    </li>
  );
}

/** Текст заявки из кошика: товары и полные ссылки (уходят в Telegram и таблицу). */
function cartMessage(cart: SavedItem[]) {
  const lines = cart.map(
    (i, n) =>
      `${n + 1}. ${i.title}${i.subtitle ? ` (${i.subtitle})` : ""} — ${location.origin}${i.href}`,
  );
  return `Хочу купити:\n${lines.join("\n")}`;
}

/** Виджет справа внизу и панель «Обране / Кошик». Один на сайт (SiteShell). */
export default function SavedWidget() {
  const saved = useSaved();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [tab, setTab] = useState<SavedList>("cart");
  const [shown, setShown] = useState(false);
  const [sent, setSent] = useState(false);
  // Строки под шапкой (десктоп / мобилка), которые сейчас на экране.
  const [bars, setBars] = useState<ReadonlySet<string>>(() => new Set());
  useEffect(() => {
    const onBar = (e: Event) => {
      const { id, visible } = (e as CustomEvent<{ id: string; visible: boolean }>).detail;
      setBars((prev) => {
        if (prev.has(id) === visible) return prev;
        const next = new Set(prev);
        if (visible) next.add(id);
        else next.delete(id);
        return next;
      });
    };
    window.addEventListener(BAR_VISIBLE, onBar);
    return () => window.removeEventListener(BAR_VISIBLE, onBar);
  }, []);
  const liked = saved.liked.length;
  const cart = saved.cart.length;

  const open = useCallback((list: SavedList) => {
    const dialog = dialogRef.current;
    setTab(list);
    if (!dialog || dialog.open) return;
    dialog.showModal();
    requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    document.documentElement.style.overflow = "hidden";
  }, []);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) return;
    setShown(false);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(
      () => {
        dialog.close();
        document.documentElement.style.overflow = "";
        setSent(false);
      },
      reduce ? 0 : 250,
    );
  }, []);

  // Переход на другую страницу (ссылка из панели, «До каталогу») — панель закрываем.
  const path = usePathname();
  useEffect(() => close(), [path, close]);

  useEffect(() => {
    const onOpen = (e: Event) => open((e as CustomEvent<SavedList>).detail);
    window.addEventListener(OPEN_SAVED, onOpen);
    return () => window.removeEventListener(OPEN_SAVED, onOpen);
  }, [open]);

  const items = saved[tab];
  const visible = liked + cart > 0 && bars.size === 0;
  const tabBtn = (list: SavedList, label: string, count: number) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === list}
      onClick={() => setTab(list)}
      className={`flex cursor-pointer items-center gap-[8px] pb-[12px] ${MOB_SB} transition-colors ${HOVER_EASE} ${
        tab === list
          ? "text-ink shadow-[inset_0_-2px_0_var(--color-blue)]"
          : "text-card-gray hover:text-ink"
      }`}
    >
      <span className="text-trim">{label}</span>
      <span className="text-trim tabular-nums">{count}</span>
    </button>
  );

  return (
    <>
      {/* Появляется после первого сердечка или «Купити»: подъезжает снизу. */}
      <div
        className={`fixed right-[24px] bottom-[24px] z-40 flex items-center bg-white shadow-[0_12px_40px_rgb(0_0_0/0.12),0_2px_8px_rgb(0_0_0/0.06)] transition-[opacity,translate] duration-300 ease-out max-md:right-[16px] max-md:bottom-[16px] motion-reduce:transition-none ${
          visible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-[24px] opacity-0"
        }`}
        inert={!visible}
      >
        <WidgetButton
          label="Обране"
          count={liked}
          onClick={() => open("liked")}
        >
          <HeartIcon
            filled={liked > 0}
            className={`size-[20px] ${liked > 0 ? "text-red" : ""}`}
          />
        </WidgetButton>
        <span aria-hidden className="h-[1.5em] w-px bg-light-gray" />
        <WidgetButton label="Кошик" count={cart} onClick={() => open("cart")}>
          <CartIcon />
        </WidgetButton>
      </div>

      <dialog
        ref={dialogRef}
        aria-label="Обране та кошик"
        data-state={shown ? "open" : "closed"}
        onCancel={(e) => {
          e.preventDefault();
          close();
        }}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-0 ml-auto h-dvh max-h-none w-[min(440px,100%)] max-w-none translate-x-[24px] overflow-y-auto bg-white p-0 opacity-0 transition-[opacity,translate] duration-250 ease-out backdrop:bg-black/0 backdrop:transition-[background-color] backdrop:duration-250 data-[state=open]:translate-x-0 data-[state=open]:opacity-100 data-[state=open]:backdrop:bg-black/40 motion-reduce:translate-x-0"
      >
        <div className="flex min-h-full flex-col gap-[24px] p-[32px] max-md:p-[16px]">
          <div className="flex items-start justify-between gap-[16px]">
            <h2 className={`text-trim ${H2_SB} text-ink`}>
              {tab === "cart" ? "Кошик" : "Обране"}
            </h2>
            <button
              type="button"
              aria-label="Закрити"
              onClick={close}
              className={`-m-[8px] flex cursor-pointer p-[8px] text-ink transition-colors ${HOVER_EASE} hover:text-red`}
            >
              <CloseIcon />
            </button>
          </div>
          <div role="tablist" className="flex gap-[24px]">
            {tabBtn("cart", "Кошик", cart)}
            {tabBtn("liked", "Обране", liked)}
          </div>

          {items.length > 0 ? (
            <ul className="flex flex-col divide-y divide-light-gray">
              {items.map((item) => (
                <Row
                  key={item.href}
                  item={item}
                  list={tab}
                  inCart={hasSaved(saved, "cart", item.href)}
                  onNavigate={close}
                />
              ))}
            </ul>
          ) : tab === "cart" && sent ? (
            <div role="status" className="flex flex-col gap-[12px]">
              <p className={`text-trim ${H3_SB} text-ink`}>
                Дякуємо! Заявку отримано.
              </p>
              <p className={`${MOB_L} leading-[1.45] text-card-gray`}>
                Менеджер зв’яжеться з вами найближчим часом.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-[16px]">
              <p className={`${MOB_L} leading-[1.45] text-card-gray`}>
                {tab === "cart"
                  ? "Кошик порожній. Натисніть «Купити» на сторінці товару."
                  : "Тут з’являться товари, які ви відмітили сердечком."}
              </p>
              <PrimaryBtn href="/kataloh/">До каталогу</PrimaryBtn>
            </div>
          )}

          {tab === "cart" && cart > 0 && (
            <div className="mt-auto flex flex-col gap-[16px] bg-light-gray p-[24px] max-md:p-[16px]">
              <p className={`text-trim ${H3_SB} text-ink`}>Оформити заявку</p>
              <p className={`${H4_L} leading-[1.45] text-card-gray`}>
                Залиште ім’я й телефон — менеджер уточнить наявність, ціну й
                доставку.
              </p>
              <LeadFormFields
                key={saved.cart.map((i) => i.href).join("|")}
                compact
                preset={{
                  formType: "price_request",
                  materialId: cart === 1 ? saved.cart[0].materialId : null,
                  message: cartMessage(saved.cart),
                }}
                onSuccess={() => {
                  setSent(true);
                  clearSaved("cart");
                }}
              />
            </div>
          )}
        </div>
      </dialog>
    </>
  );
}
