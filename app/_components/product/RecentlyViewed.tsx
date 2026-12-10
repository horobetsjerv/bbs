"use client";

import { useEffect } from "react";

import type { ProductCardData } from "@/app/_lib/catalog";
import { rememberViewed, useViewed } from "@/app/_lib/viewed";

import { CatalogCard } from "../bbs/cards";
import { H2_SB, Heading } from "../bbs/ui";
import { MCarousel, MDecorCard, MSection, MTitle } from "../mobile/ui";

/** Сколько карточек в ряду на десктопе (1120 = 4 × 262 + 3 × 24). */
const DESKTOP = 4;
/** В мобильной ленте — больше, она листается. */
const MOBILE = 8;

/**
 * «Переглянуті товари» (аудит; с созвона — ниже отзывов, только если есть).
 * Запоминает текущий товар и показывает остальные открытые раньше.
 * Данные в браузере, поэтому блок появляется после загрузки страницы.
 */
export default function RecentlyViewed({
  current,
  mobile = false,
}: {
  current: ProductCardData;
  mobile?: boolean;
}) {
  const viewed = useViewed();
  useEffect(() => rememberViewed(current), [current]);

  const others = viewed.filter((c) => c.href !== current.href);
  if (!others.length) return null;

  if (mobile)
    return (
      <MSection gap={20}>
        <MTitle>Переглянуті товари</MTitle>
        <MCarousel>
          {others.slice(0, MOBILE).map((c) => (
            <MDecorCard
              key={c.href}
              name={c.name.toUpperCase()}
              brand={c.brand}
              image={c.image}
              href={c.href}
              alt={c.alt}
            />
          ))}
        </MCarousel>
      </MSection>
    );

  return (
    <section
      className="flex w-full flex-col items-start gap-[24px] pt-[40px]"
      style={{ boxShadow: "inset 0 1px 0 var(--color-light-gray)" }}
    >
      <Heading
        level={2}
        className={`text-trim whitespace-nowrap ${H2_SB} text-black`}
      >
        Переглянуті товари
      </Heading>
      <div className="flex w-full items-stretch gap-[24px]">
        {others.slice(0, DESKTOP).map((c) => (
          <CatalogCard
            key={c.href}
            name={c.name}
            collection={c.subtitle}
            texture={c.detail}
            image={c.image}
            href={c.href}
            alt={c.alt}
          />
        ))}
      </div>
    </section>
  );
}
