"use client";

// Обране и кошик посетителя: без входа, в localStorage браузера (просьба
// клиента — «в куках или иначе»). Общий стор для сердечек, кнопки «Купити»
// и виджета справа внизу; вкладки синхронизируются через событие storage.

import { useSyncExternalStore } from "react";

export type SavedItem = {
  /** Адрес товара — он же ключ. */
  href: string;
  title: string;
  subtitle?: string;
  image?: string | null;
  materialId?: number | null;
};
export type SavedList = "liked" | "cart";
type State = Record<SavedList, SavedItem[]>;

const KEY = "bbs:saved";
const EMPTY: State = { liked: [], cart: [] };
const listeners = new Set<() => void>();
let state: State | null = null;

function read(): State {
  if (state) return state;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    state = {
      liked: Array.isArray(raw?.liked) ? raw.liked : [],
      cart: Array.isArray(raw?.cart) ? raw.cart : [],
    };
  } catch {
    state = EMPTY;
  }
  return state;
}

function write(next: State) {
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Приватный режим / переполнение — список живёт до перезагрузки.
  }
  listeners.forEach((l) => l());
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

/** Текущие списки; на сервере и до гидратации — пустые. */
export function useSaved(): State {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const hasSaved = (s: State, list: SavedList, href: string) =>
  s[list].some((i) => i.href === href);

export function addSaved(list: SavedList, item: SavedItem) {
  const s = read();
  if (hasSaved(s, list, item.href)) return;
  write({ ...s, [list]: [item, ...s[list]] });
}

export function removeSaved(list: SavedList, href: string) {
  const s = read();
  write({ ...s, [list]: s[list].filter((i) => i.href !== href) });
}

export function toggleSaved(list: SavedList, item: SavedItem) {
  if (hasSaved(read(), list, item.href)) removeSaved(list, item.href);
  else addSaved(list, item);
}

export function clearSaved(list: SavedList) {
  write({ ...read(), [list]: [] });
}

/** Открыть панель виджета на нужной вкладке (слушает SavedWidget). */
export const OPEN_SAVED = "bbs:open-saved";
export function openSaved(list: SavedList) {
  window.dispatchEvent(
    new CustomEvent<SavedList>(OPEN_SAVED, { detail: list }),
  );
}

/** Строка под шапкой видна / уехала (detail: { id, visible }) — виджет прячется, пока она видна. */
export const BAR_VISIBLE = "bbs:saved-bar";
