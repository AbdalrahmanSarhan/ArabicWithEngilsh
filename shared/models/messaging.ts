import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, boolean, jsonb, serial, integer } from "drizzle-orm/pg-core";

export const messagingContacts = pgTable("messaging_contacts", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  platform: varchar("platform", { length: 50 }).notNull().default("instagram"),
  platformId: varchar("platform_id", { length: 255 }),
  avatar: text("avatar"),
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  totalMessages: integer("total_messages").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messagingConversations = pgTable("messaging_conversations", {
  id: serial("id").primaryKey(),
  contactId: integer("contact_id").notNull().references(() => messagingContacts.id, { onDelete: "cascade" }),
  status: varchar("status", { length: 30 }).notNull().default("new"),
  category: varchar("category", { length: 50 }).notNull().default("other"),
  assignedTo: varchar("assigned_to", { length: 255 }),
  priority: varchar("priority", { length: 20 }).notNull().default("normal"),
  lastMessageAt: timestamp("last_message_at").defaultNow(),
  unreadCount: integer("unread_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const messagingMessages = pgTable("messaging_messages", {
  id: serial("id").primaryKey(),
  conversationId: integer("conversation_id").notNull().references(() => messagingConversations.id, { onDelete: "cascade" }),
  direction: varchar("direction", { length: 10 }).notNull(),
  content: text("content").notNull(),
  isAutoReply: boolean("is_auto_reply").default(false),
  readAt: timestamp("read_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const messagingAutoReplies = pgTable("messaging_auto_replies", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  keywords: jsonb("keywords").$type<string[]>().notNull(),
  replyTemplate: text("reply_template").notNull(),
  category: varchar("category", { length: 50 }).notNull().default("other"),
  isActive: boolean("is_active").default(true),
  priority: integer("priority").default(0),
  matchCount: integer("match_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const messagingTemplates = pgTable("messaging_templates", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  content: text("content").notNull(),
  category: varchar("category", { length: 50 }).notNull().default("general"),
  usageCount: integer("usage_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type MessagingContact = typeof messagingContacts.$inferSelect;
export type MessagingConversation = typeof messagingConversations.$inferSelect;
export type MessagingMessage = typeof messagingMessages.$inferSelect;
export type MessagingAutoReply = typeof messagingAutoReplies.$inferSelect;
export type MessagingTemplate = typeof messagingTemplates.$inferSelect;
