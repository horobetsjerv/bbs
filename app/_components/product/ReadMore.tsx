"use client";

import { useLayoutEffect, useRef, useState } from "react";

import { HOVER_EASE, MOB_SB } from "../bbs/ui";

/**
 * Свёрнутый текст с «Читати далі» (правка клиента, задача 4). Текст целиком
 * в разметке — для поиска; короткий, который и так помещается, без кнопки.
 */
export default function ReadMore({
  children,
  limit = 240,
  buttonClassName = "",
}: {
  children: React.ReactNode;
  /** Высота свёрнутого блока, px. */
  limit?: number;
  /** Отступ кнопки — у мобильной секции текст с px 16. */
  buttonClassName?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [full, setFull] = useState<number | null>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setFull(el.scrollHeight);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el.firstElementChild ?? el);
    return () => ro.disconnect();
  }, []);

  const fits = full !== null && full <= limit + 24;
  const collapsed = !open && !fits;

  return (
    <div className="flex w-full flex-col items-start gap-[16px]">
      <div
        ref={ref}
        className="w-full overflow-hidden transition-[max-height] duration-400 ease-out motion-reduce:transition-none"
        style={{
          maxHeight: collapsed ? limit : (full ?? undefined),
          maskImage: collapsed ? "linear-gradient(to bottom, #000 60%, transparent)" : undefined,
        }}
      >
        <div>{children}</div>
      </div>
      {!fits && (
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
          className={`flex cursor-pointer items-center gap-[8px] ${buttonClassName} text-ink transition-colors ${HOVER_EASE} hover:text-red`}
        >
          <span className={`text-trim ${MOB_SB}`}>{open ? "Згорнути" : "Читати далі"}</span>
          <svg
            viewBox="0 0 24 24"
            aria-hidden
            className={`size-[20px] transition-transform duration-300 ${open ? "rotate-180" : ""}`}
          >
            <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      )}
    </div>
  );
}
