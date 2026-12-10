"use client";

import { Badge } from "@astryxdesign/core/Badge";
import { Button } from "@astryxdesign/core/Button";
import { HStack, VStack } from "@astryxdesign/core/Layout";
import { Link } from "@astryxdesign/core/Link";
import { Table, pixel, proportional } from "@astryxdesign/core/Table";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteReview, setReviewStatus } from "./actions";

export type ReviewRow = {
  id: number;
  createdAt: Date;
  materialId: number;
  materialName: string;
  brandName: string | null;
  name: string;
  email: string;
  rating: number;
  text: string;
  status: "pending" | "published" | "rejected";
  [key: string]: unknown;
};

const dateFormatter = new Intl.DateTimeFormat("uk-UA", {
  dateStyle: "short",
  timeStyle: "short",
});

function Actions({ row }: { row: ReviewRow }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (fn: () => Promise<{ ok: boolean; error?: string }>) =>
    start(async () => {
      const r = await fn();
      setError(r.ok ? null : (r.error ?? "Помилка"));
      if (r.ok) router.refresh();
    });

  return (
    <VStack gap={1}>
      <HStack gap={1}>
        {row.status !== "published" && (
          <Button
            label="Опублікувати"
            variant="primary"
            size="sm"
            isLoading={pending}
            onClick={() => run(() => setReviewStatus(row.id, "published"))}
          />
        )}
        {row.status !== "rejected" && (
          <Button
            label={row.status === "published" ? "Зняти" : "Відхилити"}
            variant="secondary"
            size="sm"
            isDisabled={pending}
            onClick={() => run(() => setReviewStatus(row.id, "rejected"))}
          />
        )}
        <Button
          label="Видалити"
          variant="ghost"
          size="sm"
          isDisabled={pending}
          onClick={() => {
            if (confirm(`Видалити відгук від «${row.name}» назавжди?`)) {
              run(() => deleteReview(row.id));
            }
          }}
        />
      </HStack>
      {error ? <Badge label={error} variant="error" /> : null}
    </VStack>
  );
}

export function ReviewsTable({ rows }: { rows: ReviewRow[] }) {
  return (
    <Table<ReviewRow>
      data={rows}
      idKey="id"
      density="compact"
      hasHover
      dividers="rows"
      textOverflow="wrap"
      columns={[
        {
          key: "createdAt",
          header: "Дата",
          width: pixel(130),
          renderCell: (row) => dateFormatter.format(new Date(row.createdAt)),
        },
        {
          key: "materialName",
          header: "Товар",
          width: proportional(1),
          renderCell: (row) => (
            <Link href={`/admin/materials/${row.materialId}`}>
              {[row.brandName, row.materialName].filter(Boolean).join(" ")}
            </Link>
          ),
        },
        {
          key: "name",
          header: "Автор",
          width: proportional(1),
          renderCell: (row) => (
            <VStack gap={0}>
              <span>{row.name}</span>
              <Link href={`mailto:${row.email}`}>{row.email}</Link>
            </VStack>
          ),
        },
        {
          key: "rating",
          header: "Оцінка",
          width: pixel(80),
          renderCell: (row) => `${row.rating} з 5`,
        },
        {
          key: "text",
          header: "Відгук",
          width: proportional(3),
          renderCell: (row) => (
            <span style={{ whiteSpace: "pre-line" }}>{row.text}</span>
          ),
        },
        {
          key: "id",
          header: "Дії",
          width: pixel(330),
          renderCell: (row) => <Actions row={row} />,
        },
      ]}
    />
  );
}
