# Overview
عربي مع إنجليزي (Arabic with English) is a pre-launch SaaS educational platform designed to teach English to Arabic speakers. It offers a public website for course access and an admin dashboard for platform management. The project aims to provide a comprehensive and engaging learning experience, leveraging modern web technologies to serve the educational needs of Arabic speakers learning English. The platform focuses on rich, interactive content, user engagement through gamification and community features, and robust administrative tools for content, marketing, and user management.

# User Preferences
Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
A React + TypeScript SPA built with Vite, using React Router DOM, Framer Motion, and Tailwind CSS with full RTL/LTR support. It features a component-based structure, Context API for state management, a custom internationalization solution, and performance optimizations. The platform supports a dual design identity ("Premium" glassmorphism and "Sketch" hand-drawn), dark/light mode, and a mobile-first responsive design.

## Backend
An Express.js + TypeScript API server.

## Database
PostgreSQL is used with Drizzle ORM.

## Authentication
Replit Auth (OpenID Connect) provides authentication supporting Google, GitHub, Apple, and email logins.

## Key Features

### Learning & Content
The platform provides course browsing, multi-format lessons (video, audio, text, quizzes), interactive exercises, tests, conversation practice, and an integrated dictionary. Content is managed via an admin panel, including dynamic course ordering and an interactive preview system for demos. A "Free Ebooks System" markets educational PDFs with interactive previews. Rich article pages (`/guide`) use custom `:::block` syntax for interactive elements. Articles are organized by categories (grammar, conversation, vocabulary, pronunciation, writing, tips, time-date). The article seeding system (`server/utils/seedArticles.ts`) supports incremental category additions and automatic article category reassignment when `category_slug` changes in `articles.json`.

### User Engagement
Features include a gamified points system, progress tracking, community functionalities, and achievement certifications. A multi-step discovery quiz (`/discover`) assesses user level and preferences, providing smart recommendations for courses, articles, and ebooks on a permanent results page.

### Registration & Lead Capture
A unified 5-step registration flow (`src/pages/Register.tsx`) with smart branching and a condensed mode for pre-selected courses. It supports URL parameter prefill, localStorage persistence for drafts, and context-aware registration links. All registration form data is fully dynamic from admin settings: levels, dreams/goals, study times, country codes, assessment fee/duration, and duration discounts — all configurable from the "التسجيل" tab in admin Settings. Inline validation with Arabic error messages is implemented across all steps: Step 1 validates name/email/phone on blur and on "Next" click; Steps 2-3 validate required selections (level/dream/studyTime/courseType/trainerPreference) with click-to-validate pattern showing errors below each section; Step 4 validates friend name/phone fields when "with friends" plan is selected. The friends section uses a responsive stacked layout (column on mobile, row on desktop). Course grid uses responsive breakpoints (1 col mobile, 2 col tablet, 3 col desktop). Step 5 (payment) shows method-specific payment details: CliQ displays the alias with a copy button + receipt upload; E-Wallet shows the wallet number with copy + receipt upload; Bank Transfer shows a WhatsApp contact message (no upload); other methods show no extra panel. Receipt state resets when switching payment methods. Submit button text is contextual: "تأكيد وإرسال الإيصال" for manual methods, "تأكيد التسجيل" for bank transfer, "تأكيد والدفع" for card/online. Mobile responsiveness optimized for Android screens (360-412px): card padding scales p-4/sm:p-6/md:p-8, outer padding px-3/sm:px-4, option cards use p-3/sm:p-4, touch-manipulation eliminates 300ms tap delay, overscroll-behavior:contain prevents accidental pull-to-refresh on touch devices, hover transforms disabled on coarse pointers, all touch targets meet 44px minimum via @media (pointer: coarse). A QuickRegisterModal (`src/components/QuickRegisterModal.tsx`) provides a lightweight lead capture. Admin Registrations (`src/pages/admin/pages/Registrations.tsx`) offer full edit capabilities, advanced search, sortable columns, and quick actions.

### Marketing & CRM
A comprehensive marketing plan system (`/admin/marketing`) supports campaign management. A built-in CRM system (`/admin/crm`) manages student leads, logs interactions, sets reminders, and integrates all website forms with UTM tracking. An analytics page (`/admin/utm`) tracks visitor sources and marketing performance. Conversion optimization is achieved through smart floating UI components and database-driven welcome page content.

### Automated Messaging System
A ManyChat-style automated messaging system (`/admin/messaging`) with four main sections:
- **Unified Inbox (صندوق الوارد)**: Conversation list with color-coded category badges (course inquiry=blue, registration=green, payment issue=red, complaint=orange), status indicators (new/in_progress/resolved), search/filter, and reply composer with template insertion. Supports message simulation for testing.
- **Auto-Replies (الردود التلقائية)**: Keyword-based auto-reply rules with priority ordering, enable/disable toggles, category assignment, and match counting. Includes a test interface to preview which rule matches a given message. Default rules cover price inquiries, registration requests, payment issues, and general welcome.
- **Templates (القوالب)**: Reusable message templates organized by category (general, registration, payment, follow-up, support) with usage tracking.
- **Statistics (الإحصائيات)**: Dashboard showing total conversations, daily message counts, auto-reply rate, category distribution, conversation status breakdown, and top auto-reply rules.
- Database tables: `messaging_contacts`, `messaging_conversations`, `messaging_messages`, `messaging_auto_replies`, `messaging_templates`.
- Key files: `shared/models/messaging.ts` (schema), `server/routes/messaging.ts` (API), `src/pages/admin/pages/Messaging.tsx` (UI).
- Permission: `messaging` (granted to super_admin and admin roles by default).

### File Storage
All file uploads use Replit's persistent Object Storage.

### Email Management
A robust email system allows customizable templates, recipient filtering, and tracking using Resend for delivery.

### Admin Notifications
Centralized notification system via `server/utils/adminNotifications.ts` with a single `notifyAdmin(eventType, data)` function. Supports three channels: Telegram Bot (recommended, free and reliable), WhatsApp (via CallMeBot API), and email (via Resend, registration-only). All are configurable from the admin Settings panel under the "الإشعارات" tab, with independent enable/disable toggles per channel. A test notification button verifies the setup. Notifications run in the background (fire-and-forget) and never block API responses. Public API (`GET /api/site-settings`) strips all notification secrets. Triggers on 8 event types: `registration`, `contact`, `discovery`, `trainer_application`, `payment`, `feedback`, `admin_login`, `email_campaign`. All user-controlled data in Telegram messages is HTML-escaped via a `safe()` helper to prevent injection. Key files: `server/utils/adminNotifications.ts` (centralized dispatcher), `server/utils/telegramNotification.ts`, `server/utils/whatsappNotification.ts`, `server/utils/emailService.ts`, `server/routes/siteSettings.ts` (test endpoint), `shared/models/siteSettings.ts` (NotificationSettings interface).

### Dynamic Services & Site Settings
A dynamic service page system enables creation and management of SEO-friendly service pages via an admin panel. Admin-controllable site settings are stored in the database, allowing dynamic control over features like a scroll-triggered CTA bar, social media links, WhatsApp number/message, contact info, and registration settings (assessment fee, duration, discounts).

### Content Protection
A database-driven system with 16 admin-controllable toggles for browser protection (right-click, copy), bot/scraper protection (AI crawler blocking), advanced server/browser protection (CSP, iframe prevention, headless browser detection), and watermarking.

### Admin & AI Tools
Admin panels facilitate management of trainer registrations, educational guides, and student feedback surveys. An enhanced AI-powered assistant (`/admin/ai-assistant`) named "ساعد" provides:
- **Data Analysis**: Registration trends, payment analytics, conversion rates, growth comparisons (week-over-week, month-over-month), and CRM funnel analysis with automatic percentage calculations
- **Content Generation**: Marketing emails, social media posts (Instagram/TikTok/Facebook/Twitter), weekly reports, and competitor analysis
- **Student Management**: Professional reply suggestions, CRM follow-up strategies, and lead prioritization
- **Manus AI Integration**: Send complex tasks (market research, competitor analysis, detailed reports) to Manus AI agent via API. Supports 3 models (manus-1.6, lite, max) and 3 task modes (agent, adaptive, chat). Tasks run autonomously with auto-polling for status updates and shareable result links. Backend: `server/utils/manusService.ts`, endpoints at `/api/admin/ai/manus/*`
- **Advanced Tools**: Web search via Tavily (inference.sh), image generation via FLUX (inference.sh) — requires `infsh login` in Shell
- **UI Features**: Categorized quick actions (Analysis, Marketing/Content, Advanced Tools), copy-to-clipboard for responses, Markdown table rendering, character/word counter, quick stats bar, and responsive mobile design
- Uses OpenAI's gpt-5-mini via Replit AI Integrations with context-aware prompting (platform stats, page context, conversation history)

### Analytics
A comprehensive, built-in analytics system (`/admin/analytics`) tracks website visits and visitor behavior without external services, including page view tracking, session management, and dashboard visualizations.

### Text Direction
A helper function `isEnglishText()` detects text direction for proper bidirectional rendering across content blocks.

## Performance Optimizations
Frontend optimizations include route-based code splitting, vendor chunking, dynamic imports, and memoization. Backend performance is enhanced by parallelized queries and efficient caching. Static assets are served with aggressive caching, and database queries utilize indexes.

## Navigation & Layout
PublicNavbar uses a `pageContext` prop to show contextual navigation items per page. The design ensures responsive scaling and accessibility. Fixed elements like progress bars, milestone toasts, and back-to-top buttons are implemented with proper layering and responsive behavior, coordinating with a scroll-triggered CTA.

## SEO
Comprehensive SEO implementation with dual server/client architecture:
- **Server-side meta injection** (`server/seoMeta.ts`): Bot detection via User-Agent matching injects full `<head>` tags (title, description, canonical, OG, Twitter Cards, JSON-LD) into HTML for crawlers. Supports article, category, course, service, and ebook pages.
- **Server-side content rendering for bots** (`server/utils/contentToHtml.ts`): When a bot (Googlebot, etc.) visits, the full article content is rendered as semantic HTML and injected into `<div id="root">`. Converts custom `:::block` syntax (tip, rule, example, warning, table, audio, quiz, dialogue, exercise) to clean HTML with headings, tables, lists, and styled blocks. Category pages get article listings, guide page gets category listings. Normal users get the standard React SPA.
- **Article SEO**: Enhanced JSON-LD Article schema with `author`, `dateModified`, `mainEntityOfPage`, `wordCount` (estimated from content), `articleSection`, `keywords`. Server-side BreadcrumbList schema. Article-specific OG tags: `article:published_time`, `article:modified_time`, `article:section`, `article:tag` (up to 5). Server-side `<meta name="keywords">` injection from article seoKeywords.
- **Category SEO**: `CollectionPage` JSON-LD with `numberOfItems` + BreadcrumbList on both server and client.
- **Dynamic XML sitemap** (`server/routes/sitemap.ts`): Includes all published articles, categories, courses, services, ebooks with `lastmod` dates.
- **Client-side SEO** (`src/utils/seo.ts`): `setPageSEO` utility manages dynamic meta tags with cleanup on navigation. Supports article-specific OG tags via `publishedTime`, `modifiedTime`, `articleSection`, `articleTags` options.
- **robots.txt**: Allows all crawlers except AI bots (GPTBot, ClaudeBot, etc.). Points to sitemap.
- Non-blocking Google Fonts, accessibility features (alt text, aria-labels, heading hierarchy, `lang` attributes).

## Security
`helmet` middleware for security headers, `express-rate-limit` for API rate limiting, `requireAdminAuth` middleware for administrative endpoints, and robust validation for form submissions.

# External Dependencies

## Core Technologies
- React
- React DOM
- React Router DOM
- TypeScript

## UI & Styling
- Tailwind CSS
- Framer Motion
- Lucide React

## HTTP & API
- Axios

## Build Tools
- Vite

## Backend & Database
- Express.js
- PostgreSQL
- Drizzle ORM

## Authentication
- Replit Auth (OpenID Connect)

## Email Service
- Resend

## AI/LLM
- OpenAI (via Replit AI Integrations)
- Manus AI (via MANUS_API_KEY)

## Data Visualization
- Recharts