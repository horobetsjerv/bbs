"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";

import { addSaved, hasSaved, openSaved, removeSaved, useSaved } from "@/app/_lib/saved";
import { CartIcon } from "../bbs/Saved";
import { H4_BTN, MOB_L, MOB_SB, PrimaryBtn, inset } from "../bbs/ui";

/**
 * Карточка товара, правка клиента (задачи 2 и 3): колекція / країна и
 * параметры (розмір, товщина, фактура) в одной рамке — подпись над кнопками,
 * значение выбирается кликом. Под рамкой одна кнопка «Додати до кошика»:
 * выбор уходит в корзину подписью товара (её видно в кошику и в заявке).
 */
export default function ProductOptions({
  title,
  image,
  materialId,
  info,
  specs,
  mobile = false,
}: {
  title: string;
  image?: string | null;
  materialId?: number | null;
  info: { label: string; value: string }[];
  specs: { label: string; values: string[] }[];
  mobile?: boolean;
}) {
  const groups = specs.filter((g) => g.values.length > 0);
  // По умолчанию — первое значение каждой группы.
  const [picked, setPicked] = useState<Record<string, string>>(() =>
    Object.fromEntries(groups.map((g) => [g.label, g.values[0]])),
  );
  const subtitle = groups.map((g) => picked[g.label]).join(" / ");

  const href = usePathname();
  const saved = useSaved();
  const inCart = hasSaved(saved, "cart", href);
  const same = inCart && saved.cart.find((i) => i.href === href)?.subtitle === subtitle;

  const add = () => {
    if (same) return openSaved("cart");
    // В кошику с другими параметрами — заменить выбор.
    if (inCart) removeSaved("cart", href);
    addSaved("cart", { href, title, subtitle, image, materialId });
  };

  const chip = mobile ? `px-[16px] py-[8px] ${H4_BTN}` : `px-[16px] py-[12px] ${MOB_SB}`;

  return (
    <div className="flex w-full flex-col items-start gap-[24px]">
      <div
        className={`flex w-full flex-col items-start gap-[24px] ${mobile ? "p-[16px]" : "p-[24px]"}`}
        style={inset("var(--color-light-gray)")}
      >
        {info.length > 0 && (
          <div className="flex flex-col items-start gap-[12px] text-ink">
            {info.map((r) => (
              <p key={r.label} className={`text-trim ${MOB_L}`}>
                {r.label.replace(/:$/, "")}: <span className="font-semibold">{r.value}</span>
              </p>
            ))}
          </div>
        )}
        {groups.map((g) => {
          const label = g.label.replace(/:$/, "");
          return (
            <div key={g.label} className="flex w-full flex-col items-start gap-[12px]">
              <p className={`text-trim ${MOB_L} text-ink`}>{label}</p>
              <div role="radiogroup" aria-label={label} className="flex flex-wrap gap-[8px]">
                {g.values.map((v) => {
                  const on = picked[g.label] === v;
                  return (
                    <button
                      key={v}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setPicked((p) => ({ ...p, [g.label]: v }))}
                      className={`text-trim cursor-pointer whitespace-nowrap transition-[color,box-shadow] duration-250 ease-out ${chip} ${
                        on ? "text-blue" : "text-ink hover:text-blue"
                      }`}
                      style={
                        on
                          ? { boxShadow: "inset 0 0 0 2px var(--color-blue)" }
                          : inset("var(--color-light-gray)")
                      }
                    >
                      {v}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <PrimaryBtn className="w-full" onClick={add} leadIcon={<CartIcon className="size-[20px] shrink-0" />}>
        {same ? "У кошику" : inCart ? "Оновити в кошику" : "Додати до кошика"}
      </PrimaryBtn>
    </div>
  );
}
