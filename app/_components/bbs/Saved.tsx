"use client";

/* eslint-disable @next/next/no-img-element */
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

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

const noop = () => () => {};

/**
 * Логотипы «Поділитися» — официальные глифы Simple Icons (CC0), сетка 24.
 * Все четыре — круги одного диаметра, акцент только заливкой.
 * Hex — фирменные цвета брендов (токенов сайта для них нет и быть не должно).
 */
const SHARE_BRANDS = {
  // Глиф Facebook и Telegram — сам круг с вырезом: заливка = фирменный цвет.
  facebook: {
    color: "#0866FF",
    d: "M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z",
  },
  telegram: {
    color: "#26A5E4",
    d: "M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z",
  },
  // Глиф Viber — белый «пузырь» на фирменном круге, как в иконке приложения.
  viber: {
    color: "#7360F2",
    d: "M11.4 0C9.473.028 5.333.344 3.02 2.467 1.302 4.187.696 6.7.633 9.817.57 12.933.488 18.776 6.12 20.36h.003l-.004 2.416s-.037.977.61 1.177c.777.242 1.234-.5 1.98-1.302.407-.44.972-1.084 1.397-1.58 3.85.326 6.812-.416 7.15-.525.776-.252 5.176-.816 5.892-6.657.74-6.02-.36-9.83-2.34-11.546-.596-.55-3.006-2.3-8.375-2.323 0 0-.395-.025-1.037-.017zm.058 1.693c.545-.004.88.017.88.017 4.542.02 6.717 1.388 7.222 1.846 1.675 1.435 2.53 4.868 1.906 9.897v.002c-.604 4.878-4.174 5.184-4.832 5.395-.28.09-2.882.737-6.153.524 0 0-2.436 2.94-3.197 3.704-.12.12-.26.167-.352.144-.13-.033-.166-.188-.165-.414l.02-4.018c-4.762-1.32-4.485-6.292-4.43-8.895.054-2.604.543-4.738 1.996-6.173 1.96-1.773 5.474-2.018 7.11-2.03zm.38 2.602c-.167 0-.303.135-.304.302 0 .167.133.303.3.305 1.624.01 2.946.537 4.028 1.592 1.073 1.046 1.62 2.468 1.633 4.334.002.167.14.3.307.3.166-.002.3-.138.3-.304-.014-1.984-.618-3.596-1.816-4.764-1.19-1.16-2.692-1.753-4.447-1.765zm-3.96.695c-.19-.032-.4.005-.616.117l-.01.002c-.43.247-.816.562-1.146.932-.002.004-.006.004-.008.008-.267.323-.42.638-.46.948-.008.046-.01.093-.007.14 0 .136.022.27.065.4l.013.01c.135.48.473 1.276 1.205 2.604.42.768.903 1.5 1.446 2.186.27.344.56.673.87.984l.132.132c.31.308.64.6.984.87.686.543 1.418 1.027 2.186 1.447 1.328.733 2.126 1.07 2.604 1.206l.01.014c.13.042.265.064.402.063.046.002.092 0 .138-.008.31-.036.627-.19.948-.46.004 0 .003-.002.008-.005.37-.33.683-.72.93-1.148l.003-.01c.225-.432.15-.842-.18-1.12-.004 0-.698-.58-1.037-.83-.36-.255-.73-.492-1.113-.71-.51-.285-1.032-.106-1.248.174l-.447.564c-.23.283-.657.246-.657.246-3.12-.796-3.955-3.955-3.955-3.955s-.037-.426.248-.656l.563-.448c.277-.215.456-.737.17-1.248-.217-.383-.454-.756-.71-1.115-.25-.34-.826-1.033-.83-1.035-.137-.165-.31-.265-.502-.297zm4.49.88c-.158.002-.29.124-.3.282-.01.167.115.312.282.324 1.16.085 2.017.466 2.645 1.15.63.688.93 1.524.906 2.57-.002.168.13.306.3.31.166.003.305-.13.31-.297.025-1.175-.334-2.193-1.067-2.994-.74-.81-1.777-1.253-3.05-1.346h-.024zm.463 1.63c-.16.002-.29.127-.3.287-.008.167.12.31.288.32.523.028.875.175 1.113.422.24.245.388.62.416 1.164.01.167.15.295.318.287.167-.008.295-.15.287-.317-.03-.644-.215-1.178-.58-1.557-.367-.378-.893-.574-1.52-.607h-.018z",
    badge: true,
  },
} as const;

/**
 * Нейтральные «скопировать ссылку» и «скопировано» — заливкой, как и логотипы
 * (глифы Material Icons, Apache 2.0), на сером круге.
 */
const SHARE_UTIL = {
  link: "M3.9 12c0-1.71 1.39-3.1 3.1-3.1h4V7H7c-2.76 0-5 2.24-5 5s2.24 5 5 5h4v-1.9H7c-1.71 0-3.1-1.39-3.1-3.1zM8 13h8v-2H8v2zm9-6h-4v1.9h4c1.71 0 3.1 1.39 3.1 3.1s-1.39 3.1-3.1 3.1h-4V17h4c2.76 0 5-2.24 5-5s-2.24-5-5-5z",
  check: "M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z",
};

/** Глиф внутри круга: 24 → ~13 единиц, по центру. */
const INNER = "translate(12 12) scale(0.54) translate(-12 -12)";

function ShareIcon({
  name,
}: {
  name: keyof typeof SHARE_BRANDS | keyof typeof SHARE_UTIL;
}) {
  let body;
  if (name === "link" || name === "check") {
    body = (
      <>
        <circle cx="12" cy="12" r="12" fill="var(--color-back-card-gray)" />
        <path d={SHARE_UTIL[name]} fill="var(--color-ink)" transform={INNER} />
      </>
    );
  } else {
    const b = SHARE_BRANDS[name];
    body =
      "badge" in b ? (
        <>
          <circle cx="12" cy="12" r="12" fill={b.color} />
          <path d={b.d} fill="white" transform={INNER} />
        </>
      ) : (
        <path d={b.d} fill={b.color} />
      );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden className="block size-8">
      {body}
    </svg>
  );
}

/** «Поділитися:» — подпись и круглые логотипы (референс клиента). */
export function ShareLinks({
  title,
  className = "",
}: {
  title: string;
  className?: string;
}) {
  // Адрес страницы — только в браузере (на сервере пусто, ссылки без href).
  const url = useSyncExternalStore(
    noop,
    () => location.origin + location.pathname,
    () => "",
  );
  const [copied, setCopied] = useState(false);
  // «Скопійовано» гаснет через 2 с; таймер снимается при размонтировании.
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(t);
  }, [copied]);
  // Без Clipboard API (не https) — запасной путь через скрытое поле.
  const copy = () => {
    const fallback = () => {
      const f = document.createElement("textarea");
      f.value = url;
      f.setAttribute("readonly", "");
      f.style.position = "fixed";
      f.style.opacity = "0";
      document.body.append(f);
      f.select();
      const ok = document.execCommand("copy");
      f.remove();
      if (ok) setCopied(true);
    };
    if (!url) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).then(() => setCopied(true), fallback);
    } else {
      fallback();
    }
  };
  const u = encodeURIComponent(url);
  const links = [
    {
      name: "facebook",
      label: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    },
    {
      name: "telegram",
      label: "Telegram",
      href: `https://t.me/share/url?url=${u}&text=${encodeURIComponent(title)}`,
    },
    {
      name: "viber",
      label: "Viber",
      href: `viber://forward?text=${encodeURIComponent(`${title} ${url}`)}`,
    },
  ] as const;
  // Круг 32px, зона касания 44px: padding 6px съедается отрицательным margin,
  // поэтому строка не растёт; gap 12px = 2 × 6px — зоны не перекрываются.
  const disc = `-m-[6px] cursor-pointer rounded-full p-[6px] transition-opacity ${HOVER_EASE} hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-blue`;
  return (
    // Тонкая линия сверху отделяет строку от блока над ней (референс клиента).
    <div
      className={`flex w-full flex-wrap items-center gap-x-[16px] gap-y-[8px] pt-[12px] shadow-[inset_0_1px_0_var(--color-back-card-gray)] ${className}`}
    >
      <p className={`text-trim whitespace-nowrap ${MOB_L} text-ink`}>
        Поділитися:
      </p>
      <div className="flex gap-[12px]">
        {links.map((l) => (
          <a
            key={l.name}
            href={url ? l.href : undefined}
            // viber:// открывает приложение: новая вкладка осталась бы пустой.
            target={l.name === "viber" ? undefined : "_blank"}
            rel="noopener noreferrer"
            aria-label={`Поділитися в ${l.label}`}
            title={l.label}
            className={disc}
          >
            <ShareIcon name={l.name} />
          </a>
        ))}
        <button
          type="button"
          aria-label={copied ? "Посилання скопійовано" : "Копіювати посилання"}
          title={copied ? "Посилання скопійовано" : "Копіювати посилання"}
          onClick={copy}
          className={disc}
        >
          <ShareIcon name={copied ? "check" : "link"} />
        </button>
        <span className="sr-only" aria-live="polite">
          {copied ? "Посилання скопійовано" : ""}
        </span>
      </div>
    </div>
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

/** Плавная смена иконки и подписи «Додати / Додано в кошик». */
const SWAP =
  "transition-[opacity,translate,scale] duration-300 ease-out motion-reduce:transition-none";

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
            {/* Смена состояния: корзина → галочка, подпись уезжает вверх,
                новая выезжает снизу — заметно, а не одна буква. */}
            <span className="relative size-[16px] shrink-0">
              <CartIcon
                className={`${SWAP} absolute inset-0 size-full ${inCart ? "scale-50 opacity-0" : ""}`}
              />
              <svg
                viewBox="0 0 24 24"
                aria-hidden
                className={`${SWAP} absolute inset-0 size-full ${inCart ? "" : "scale-50 opacity-0"}`}
              >
                <path
                  d="M5 12.5l4.5 4.5L19 7.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className="grid">
              <span
                aria-hidden={inCart}
                className={`${SWAP} text-trim col-start-1 row-start-1 ${inCart ? "-translate-y-[0.6em] opacity-0" : ""}`}
              >
                Додати в кошик
              </span>
              <span
                aria-hidden={!inCart}
                className={`${SWAP} text-trim col-start-1 row-start-1 ${inCart ? "" : "translate-y-[0.6em] opacity-0"}`}
              >
                Додано в кошик
              </span>
            </span>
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
  return `Товари з кошика (${cart.length}):\n${lines.join("\n")}`;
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
      const { id, visible } = (
        e as CustomEvent<{ id: string; visible: boolean }>
      ).detail;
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
        className="m-0 ml-auto h-dvh max-h-none w-[min(440px,100%)] max-w-none translate-x-[24px] overflow-hidden bg-white p-0 opacity-0 transition-[opacity,translate] duration-250 ease-out backdrop:bg-black/0 backdrop:transition-[background-color] backdrop:duration-250 data-[state=open]:translate-x-0 data-[state=open]:opacity-100 data-[state=open]:backdrop:bg-black/40 motion-reduce:translate-x-0"
      >
        {/* Шапка и заявка на месте, прокручивается только список товаров. */}
        <div className="flex h-full flex-col gap-[24px] p-[32px] max-md:gap-[16px] max-md:p-[16px]">
          <div className="flex shrink-0 items-start justify-between gap-[16px]">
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
          <div role="tablist" className="flex shrink-0 gap-[24px]">
            {tabBtn("cart", "Кошик", cart)}
            {tabBtn("liked", "Обране", liked)}
          </div>

          <div className="min-h-[96px] flex-1 overflow-y-auto overscroll-contain">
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
          </div>

          {tab === "cart" && cart > 0 && (
            <div className="flex max-h-[65dvh] shrink-0 flex-col gap-[16px] overflow-y-auto overscroll-contain bg-light-gray p-[16px]">
              <p className={`text-trim ${H3_SB} text-ink`}>Оформити заявку</p>
              <LeadFormFields
                key={saved.cart.map((i) => i.href).join("|")}
                compact
                dense
                preset={{
                  formType: "price_request",
                  materialId: cart === 1 ? saved.cart[0].materialId : null,
                  attach: cartMessage(saved.cart),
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
