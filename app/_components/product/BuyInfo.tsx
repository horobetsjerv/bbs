"use client";

import { useId, useState } from "react";

import { FALLBACK_SETTINGS } from "@/app/_lib/contacts";

import { HOVER_EASE, MOB_L } from "../bbs/ui";

const SHOWROOM = FALLBACK_SETTINGS.address.replace(/,\s*Україна$/, "");
const HOURS = FALLBACK_SETTINGS.workingHours.split("\n")[0];

/** Иконки — один комплект: контур 2px, сетка 24, скругления round. */
const ICONS = {
  store: "M4 10v10h16V10M3 10l2-6h14l2 6M3 10h18M9 20v-5h6v5",
  truck:
    "M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
  box: "M21 8l-9-5-9 5 9 5 9-5zM3 8v8l9 5 9-5V8M12 13v8",
  cash: "M3 6h18v12H3zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 9v.01M18 15v.01",
  shield:
    "M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6zM8.5 12l2.5 2.5 4.5-5",
  doc: "M7 3h7l5 5v13H7zM14 3v5h5M10 13h6M10 17h6",
  lock: "M6 11h12v10H6zM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  badge: "M12 15a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.5 13.9L7 21l5-3 5 3-1.5-7.1",
  undo: "M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11",
  chevron: "M6 9l6 6 6-6",
};

/**
 * Способы доставки (аудит, пп. 14–16; референс — карточка «Доставка» Viyar).
 * ЧЕРНОВИК: тексты общие, без цифр и обещаний — заменить текстами клиента.
 */
const DELIVERY = [
  {
    icon: ICONS.store,
    title: "Самовивіз зі шоуруму",
    lines: [SHOWROOM, HOURS],
  },
  {
    icon: ICONS.truck,
    title: "Доставка по Києву",
    lines: [
      "З вантажниками. Вартість залежить від розміру й кількості плит — менеджер розрахує під ваше замовлення.",
    ],
  },
  {
    icon: ICONS.box,
    title: "Доставка по Україні",
    lines: [
      "Транспортною компанією в захисній упаковці. Строки й вартість менеджер назве разом із рахунком.",
    ],
  },
];

const PAYMENT = [
  {
    icon: ICONS.doc,
    title: "За рахунком",
    lines: [
      "Після підтвердження замовлення менеджер надішле рахунок — оплата на розрахунковий рахунок компанії.",
    ],
  },
  {
    icon: ICONS.cash,
    title: "У шоурумі",
    lines: ["Під час самовивозу — уточніть доступні способи в менеджера."],
  },
  {
    icon: ICONS.lock,
    title: "Без передоплати на сайті",
    lines: [
      "На сайті ви не вводите дані картки: лише заявка, далі — дзвінок менеджера й офіційний рахунок.",
    ],
  },
];

const WARRANTY = [
  {
    icon: ICONS.shield,
    title: "Гарантія виробника",
    lines: [
      "Матеріали Laminam і Vicostone постачаються з гарантією виробника.",
    ],
  },
  {
    icon: ICONS.badge,
    title: "Сертифікати якості",
    lines: ["Надаємо на запит — разом із рахунком або до замовлення."],
  },
  {
    icon: ICONS.undo,
    title: "Повернення",
    lines: [
      "Відповідно до Закону України «Про захист прав споживачів». Умови для матеріалу, розкроєного під ваш проєкт, уточнюйте в менеджера.",
    ],
  },
];

type Row = { icon: string; title: string; lines: string[] };

function Ico({ d, className = "" }: { d: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={`shrink-0 ${className}`}>
      <path
        d={d}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const LINE = "var(--color-back-card-gray)";

/** Карточка: шапка сворачивает её, строки раскрывают подробности по одной. */
function InfoCard({
  title,
  rows,
  defaultOpen = false,
}: {
  title: string;
  rows: Row[];
  defaultOpen?: boolean;
}) {
  const [cardOpen, setCardOpen] = useState(defaultOpen);
  const [open, setOpen] = useState(0);
  const id = useId();
  return (
    <div
      className="flex w-full flex-col"
      style={{ boxShadow: `inset 0 0 0 1px ${LINE}` }}
    >
      <button
        type="button"
        aria-expanded={cardOpen}
        aria-controls={`${id}-list`}
        onClick={() => setCardOpen((v) => !v)}
        className="group flex w-full cursor-pointer items-center justify-between gap-[12px] px-[20px] py-[18px] text-left"
      >
        <span
          className={`text-[20px] leading-[1.1] font-semibold tracking-[-0.02em] text-ink transition-colors ${HOVER_EASE} group-hover:text-blue`}
        >
          {title}
        </span>
        <Ico
          d={ICONS.chevron}
          className={`size-[20px] text-card-gray transition-transform duration-200 ${cardOpen ? "rotate-180" : ""}`}
        />
      </button>
      {cardOpen && (
        <ul id={`${id}-list`} className="flex w-full flex-col">
          {rows.map((d, i) => {
            const expanded = open === i;
            return (
              <li key={d.title} style={{ boxShadow: `inset 0 1px 0 ${LINE}` }}>
                <button
                  type="button"
                  aria-expanded={expanded}
                  aria-controls={`${id}-${i}`}
                  onClick={() => setOpen(i)}
                  className="group flex w-full cursor-pointer items-center gap-[14px] px-[20px] py-[16px] text-left"
                >
                  <Ico d={d.icon} className="size-[22px] text-blue" />
                  <span
                    className={`text-[16px] leading-[1.3] tracking-[-0.02em] text-ink transition-colors ${HOVER_EASE} group-hover:text-blue`}
                  >
                    {d.title}
                  </span>
                </button>
                {expanded && (
                  <div
                    id={`${id}-${i}`}
                    className="flex flex-col gap-[6px] px-[20px] pb-[18px]"
                  >
                    {d.lines.map((l) => (
                      <p
                        key={l}
                        className={`${MOB_L} leading-[1.45] text-card-gray`}
                      >
                        {l}
                      </p>
                    ))}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

/** «Доставка» открыта сразу; «Оплата» и «Гарантія» — по клику, чтобы колонка не вытягивалась. */
export default function BuyInfo({ className = "" }: { className?: string }) {
  return (
    <section
      aria-label="Доставка, оплата й гарантія"
      className={`flex w-full flex-col gap-[12px] ${className}`}
    >
      <InfoCard title="Доставка" rows={DELIVERY} defaultOpen />
      <InfoCard title="Оплата" rows={PAYMENT} />
      <InfoCard title="Гарантія" rows={WARRANTY} />
    </section>
  );
}
