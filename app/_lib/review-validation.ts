// Проверка полей отзыва — общая для формы и server action (reviews.ts).
// Имя — те же правила, что у заявки (lead-validation.ts).

export { NAME_MAX, nameError } from "./lead-validation";

export const EMAIL_MAX = 254;
export const TEXT_MIN = 10;
export const TEXT_MAX = 2000;

/** Простая проверка: что-то@домен.зона, без пробелов. */
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function emailError(value: string): string | null {
  const email = value.trim();
  if (!email) return "Вкажіть email";
  if (email.length > EMAIL_MAX || !EMAIL.test(email)) return "Перевірте email";
  return null;
}

export function ratingError(value: number): string | null {
  return Number.isInteger(value) && value >= 1 && value <= 5
    ? null
    : "Оберіть оцінку";
}

export function textError(value: string): string | null {
  const text = value.trim();
  if (!text) return "Напишіть відгук";
  if (text.length < TEXT_MIN) return `Мінімум ${TEXT_MIN} символів`;
  if (text.length > TEXT_MAX) return `Максимум ${TEXT_MAX} символів`;
  return null;
}
