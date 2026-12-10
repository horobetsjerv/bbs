import { relations, sql } from 'drizzle-orm'
import { check, index, integer, pgEnum, pgTable, smallint, text, timestamp, varchar } from 'drizzle-orm/pg-core'
import { materials } from './catalog.ts'

/**
 * Отзывы о товаре. С созвона с клиентом: простая форма без входа
 * (имя, email, оценка, текст), на сайт попадает только после модерации.
 */
export const reviewStatusEnum = pgEnum('review_status', ['pending', 'published', 'rejected'])

export const reviews = pgTable(
  'reviews',
  {
    id: integer('id').primaryKey().generatedAlwaysAsIdentity(),
    materialId: integer('material_id')
      .notNull()
      .references(() => materials.id, { onDelete: 'cascade' }),
    name: varchar('name', { length: 160 }).notNull(),
    /** На сайте не показывается — только для связи модератора с автором. */
    email: varchar('email', { length: 254 }).notNull(),
    rating: smallint('rating').notNull(),
    text: text('text').notNull(),
    status: reviewStatusEnum('status').notNull().default('pending'),
    ip: varchar('ip', { length: 64 }),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    publishedAt: timestamp('published_at', { withTimezone: true }),
  },
  (t) => [
    index('reviews_material_status_idx').on(t.materialId, t.status),
    index('reviews_status_created_idx').on(t.status, t.createdAt),
    check('reviews_rating_range', sql`${t.rating} between 1 and 5`),
  ],
)

export const reviewsRelations = relations(reviews, ({ one }) => ({
  material: one(materials, { fields: [reviews.materialId], references: [materials.id] }),
}))
