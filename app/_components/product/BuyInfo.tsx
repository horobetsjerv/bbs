import { FALLBACK_SETTINGS } from "@/app/_lib/contacts";

import { MOB_L } from "../bbs/ui";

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

/** Колонка: заголовок и строки «иконка — название — пояснение», всё раскрыто. */
function InfoColumn({ title, rows, mobile }: { title: string; rows: Row[]; mobile: boolean }) {
  return (
    <div className={`flex flex-col gap-[20px] bg-white ${mobile ? "flex-[1_1_100%] py-[24px] first:pt-0 last:pb-0" : "flex-[1_1_16rem] px-[24px] py-[4px]"}`}>
      <h3 className="text-[20px] leading-[0.9] font-semibold tracking-[-0.02em] text-ink">{title}</h3>
      <ul className="flex flex-col gap-[16px]">
        {rows.map((d) => (
          <li key={d.title} className="grid grid-cols-[22px_1fr] gap-x-[12px] gap-y-[6px]">
            <Ico d={d.icon} className="size-[22px] text-blue" />
            <p className="self-center text-[16px] leading-[1.3] font-medium tracking-[-0.02em] text-ink">
              {d.title}
            </p>
            <div className="col-start-2 flex flex-col">
              {d.lines.map((l) => (
                <p key={l} className={`${MOB_L} leading-[1.45] text-card-gray`}>
                  {l}
                </p>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Три колонки в ряд под описанием товара. Разделители рисует фон контейнера
 * через gap 1px: при переносе в столбец (мобила) линии перестраиваются сами.
 * Десктоп: блок шире на поля колонок (-mx), чтобы текст стоял по краю описания.
 * Мобильная вёрстка (и планшет): колонки всегда одна под другой.
 */
export default function BuyInfo({ mobile = false }: { mobile?: boolean }) {
  return (
    <section
      aria-label="Доставка, оплата й гарантія"
      className={`flex flex-wrap gap-px bg-back-card-gray ${mobile ? "" : "-mx-[24px]"}`}
    >
      <InfoColumn title="Доставка" rows={DELIVERY} mobile={mobile} />
      <InfoColumn title="Оплата" rows={PAYMENT} mobile={mobile} />
      <InfoColumn title="Гарантія" rows={WARRANTY} mobile={mobile} />
    </section>
  );
}
