"use server";

// Отзыв с сайта → таблица reviews со статусом «pending». На сайте он
// появляется только после «Опублікувати» в админке (/admin/reviews/).

import { and, eq, gt, sql } from "drizzle-orm";
import { headers } from "next/headers";

import { db } from "@/db";
import { reviews } from "@/db/schema";

import {
  emailError,
  nameError,
  ratingError,
  textError,
} from "./review-validation";

export type ReviewState = {
  status: "idle" | "ok" | "error";
  message?: string;
  values?: { name: string; email: string; rating: number; text: string };
};

const field = (form: FormData, key: string, max: number) =>
  String(form.get(key) ?? "")
    .trim()
    .slice(0, max);

/** Больше отзывов с одного IP за час — похоже на спам. */
const IP_LIMIT_PER_HOUR = 5;

export async function submitReview(
  _prev: ReviewState,
  form: FormData,
): Promise<ReviewState> {
  const name = field(form, "name", 160);
  const email = field(form, "email", 254).toLowerCase();
  const rating = Number(field(form, "rating", 1));
  const text = field(form, "text", 2000);
  const values = { name, email, rating, text };

  // Скрытое поле: человек его не видит и не заполняет, бот — заполняет.
  // Отвечаем «успешно», чтобы бот не подбирал обход.
  if (field(form, "website", 200)) return { status: "ok" };

  const invalid =
    nameError(name) ??
    emailError(email) ??
    ratingError(rating) ??
    textError(text);
  if (invalid) return { status: "error", message: invalid, values };

  const materialId = Number(field(form, "materialId", 12));
  const material =
    Number.isInteger(materialId) && materialId > 0
      ? await db.query.materials.findFirst({
          where: (m, { eq }) => eq(m.id, materialId),
          columns: { id: true },
        })
      : undefined;
  if (!material)
    return {
      status: "error",
      message: "Товар не знайдено. Оновіть сторінку.",
      values,
    };

  const h = await headers();
  const ip =
    h.get("x-forwarded-for")?.split(",")[0].trim().slice(0, 64) ?? null;
  const hourAgo = sql`now() - interval '1 hour'`;

  try {
    // Повторная отправка того же отзыва (двойной клик, «назад») — не дублируем.
    const [same] = await db
      .select({ id: reviews.id })
      .from(reviews)
      .where(
        and(
          eq(reviews.materialId, material.id),
          eq(reviews.email, email),
          eq(reviews.text, text),
          gt(reviews.createdAt, hourAgo),
        ),
      )
      .limit(1);
    if (same) return { status: "ok" };

    if (ip) {
      const [{ n }] = await db
        .select({ n: sql<number>`count(*)::int` })
        .from(reviews)
        .where(and(eq(reviews.ip, ip), gt(reviews.createdAt, hourAgo)));
      if (n >= IP_LIMIT_PER_HOUR) {
        return {
          status: "error",
          message: "Забагато відгуків поспіль. Спробуйте пізніше.",
          values,
        };
      }
    }

    await db.insert(reviews).values({
      materialId: material.id,
      name,
      email,
      rating,
      text,
      ip,
      userAgent: h.get("user-agent"),
    });
  } catch (e) {
    console.error("[reviews] insert failed", e);
    return {
      status: "error",
      message: "Не вдалося надіслати відгук. Спробуйте ще раз.",
      values,
    };
  }
  return { status: "ok" };
}
