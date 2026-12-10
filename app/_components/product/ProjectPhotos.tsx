"use client";

/* eslint-disable @next/next/no-img-element */
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

import { H2_SB, Heading } from "../bbs/ui";
import { imgSrc } from "@/app/_lib/img";
import type { SavedItem } from "@/app/_lib/saved";

import { LikeButton } from "../bbs/Saved";

import type { GalleryImage } from "./ProductGallery";

// Фото изделия (/proekty/…): сверху — главное фото целиком, со стрелками и
// счётчиком; ниже блоков заявки — сетка всех фото; клик открывает фото
// крупно (lightbox). Фото из админки лежат в public/uploads — их отдаёт
// next/image: webp/avif нужного размера, ниже первого экрана — лениво.

/**
 * Локальное фото — через next/image (сжатие и размер), внешнее — как есть.
 * `box` — рамка на странице (CSS px): фото под неё в 1x/2x (imgSrc), чтобы
 * основной src был по размеру рамки, а не самой большой версией.
 */
function Photo({
  img,
  sizes,
  fit,
  box,
  priority = false,
  className = "",
  onLoad,
}: {
  img: GalleryImage;
  sizes: string;
  fit: "contain" | "cover";
  box?: [number, number];
  priority?: boolean;
  className?: string;
  onLoad?: () => void;
}) {
  const cls = `${fit === "contain" ? "object-contain" : "object-cover"} ${className}`;
  if (!img.full.startsWith("/") || box)
    return (
      <img
        {...imgSrc(img.full, box?.[0] ?? 1120, box?.[1])}
        alt={img.alt}
        loading={priority ? "eager" : "lazy"}
        onLoad={onLoad}
        // Уже из кэша — load мог пройти до того, как React повесил обработчик.
        ref={(el) => {
          if (el?.complete && el.naturalWidth) onLoad?.();
        }}
        width={1120}
        height={640}
        className={`absolute inset-0 size-full ${cls}`}
      />
    );
  return <Image src={img.full} alt={img.alt} fill sizes={sizes} priority={priority} onLoad={onLoad} className={cls} />;
}

/**
 * Фото с плавной сменой без пустого фона: текущее фото остаётся, пока новое
 * не загрузится, затем новое проявляется поверх и становится подложкой.
 * Соседние фото (±1) смонтированы заранее — грузятся в фоне, листание
 * мгновенное.
 */
function PhotoStack({
  images,
  active,
  sizes,
  fit,
  box,
  priority = false,
}: {
  images: GalleryImage[];
  active: number;
  sizes: string;
  fit: "contain" | "cover";
  box?: [number, number];
  priority?: boolean;
}) {
  const n = images.length;
  // Полностью видимое фото (подложка) — с самого начала, ещё до загрузки.
  const [shown, setShown] = useState(active);
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(() => new Set());
  const markLoaded = useCallback(
    (i: number) => setLoaded((prev) => (prev.has(i) ? prev : new Set(prev).add(i))),
    [],
  );
  useEffect(() => {
    if (active === shown || !loaded.has(active)) return;
    // Новое проявилось поверх (300 мс) — теперь оно подложка.
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(() => setShown(active), reduce ? 0 : 300);
    return () => clearTimeout(timer);
  }, [active, shown, loaded]);

  const mounted = [...new Set([shown, active, (active + 1) % n, (active - 1 + n) % n])];
  return mounted.map((i) => {
    const state =
      i === shown
        ? "z-[1] opacity-100"
        : i === active
          ? `z-[2] ${loaded.has(i) ? "opacity-100" : "opacity-0"}`
          : "opacity-0";
    return (
      <span
        key={i}
        aria-hidden={i !== active || undefined}
        className={`absolute inset-0 transition-opacity duration-300 ease-out motion-reduce:transition-none ${state}`}
      >
        <Photo
          img={images[i]}
          sizes={sizes}
          fit={fit}
          box={box}
          priority={priority && i === active}
          onLoad={() => markLoaded(i)}
        />
      </span>
    );
  });
}

/** Круглая кнопка-стрелка поверх фото: белая, с тенью — видна на любом снимке. */
function NavButton({ dir, onClick, big = false }: { dir: -1 | 1; onClick: () => void; big?: boolean }) {
  return (
    <button
      type="button"
      aria-label={dir < 0 ? "Попереднє фото" : "Наступне фото"}
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className={`absolute top-1/2 z-[1] flex -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 text-ink shadow-[0_2px_10px_rgb(0_0_0/0.18)] transition-colors duration-250 ease-out hover:bg-white hover:text-red focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue ${
        big ? "size-[56px]" : "size-[48px]"
      } ${dir < 0 ? (big ? "left-[24px]" : "left-[16px]") : big ? "right-[24px]" : "right-[16px]"}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden className={`size-[24px] ${dir < 0 ? "-scale-x-100" : ""}`}>
        <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

/** Счётчик «2 / 9» в углу фото. */
function Counter({ index, total }: { index: number; total: number }) {
  return (
    <span
      aria-live="polite"
      className="absolute right-[16px] bottom-[16px] z-[1] rounded-full bg-black/60 px-[12px] py-[6px] text-[14px] leading-[16px] font-semibold text-white tabular-nums"
    >
      {index + 1} / {total}
    </span>
  );
}

/**
 * Фото крупно: <dialog> на весь экран, стрелки и ←/→, Escape и клик по фону
 * закрывают. Открытие и закрытие — плавное проявление (как у формы заявки).
 */
/**
 * Попал ли клик в видимую часть фото: <img> растянут на весь контейнер
 * (object-contain), поэтому считаем прямоугольник картинки по её пропорциям.
 * Берём верхнее видимое фото стопки (соседние смонтированы прозрачными).
 */
function hitsPhoto(box: HTMLElement, x: number, y: number) {
  // Прозрачность — на обёртке фото (PhotoStack), проверяем всю цепочку до контейнера.
  const visible = (el: Element | null): boolean =>
    !el || el === box || (getComputedStyle(el).opacity !== "0" && visible(el.parentElement));
  const img = [...box.querySelectorAll("img")].filter((i) => i.naturalWidth > 0 && visible(i)).at(-1);
  if (!img) return false;
  const r = img.getBoundingClientRect();
  const scale = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight);
  const w = img.naturalWidth * scale;
  const h = img.naturalHeight * scale;
  const left = r.left + (r.width - w) / 2;
  const top = r.top + (r.height - h) / 2;
  return x >= left && x <= left + w && y >= top && y <= top + h;
}

function Lightbox({
  images,
  index,
  onIndex,
  onClose,
}: {
  images: GalleryImage[];
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  const open = index !== null;

  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog || dialog.open) return;
    dialog.showModal();
    const frame = requestAnimationFrame(() => requestAnimationFrame(() => setShown(true)));
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    const onCloseEvent = () => {
      cancelAnimationFrame(frame);
      root.style.overflow = prev;
      setShown(false);
      onClose();
    };
    dialog.addEventListener("close", onCloseEvent, { once: true });
  }, [open, onClose]);

  /** Закрыть с анимацией: сначала гасим, по окончании — dialog.close(). */
  const close = useCallback(() => {
    const dialog = ref.current;
    if (!dialog?.open) return;
    setShown(false);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    setTimeout(() => dialog.close(), reduce ? 0 : 200);
  }, []);

  const n = images.length;
  const go = (d: number) => index !== null && onIndex((index + d + n) % n);

  return (
    <dialog
      ref={ref}
      aria-label="Фото виробу"
      data-state={shown ? "open" : "closed"}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onKeyDown={(e) => {
        // Не всплывать в галерею под окном — она бы тоже листала.
        e.stopPropagation();
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
      onClick={close}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-transparent p-0 opacity-0 transition-opacity duration-200 ease-out backdrop:bg-black/75 data-[state=open]:opacity-100 motion-reduce:transition-none"
    >
      {index !== null && (
        <div className="relative size-full">
          {/* Клик по самому фото окно не закрывает, по чёрным полям вокруг — закрывает
              (фото вписано в контейнер на весь экран, поля — часть контейнера). */}
          <div
            className="absolute inset-[56px_96px] max-md:inset-[56px_8px]"
            onClick={(e) => {
              if (hitsPhoto(e.currentTarget, e.clientX, e.clientY)) e.stopPropagation();
            }}
          >
            <PhotoStack images={images} active={index} sizes="100vw" fit="contain" priority />
          </div>
          {n > 1 && (
            <>
              <NavButton dir={-1} onClick={() => go(-1)} big />
              <NavButton dir={1} onClick={() => go(1)} big />
              <span className="absolute top-[18px] left-1/2 -translate-x-1/2 text-[16px] leading-[20px] font-semibold text-white tabular-nums">
                {index + 1} / {n}
              </span>
            </>
          )}
          <button
            type="button"
            aria-label="Закрити"
            autoFocus
            onClick={(e) => {
              e.stopPropagation();
              close();
            }}
            className="absolute top-[8px] right-[8px] flex size-[40px] cursor-pointer items-center justify-center text-white transition-colors duration-250 ease-out hover:text-back-card-gray focus-visible:outline-2 focus-visible:outline-white"
          >
            <svg viewBox="0 0 24 24" aria-hidden className="size-[24px]">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      )}
    </dialog>
  );
}

/**
 * Главное фото изделия: заполняет кадр (cover) — без пустых полос по бокам;
 * края, особенно у вертикальных снимков, обрезаются, а целиком фото видно в
 * сетке ниже и крупно по клику. Стрелки по бокам, счётчик в углу, листание
 * по кругу.
 */
export function ProjectSlider({ images, compact = false }: { images: GalleryImage[]; compact?: boolean }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const closeZoom = useCallback(() => setZoom(null), []);
  const n = images.length;
  if (!n) return null;
  const go = (d: number) => setActive((i) => (i + d + n) % n);
  return (
    <div
      className={`relative w-full shrink-0 overflow-hidden bg-light-gray ${compact ? "h-[360px]" : "h-[640px]"}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") go(-1);
        if (e.key === "ArrowRight") go(1);
      }}
    >
      <button
        type="button"
        aria-label={`Відкрити фото ${active + 1} з ${n} крупно`}
        onClick={() => setZoom(active)}
        className="absolute inset-0 cursor-zoom-in"
      >
        <PhotoStack
          images={images}
          active={active}
          sizes={compact ? "100vw" : "1120px"}
          fit="cover"
          box={compact ? [390, 360] : [1120, 640]}
          priority
        />
      </button>
      {n > 1 && (
        <>
          <NavButton dir={-1} onClick={() => go(-1)} />
          <NavButton dir={1} onClick={() => go(1)} />
          <Counter index={active} total={n} />
        </>
      )}
      <Lightbox images={images} index={zoom} onIndex={setZoom} onClose={closeZoom} />
    </div>
  );
}

const COVER_THUMBS = 5;

/**
 * Фото товара: заставка + до пяти превью под ней. Превью меняет заставку,
 * клик по заставке — фото крупно (lightbox, листаются все фото).
 * compact — мобильная: фото на всю ширину 336px, превью с полями 16px.
 */
export function ProductCover({
  images,
  title,
  compact = false,
  like,
}: {
  images: GalleryImage[];
  title: string;
  compact?: boolean;
  /** Сердечко «в обране» в углу фото. */
  like?: Omit<SavedItem, "href" | "image">;
}) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<number | null>(null);
  const closeZoom = useCallback(() => setZoom(null), []);
  const n = images.length;
  if (!n) return <div className={`shrink-0 bg-[#d9d9d9] ${compact ? "h-[336px] w-full" : "h-[398px] w-[548px]"}`} />;
  const withAlt = images.map((img) => ({ ...img, alt: img.alt || title }));
  return (
    <div className={`flex shrink-0 flex-col ${compact ? "w-full gap-[8px]" : "w-[548px] gap-[12px]"}`}>
      <div className="relative">
        <button
          type="button"
          aria-label={`Відкрити фото ${active + 1} з ${n} крупно`}
          onClick={() => setZoom(active)}
          className={`relative block w-full cursor-zoom-in overflow-hidden bg-[#d9d9d9] ${compact ? "h-[336px]" : "h-[398px]"}`}
        >
          <PhotoStack
            images={withAlt}
            active={active}
            sizes={compact ? "100vw" : "548px"}
            fit="cover"
            box={compact ? [375, 336] : [548, 398]}
            priority
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 z-[3]"
            style={{ boxShadow: "inset 0 0 0 1px var(--color-light-gray)" }}
          />
        </button>
        {like && (
          <LikeButton
            item={{ ...like, image: images[0].thumb }}
            className={`absolute ${compact ? "top-[12px] right-[12px]" : "top-[16px] right-[16px]"}`}
          />
        )}
      </div>
      {n > 1 && (
        <ul className={`grid grid-cols-5 ${compact ? "gap-[8px] px-[16px]" : "gap-[12px]"}`}>
          {withAlt.slice(0, COVER_THUMBS).map((img, i) => (
            <li key={img.full + i}>
              <button
                type="button"
                aria-label={`Фото ${i + 1}`}
                aria-current={i === active}
                onClick={() => setActive(i)}
                className={`relative block aspect-square w-full cursor-pointer overflow-hidden bg-light-gray ${
                  i === active ? "outline-2 -outline-offset-2 outline-blue" : ""
                }`}
              >
                <Photo img={img} sizes="100px" fit="cover" box={[100, 100]} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <Lightbox images={withAlt} index={zoom} onIndex={setZoom} onClose={closeZoom} />
    </div>
  );
}

/** «Палітра»: сетка всех фото изделия (и товара); клик — фото крупно. */
export function ProjectPhotoGrid({
  images,
  compact = false,
  title = "Фото виробу",
}: {
  images: GalleryImage[];
  compact?: boolean;
  title?: string;
}) {
  const [zoom, setZoom] = useState<number | null>(null);
  const closeZoom = useCallback(() => setZoom(null), []);
  if (images.length < 2) return null;
  return (
    <section className="flex w-full flex-col items-start gap-[24px]">
      {/* compact — мобильная копия: настоящий h2 только там (см. Heading). */}
      {compact ? (
        <h2 className="text-trim text-[24px] leading-[24px] font-semibold tracking-[-1.2px] text-ink">{title}</h2>
      ) : (
        <Heading level={2} className={`text-trim ${H2_SB} text-ink`}>
          {title}
        </Heading>
      )}
      <ul className={`grid w-full ${compact ? "grid-cols-2 gap-[8px]" : "grid-cols-4 gap-[16px]"}`}>
        {images.map((img, i) => (
          <li key={img.full + i}>
            <button
              type="button"
              aria-label={`Відкрити фото ${i + 1} з ${images.length}`}
              onClick={() => setZoom(i)}
              className="group relative block aspect-[4/3] w-full cursor-zoom-in overflow-hidden bg-light-gray focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue"
            >
              <Photo
                img={img}
                sizes={compact ? "50vw" : "270px"}
                fit="cover"
                box={compact ? [190, 143] : [270, 203]}
                className="transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]"
              />
            </button>
          </li>
        ))}
      </ul>
      <Lightbox images={images} index={zoom} onIndex={setZoom} onClose={closeZoom} />
    </section>
  );
}
