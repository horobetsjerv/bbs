"use client";

// «Переглянуті товари»: последние открытые карточки товаров, в localStorage
// браузера (как Обране и кошик в saved.ts). Без входа и без сервера.

import { useSyncExternalStore } from "react";

import type { ProductCardData } from "./catalog";

const KEY = "bbs:viewed";
/** Хранится не больше — старые вытесняются. */
const MAX = 12;
const EMPTY: ProductCardData[] = [];
const listeners = new Set<() => void>();
let state: ProductCardData[] | null = null;

function read(): ProductCardData[] {
  if (state) return state;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    state = Array.isArray(raw)
      ? raw.filter((c) => typeof c?.href === "string")
      : EMPTY;
  } catch {
    state = EMPTY;
  }
  return state;
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = null;
    l();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Список; на сервере и до гидратации — пустой. */
export function useViewed(): ProductCardData[] {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

/** Открыт товар — поднять его в начало списка. */
export function rememberViewed(card: ProductCardData) {
  const list = read();
  if (list[0]?.href === card.href) return;
  state = [card, ...list.filter((c) => c.href !== card.href)].slice(0, MAX);
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Приватный режим / переполнение — список живёт до перезагрузки.
  }
  listeners.forEach((l) => l());
}
