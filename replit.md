# Overview
عربي مع إنجليزي (Arabic with English) is a pre-launch SaaS educational platform for teaching English to Arabic speakers. It provides a public website for course access and an admin dashboard for platform management. The project aims to deliver a comprehensive, engaging learning experience through interactive content, gamification, community features, and robust administrative tools for content, marketing, and user management.

# User Preferences
Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
A React + TypeScript SPA built with Vite, utilizing React Router DOM, Framer Motion, and Tailwind CSS with full RTL/LTR support. It features a component-based structure, Context API for state management, a custom internationalization solution, and performance optimizations. The platform supports a dual design identity ("Premium" glassmorphism and "Sketch" hand-drawn), dark/light mode, and a mobile-first responsive design.

## Backend
An Express.js + TypeScript API server.

## Database
PostgreSQL is used with Drizzle ORM.

## Authentication
Replit Auth (OpenID Connect) provides authentication supporting Google, GitHub, Apple, and email logins.

## Key Features

### Learning & Content
The platform offers course browsing, multi-format lessons (video, audio, text, quizzes), interactive exercises, tests, conversation practice, an integrated dictionary, and a "Free Ebooks System." Content is managed via an admin panel supporting dynamic course ordering and interactive previews. Rich article pages (`/guide`) use custom `:::block` syntax for interactive elements and are organized by categories.

### User Engagement
Includes a gamified points system, progress tracking, community functionalities, achievement certifications, and a multi-step discovery quiz (`/discover`) for personalized recommendations.

### Admin Management
Comprehensive admin tools for managing discovery quiz questions, recommendation settings, marketing campaigns, CRM, and automated messaging. Discovery admin (`/admin/discovery`) has 4 tabs: Submissions management, Quiz Questions CRUD, Recommendation Settings (9 configurable sections: scoring weights, user type influence, study time influence, learning path rules, personal tips, durations, goal-to-course/article/ebook mappings), and Analytics. The smart recommendation engine uses configurable scoring weights, returns learning paths (3 ordered steps per goal), confidence scores, and weak/strong area analysis. Results page (`/discover/results/:id`) shows visual learning path with step indicators and confidence bar. The messaging system (`/admin/messaging`) includes a unified inbox, keyword-based auto-replies, templates, and statistics. Registration flow settings (levels, goals, assessment fees) are fully dynamic from the admin panel.

### Automated Messaging System
A ManyChat-style system with a Unified Inbox (color-coded, status indicators, search/filter, reply composer), Auto-Replies (keyword-based, priority, test interface), Templates (reusable messages by category), and Statistics (dashboard for conversations, messages, auto-reply rate).

### Incomplete Registration Follow-up
Automated email reminder system for users who complete quick registration (step 1) but don't finish choosing a course (step 2+). A scheduler runs every 30 minutes, checks for registrations older than 1 hour with no `courseType`, and sends a branded reminder email with 3-step progress guide and CTA. Skips users who already completed registration under the same email or already received a reminder. Column: `registrations.reminder_sent_at`.

### Official Email Addresses System (Multi-Provider)
Admin can manage multiple sender identities from the Email Settings tab, supporting two providers: **Resend** (API-based) and **Google Workspace** (SMTP via Nodemailer). Tables: `email_senders` (name, email, label, provider, smtpHost, smtpPort, smtpUser, smtpPass[encrypted], isDefault, isActive) and `email_category_senders` (category→senderId mapping). SMTP passwords are encrypted at-rest using AES-256-CBC. Each email category can be assigned a specific sender. Automated emails and manual campaigns use provider-aware sending (`sendEmailWithSender()`) that routes through Resend API or SMTP transport based on the sender's provider. Expanded sender labels: support, sales, personal, info, admin, employees, companies, special, marketing, education. Admin UI includes provider dropdown, conditional SMTP fields with pre-filled Google defaults, "اختبار الاتصال" connection test button, and provider badges (Resend/Google Workspace) on sender cards. API: `/api/emails/senders` (CRUD), `/api/emails/category-senders` (mapping), `/api/emails/test-smtp` (SMTP connection test). Backend: `getSenderForCategory()`, `getSenderById()`, `sendEmailWithSender()`, `sendViaSmtp()`, `testSmtpConnection()` in emailService.ts.

### Direct Email Compose & Enhanced Logs
Admin can compose and send emails to any address directly (not just registered users) via "رسالة جديدة" tab. Supports multi-recipient tags input, sender selection, optional template pre-fill, and HTML body. Backend: `POST /api/emails/compose-send`. Email logs enhanced with search/filter (by subject, email, status), pagination, sender/recipient details, and email body preview (sandboxed iframe). New `email_logs` columns: `sender_email`, `sender_name`, `body_html`.

### File Storage & Email Management
All file uploads use Replit's persistent Object Storage. A robust email system allows customizable templates, recipient filtering, and tracking.

### Admin Notifications
A centralized notification system (`server/utils/adminNotifications.ts`) supports Telegram, WhatsApp, and email channels, configurable via admin settings. Notifications are non-blocking and triggered by 8 event types (registration, contact, discovery, etc.).

### Admin Platform Price
Admin can set a platform display price (`adminPrice`) on any course that replaces the instructor's base price (`individualPrice`) for student-facing display. The platform price is typically set higher than the instructor price to earn a margin. When `adminPrice` is set, it becomes the base price for all calculations: global discounts apply to `adminPrice` (not instructor price), display pages show the platform price, and the registration checkout uses it. The admin form shows "سعر المدرب" for instructor price and a "تحديد سعر المنصة" toggle for platform price, with live preview. Global discounts and coupons are fully synced with `adminPrice`. CoursePage uses `/api/courses/slug/:slug/with-discounts` to get discount-enriched data. Schema: `courses.admin_price` (nullable integer). Migration: `ALTER TABLE courses ADD COLUMN IF NOT EXISTS admin_price INTEGER`.

### Course Pricing Type System
Each course has a `pricing_type` field (`duration-based` or `one-time`) and optional `sessions_per_month` (integer). Schema: `courses.pricing_type` (varchar, default `duration-based`), `courses.sessions_per_month` (integer, nullable). Categories `embassy` and `assessment` are auto-suggested as `one-time`; all others as `duration-based`. Admin panel shows a pricing type radio selector with auto-suggestion when category changes, and a sessions-per-month input for duration-based courses. On public pages: Services cards show "/شهرياً" label for duration-based courses only. Register page hides duration selector for one-time courses (auto-sets to 1 month), shows "السعر" instead of "المبلغ المبدئي", and each duration option shows total session count (sessionsPerMonth × months). CoursePage heading shows "السعر" for one-time vs "الأسعار والباقات" for duration-based. Register course prefill supports matching by `slug`, `courseType`, or `id`.

### Dynamic Services & Site Settings
A dynamic service page system for SEO-friendly content and database-driven site settings for controlling CTAs, social media links, contact info, and registration parameters.

### Content Protection
A database-driven system with 16 admin-controllable toggles for browser protection (right-click, copy), bot/scraper protection, advanced server/browser protection (CSP, iframe prevention), and watermarking.

### Admin & AI Tools
Admin panels for trainer, guide, and feedback management. An AI-powered assistant "ساعد" (`/admin/ai-assistant`) provides:
- **Data Analysis**: Registration trends, payment analytics, conversion rates.
- **Content Generation**: Marketing emails, social media posts, reports.
- **Student Management**: Reply suggestions, CRM strategies.
- **Manus AI Integration**: Send complex tasks to Manus AI agent.
- **Advanced Tools**: Web search via Tavily, image generation via FLUX.
- Utilizes OpenAI's gpt-5-mini with context-aware prompting.

### Analytics
A comprehensive, built-in analytics system (`/admin/analytics`) tracks website visits and visitor behavior without external services.

### Smart Auto-Apply Coupon System
URL-based coupon capture (`?coupon=CODE`) and landing page-linked coupons for automatic discount application. When a user visits any page with `?coupon=CODE`, the system validates the code via API, saves it to localStorage (7-day expiry), and shows a persistent green banner ("تم تفعيل خصم X% — coupon name 🎉") across all pages. The banner uses CSS variable `--coupon-banner-h` to push the navbar down. On the registration page, saved coupons auto-apply (priority over `isAutoApply` coupons). Landing pages can have a linked coupon code (`coupon_code` column) that auto-saves for visitors. Components: `CouponBanner.tsx` (persistent banner with dismiss), `CouponCatcher.tsx` (URL param capture), `couponStorage.ts` (localStorage utils with custom events). Admin landing page form includes coupon code field. **Coupon discounts are displayed on course/services pages**: When a coupon is saved in localStorage, `Services.tsx` and `CoursePage.tsx` show adjusted prices with strikethrough original prices and percentage badges. Admin coupon CRUD (`/admin/coupons`) persists to the database via API calls (`POST/PUT/DELETE /api/coupons`). Coupon type uses DB UUID string IDs. Admin form supports nameAr, nameEn, validFrom, isAutoApply fields.

### Marketing & Growth
- **Campaign Landing Pages** (`/l/:slug`): Admin-built marketing pages fully matching platform brand identity (sketch-card design, Cairo/Tajawal fonts, primary blue palette, SVG icons — no emojis). Includes hero sections with gradient backgrounds, countdown timers, configurable sections (features with auto-rotating SVG icons, testimonials with avatar initials and star ratings, stats on blue gradient, FAQ with expand/collapse, text, CTA), sticky header with logo, WhatsApp CTA, UTM tracking, full SEO (Open Graph, Twitter cards, JSON-LD, keywords meta), dark mode support, and view/conversion analytics. Landing pages support linked coupon codes for automatic visitor discount application. Admin visual builder at `/admin/landing-pages`. Schema: `shared/models/landingPage.ts`, routes: `server/routes/landingPages.ts`.
- **SEO-Optimized Guide Content**: 31 articles targeting high-volume Arabic keywords (e.g., "كيف أتعلم الإنجليزية من الصفر", "نصائح IELTS"). Seeded via `server/data/articles.json` + `server/data/seoArticles.json` through `server/utils/seedArticles.ts`.
- **Discovery Quiz Social Sharing**: Results page (`/discover/results/:id`) includes WhatsApp, Twitter/X, Facebook share buttons and copy-link with pre-filled Arabic text and visual mini result card showing score, level, and category breakdown.

### SEO
Comprehensive SEO with dual server/client architecture: server-side meta injection (bot detection, full `<head>` tags, JSON-LD schema with XSS-safe escaping) and content rendering for crawlers, dynamic XML sitemap, and client-side SEO utilities. Includes article, category, course, service, ebook, and landing page specific SEO.

### Performance Optimizations
- **Compression**: `compression` middleware (gzip, level 6) reduces transfer sizes ~70%
- **Image optimization**: WebP versions of all images with `<picture>` fallback to JPG
- **Font optimization**: Google Fonts load only needed weights (Tajawal 400/500/700, Cairo 400/600/700/800/900, Inter 400/500/600/700) with async loading via `media="print"` trick
- **Lazy sections**: Below-the-fold homepage sections use `LazySection` (IntersectionObserver) to defer rendering until visible
- **CSS code splitting**: `cssCodeSplit: true` in Vite config splits CSS per lazy-loaded route
- **Vendor chunking**: React, framer-motion, recharts, react-query, pdfjs-dist, lucide-react split into separate cached chunks
- **Deferred vendor loading**: `modulePreload: false` in Vite config prevents eager preloading of framer-motion (38KB gzip) and lucide-react (15KB gzip); they load only when lazy chunks need them
- **Zero framer-motion in critical path**: ContentProtection, Toast, ToastContainer, ErrorBoundary use CSS animations and inline SVGs instead of framer-motion/lucide-react
- **Static asset caching**: Hashed assets served with 1-year immutable cache; HTML has no-cache
- **CSP headers**: Full Content-Security-Policy via Helmet

### Security
`helmet` middleware with CSP for security headers, `compression` for response compression, `express-rate-limit` for API rate limiting, `requireAdminAuth` middleware, and robust form validation. Admin panel frontend auth (`AdminDashboardLayout.tsx`) verifies sessions server-side via `/api/admin/auth/me` before rendering — localStorage is used only as a post-verification cache, never as an auth source.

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
- Nodemailer (SMTP transport for Google Workspace)

## AI/LLM
- OpenAI (via Replit AI Integrations)
- Manus AI
- Tavily (inference.sh)
- FLUX (inference.sh)

## Data Visualization
- Recharts