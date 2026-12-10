"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { reviews } from "@/db/schema";

// Доступ: proxy.ts пускает на /admin/* только после входа; server action
// отправляется на адрес этой страницы и проходит ту же проверку.

export type ActionResult = { ok: true } | { ok: false; error: string };

type Status = "pending" | "published" | "rejected";

export async function setReviewStatus(
  id: number,
  status: Status,
): Promise<ActionResult> {
  try {
    await db
      .update(reviews)
      .set({ status, publishedAt: status === "published" ? new Date() : null })
      .where(eq(reviews.id, id));
  } catch (e) {
    console.error("[admin/reviews] status", e);
    return { ok: false, error: "Не вдалося змінити статус" };
  }
  revalidatePath("/admin/reviews");
  revalidatePath("/tovary/[slug]", "page");
  return { ok: true };
}

export async function deleteReview(id: number): Promise<ActionResult> {
  try {
    await db.delete(reviews).where(eq(reviews.id, id));
  } catch (e) {
    console.error("[admin/reviews] delete", e);
    return { ok: false, error: "Не вдалося видалити відгук" };
  }
  revalidatePath("/admin/reviews");
  revalidatePath("/tovary/[slug]", "page");
  return { ok: true };
}
