import { pgTable, uuid, varchar, text, jsonb, timestamp, real } from 'drizzle-orm/pg-core';
import { index } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// Captures table - stores all captured information
export const captures = pgTable('captures', {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: uuid('user_id').notNull(), // References Supabase auth.users.id
    type: varchar('type', { length: 50 }).notNull(), // 'bookmark' | 'screenshot' | 'note' | 'highlight' | 'file'
    content: text('content'), // Raw text content
    metadata: jsonb('metadata'), // Additional metadata like URL, title, tags, etc.
    embedding: text('embedding'), // Vector embedding as text (will be converted to pgvector format in DB)
    createdAt: timestamp('created_at').defaultNow().notNull(),
}, (table) => {
    return {
        embeddingIdx: index('captures_embedding_idx').on(table.embedding),
    };
});

// Connections table - stores relationships between captures
export const connections = pgTable('connections', {
    captureA: uuid('capture_a').notNull().references(() => captures.id),
    captureB: uuid('capture_b').notNull().references(() => captures.id),
    similarityScore: real('similarity_score').notNull(), // Using real for decimal values
}, (table) => {
    return {
        pk: index('connections_pk').on(table.captureA, table.captureB),
    };
});

// Relations
export const capturesRelations = relations(captures, ({ many }) => ({
    connectionsFrom: many(connections, { relationName: 'from' }),
    connectionsTo: many(connections, { relationName: 'to' }),
}));

export const connectionsRelations = relations(connections, ({ one }) => ({
    captureA: one(captures, {
        fields: [connections.captureA],
        references: [captures.id],
    }),
    captureB: one(captures, {
        fields: [connections.captureB],
        references: [captures.id],
    }),
}));