import { desc, eq, sql } from "drizzle-orm";
import { Button } from "@astryxdesign/core/Button";
import {
  HStack,
  Layout,
  LayoutContent,
  LayoutHeader,
  StackItem,
} from "@astryxdesign/core/Layout";
import { Heading, Text } from "@astryxdesign/core/Text";
import { db } from "@/db";
import { brands, materials, reviews } from "@/db/schema";
import { ReviewsTable, type ReviewRow } from "./ReviewsTable";

const TABS = [
  { status: "pending", label: "На модерації" },
  { status: "published", label: "Опубліковані" },
  { status: "rejected", label: "Відхилені" },
] as const;
type Status = (typeof TABS)[number]["status"];

export default async function ReviewsPage({
  searchParams,
}: PageProps<"/admin/reviews">) {
  const params = await searchParams;
  const status: Status =
    TABS.find((t) => t.status === params.status)?.status ?? "pending";

  const [rows, counts] = await Promise.all([
    db
      .select({
        id: reviews.id,
        createdAt: reviews.createdAt,
        materialId: reviews.materialId,
        materialName: materials.name,
        brandName: brands.name,
        name: reviews.name,
        email: reviews.email,
        rating: reviews.rating,
        text: reviews.text,
        status: reviews.status,
      })
      .from(reviews)
      .innerJoin(materials, eq(reviews.materialId, materials.id))
      .leftJoin(brands, eq(materials.brandId, brands.id))
      .where(eq(reviews.status, status))
      .orderBy(desc(reviews.createdAt))
      .limit(200),
    db
      .select({ status: reviews.status, n: sql<number>`count(*)::int` })
      .from(reviews)
      .groupBy(reviews.status),
  ]);
  const count = (s: Status) => counts.find((c) => c.status === s)?.n ?? 0;

  return (
    <Layout
      height="fill"
      header={
        <LayoutHeader hasDivider>
          <HStack gap={2} vAlign="center" padding={3}>
            <StackItem size="fill">
              <Heading level={1}>Відгуки</Heading>
              <Text type="supporting">
                Відгуки про товари з сайту. На сторінці товару з’являються лише
                опубліковані.
              </Text>
            </StackItem>
          </HStack>
          <HStack gap={1} padding={3}>
            {TABS.map((t) => (
              <Button
                key={t.status}
                href={`/admin/reviews?status=${t.status}`}
                label={`${t.label} (${count(t.status)})`}
                variant={t.status === status ? "primary" : "ghost"}
                size="sm"
              />
            ))}
          </HStack>
        </LayoutHeader>
      }
      content={
        <LayoutContent padding={3}>
          {rows.length ? (
            <ReviewsTable rows={rows as ReviewRow[]} />
          ) : (
            <Text type="supporting">Тут поки порожньо.</Text>
          )}
        </LayoutContent>
      }
    />
  );
}
