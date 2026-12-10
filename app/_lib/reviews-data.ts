import { and, desc, eq, sql } from "drizzle-orm";

import { db } from "@/db";
import { reviews } from "@/db/schema";

export type ProductReview = {
  id: number;
  name: string;
  rating: number;
  text: string;
  /** ISO-дата публикации. */
  date: string;
};

export type ProductReviews = {
  count: number;
  /** Средняя оценка, округлённая до десятых; 0 — отзывов нет. */
  average: number;
  items: ProductReview[];
};

/** Сколько отзывов показываем на странице товара. */
const LIMIT = 50;

/** Опубликованные отзывы товара: свежие сверху, средняя — по всем. */
export async function getProductReviews(
  materialId: number,
): Promise<ProductReviews> {
  const published = and(
    eq(reviews.materialId, materialId),
    eq(reviews.status, "published"),
  );
  const [[stats], rows] = await Promise.all([
    db
      .select({
        count: sql<number>`count(*)::int`,
        average: sql<number>`coalesce(round(avg(${reviews.rating}), 1), 0)::float`,
      })
      .from(reviews)
      .where(published),
    db
      .select({
        id: reviews.id,
        name: reviews.name,
        rating: reviews.rating,
        text: reviews.text,
        date: sql<string>`coalesce(${reviews.publishedAt}, ${reviews.createdAt})`,
      })
      .from(reviews)
      .where(published)
      .orderBy(
        desc(sql`coalesce(${reviews.publishedAt}, ${reviews.createdAt})`),
      )
      .limit(LIMIT),
  ]);
  return {
    count: stats.count,
    average: stats.average,
    items: rows.map((r) => ({ ...r, date: new Date(r.date).toISOString() })),
  };
}
