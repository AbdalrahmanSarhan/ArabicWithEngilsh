import { sql } from "drizzle-orm";
import { pgTable, varchar, timestamp, text, boolean, jsonb, integer } from "drizzle-orm/pg-core";

export type SkillCategory = "grammar" | "vocabulary" | "conversation" | "politeness" | "negotiation" | "emergency";

// Question presentation type. Drives how the scenario card is rendered:
//   - "multiple-choice": classic Arabic prompt + 4 English option cards (default)
//   - "listening":       prompt is hidden until the student plays the audio at
//                        least once; trains ear comprehension.
//   - "fill-blank":      English sentence with a "____" gap; options are the
//                        word(s) that fill the gap. Trains reading + grammar.
// All three reuse the same AdventureOption[] shape and check endpoint.
export type QuestionType = "multiple-choice" | "listening" | "fill-blank";

export const adventures = pgTable("adventures", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  slug: varchar("slug", { length: 100 }).notNull().unique(),

  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }).notNull(),

  heroBadgeAr: varchar("hero_badge_ar", { length: 100 }).notNull().default("مغامرة تعلم تفاعلية"),
  heroTitleAr: varchar("hero_title_ar", { length: 255 }).notNull(),
  heroSubtitleAr: text("hero_subtitle_ar").notNull(),
  heroImage: varchar("hero_image", { length: 500 }).notNull(),
  heroImageAlt: varchar("hero_image_alt", { length: 255 }).notNull().default("Adventure hero"),

  fromCode: varchar("from_code", { length: 10 }).notNull().default("AMM"),
  fromCity: varchar("from_city", { length: 100 }).notNull().default("عَمّان"),
  toCode: varchar("to_code", { length: 10 }).notNull().default("LHR"),
  toCity: varchar("to_city", { length: 100 }).notNull().default("لندن"),

  stationsLabelAr: varchar("stations_label_ar", { length: 100 }).notNull().default("محطات الرحلة"),
  stampLocationLabel: varchar("stamp_location_label", { length: 100 }).notNull().default("LONDON 2024"),
  passportTitleAr: varchar("passport_title_ar", { length: 200 }).notNull().default("جواز سفر المغامرة"),
  passportSubtitleAr: varchar("passport_subtitle_ar", { length: 200 }).notNull().default("أختام رحلتك في لندن"),

  ctaButtonAr: varchar("cta_button_ar", { length: 100 }).notNull().default("ابدأ المغامرة الآن"),
  loadingTextAr: varchar("loading_text_ar", { length: 200 }).notNull().default("جارٍ تحميل رحلتك..."),
  completionTitleAr: varchar("completion_title_ar", { length: 200 }).notNull().default("أحسنت! أتممت المغامرة"),

  guideName: varchar("guide_name", { length: 100 }).notNull().default("سارة"),
  guideRoleAr: varchar("guide_role_ar", { length: 100 }).notNull().default("مرافقتك"),
  guideAvatar: varchar("guide_avatar", { length: 500 }).notNull().default("/images/adventure/guide-sarah.png"),

  introDialogue: text("intro_dialogue").notNull(),
  scenarioDialogues: jsonb("scenario_dialogues").$type<string[]>().default([]),
  correctReactions: jsonb("correct_reactions").$type<string[]>().default([]),
  wrongReactions: jsonb("wrong_reactions").$type<string[]>().default([]),
  leadCaptureDialogue: text("lead_capture_dialogue").notNull(),

  seoTitle: varchar("seo_title", { length: 255 }).notNull(),
  seoDescription: text("seo_description").notNull(),
  seoKeywords: jsonb("seo_keywords").$type<string[]>().default([]),

  durationMinutes: integer("duration_minutes").notNull().default(5),
  crmTags: jsonb("crm_tags").$type<string[]>().default([]),

  recommendedCourseIds: jsonb("recommended_course_ids").$type<string[]>().default([]),
  recommendedEbookIds: jsonb("recommended_ebook_ids").$type<string[]>().default([]),
  relatedArticleIds: jsonb("related_article_ids").$type<string[]>().default([]),
  weakSkillCourseMap: jsonb("weak_skill_course_map").$type<Record<string, string>>().default({}),
  discountPercent: integer("discount_percent").notNull().default(0),

  isActive: boolean("is_active").default(true),
  isDefault: boolean("is_default").default(false),
  sortOrder: integer("sort_order").notNull().default(0),

  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const adventureScenarios = pgTable("adventure_scenarios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adventureId: varchar("adventure_id").references(() => adventures.id, { onDelete: "cascade" }),
  titleAr: varchar("title_ar", { length: 255 }).notNull(),
  titleEn: varchar("title_en", { length: 255 }).notNull(),
  descriptionAr: text("description_ar").notNull(),
  descriptionEn: text("description_en").notNull(),
  icon: varchar("icon", { length: 50 }).notNull().default("MapPin"),
  imageUrl: varchar("image_url", { length: 500 }).default(""),
  timeLabel: varchar("time_label", { length: 50 }).default(""),
  skillCategories: jsonb("skill_categories").$type<SkillCategory[]>().default(["grammar"]),
  questionType: varchar("question_type", { length: 32 }).notNull().default("multiple-choice").$type<QuestionType>(),
  audioPromptEn: text("audio_prompt_en").default(""),
  options: jsonb("options").$type<AdventureOption[]>().notNull(),
  learnedPhrases: jsonb("learned_phrases").$type<LearnedPhrase[]>().notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const adventureStarts = pgTable("adventure_starts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adventureId: varchar("adventure_id"),
  sessionId: varchar("session_id", { length: 255 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const adventureResults = pgTable("adventure_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  adventureId: varchar("adventure_id"),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull(),
  phone: varchar("phone", { length: 50 }),
  answers: jsonb("answers").$type<AdventureAnswer[]>().notNull(),
  score: integer("score").notNull(),
  totalQuestions: integer("total_questions").notNull(),
  strengths: jsonb("strengths").$type<string[]>().default([]),
  weaknesses: jsonb("weaknesses").$type<string[]>().default([]),
  recommendedCourse: varchar("recommended_course", { length: 255 }),
  recommendedCourseIds: jsonb("recommended_course_ids").$type<string[]>().default([]),
  recommendedEbookIds: jsonb("recommended_ebook_ids").$type<string[]>().default([]),
  relatedArticleIds: jsonb("related_article_ids").$type<string[]>().default([]),
  appliedDiscountPercent: integer("applied_discount_percent").notNull().default(0),
  completedAt: timestamp("completed_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export interface AdventureOption {
  textEn: string;
  textAr: string;
  isCorrect: boolean;
  feedbackEn: string;
  feedbackAr: string;
}

export interface LearnedPhrase {
  phraseEn: string;
  meaningAr: string;
  example?: string;
}

export interface AdventureAnswer {
  scenarioId: string;
  selectedOption: number;
  isCorrect: boolean;
  category: string;
}

export type Adventure = typeof adventures.$inferSelect;
export type InsertAdventure = typeof adventures.$inferInsert;
export type AdventureScenario = typeof adventureScenarios.$inferSelect;
export type InsertAdventureScenario = typeof adventureScenarios.$inferInsert;
export type AdventureResult = typeof adventureResults.$inferSelect;
export type InsertAdventureResult = typeof adventureResults.$inferInsert;
