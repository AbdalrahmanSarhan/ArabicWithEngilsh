# Overview
عربي مع إنجليزي (Arabic with English) is a pre-launch SaaS educational platform designed to teach English to Arabic speakers. It offers a public website for course access and an administrative dashboard for platform management. The project's vision is to provide a comprehensive, engaging learning experience through interactive content, gamification, community features, and robust tools for content, marketing, and user management.

# User Preferences
Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
A React + TypeScript SPA built with Vite, utilizing React Router DOM, Framer Motion, and Tailwind CSS, supporting full RTL/LTR. It features a component-based structure, Context API for state management, a custom internationalization solution, and performance optimizations. The platform supports dual design identities ("Premium" glassmorphism and "Sketch" hand-drawn), dark/light modes, and a mobile-first responsive design.

## Backend
An Express.js + TypeScript API server.

## Database
PostgreSQL is used with Drizzle ORM.

## Authentication
Replit Auth (OpenID Connect) provides authentication for Google, GitHub, Apple, and email logins.

## Key Features

### Learning & Content
The platform supports course browsing, multi-format lessons (video, audio, text, quizzes), interactive exercises, tests, conversation practice, an integrated dictionary, and a "Free Ebooks System." Content is managed via an admin panel that allows dynamic course ordering and interactive previews. Rich article pages (`/guide`) use custom `:::block` syntax for interactive elements.

### User Engagement
Includes a gamified points system, progress tracking, community features, achievement certifications, a multi-step discovery quiz (`/discover`) for personalized recommendations, and an interactive "72 Hours in London" adventure (`/adventure`). The adventure features 7 realistic London scenarios (airport, taxi, hotel, restaurant, emergency, shopping, café), where users choose English responses, receive feedback with Arabic translations, and learn phrases per scenario. After completing all scenarios, users provide name/email for lead capture and receive a survival score with course recommendations. Scoring is validated server-side. Admin can manage scenarios and view participation stats at `/admin/adventure`. DB tables: `adventure_scenarios`, `adventure_results`. The adventure has an immersive full-bleed intro page with hero image, cinematic travel transitions, a virtual guide "Sarah" (سارة) with AI-generated voice via OpenAI TTS (`/api/adventure/tts` with MD5-based file caching, rate limiting 15 req/min/IP, max 100 cached files with LRU eviction). Real ambient WAV sounds per location (`public/sounds/adventure/`). Pre-generated voice files in `public/sounds/adventure/voice/`.

### Admin Management
Comprehensive admin tools manage discovery quiz questions, recommendation settings, marketing campaigns, CRM, and automated messaging. A smart recommendation engine uses configurable scoring weights and provides learning paths. An automated messaging system offers a Unified Inbox, keyword-based auto-replies, templates, and statistics. Registration flow settings are dynamic.

### Automated Email Systems
An automated email reminder system follows up with users who do not complete registration. Official email addresses support multi-provider sending (Resend and Google Workspace SMTP) with sender management and category-specific assignments. Admins can compose and send direct emails with enhanced logging.

### File Storage & Email Management
File uploads use Replit's persistent Object Storage. The email system allows customizable templates, recipient filtering, and tracking.

### Admin Notifications
A centralized notification system supports Telegram, WhatsApp, and email channels, configurable via admin settings for various event types.

### Payment System
Supports multiple payment methods: CliQ (manual with receipt upload), E-Wallet (manual), Bank Transfer (WhatsApp-based), and **PayPal (direct online payment)**. PayPal integration uses `@paypal/paypal-server-sdk` with the PayPal Web SDK v6. Flow: user selects PayPal → SDK loads → creates order via `/api/paypal/order` → redirects to PayPal → captures via `/api/paypal/order/:orderID/capture` → auto-creates registration + payment record with `status: "completed"`. Server-side code in `server/paypal.ts`; routes registered in `server/index.ts`. Requires `PAYPAL_CLIENT_ID` and `PAYPAL_CLIENT_SECRET` env vars. `PAYPAL_MODE=live` for production PayPal, otherwise sandbox. Client token generation uses direct PayPal OAuth API call (`/v1/oauth2/token` with `response_type=client_token`). CSP headers in `server/index.ts` include PayPal domains for `script-src` and `frame-src`. Frontend has error handling with retry button and 15s timeout for SDK loading. Payment validation in `server/utils/validation.ts` accepts `paypal` as a valid method and includes `transactionId` field.

### Pricing System
Admins can set a platform display price (`adminPrice`) for any course, which overrides the instructor's price and is used for all calculations, discounts, and displays. A `pricing_type` field (`duration-based` or `one-time`) determines course payment structure, affecting display logic and registration flow. Course cards in registration Step 3 display discount badges ("خصم X%"), strikethrough original prices above discounted prices, and use `line-clamp-2` for descriptions. Grid layout is 2 columns on mobile, 3 on desktop. For assessment-only mode, coupons apply to the assessment fee (not courseBasePrice which is 0).

### Assessment-Only Registration Path
Students who want an assessment session without committing to a full course can register via the "assessment only" path. When `wantsAssessment=true` and `trainerPreference='now'` without selecting a courseType, the flow skips the plan/friends step (Step 4) and goes directly to payment (Step 5) with only the assessment fee. The pricing summary shows a dedicated "جلسة تقييم المستوى" line item. Registration is saved with `registrationPath: "assessment_only"` and `durationMonths: 0`. The success page displays assessment-specific next steps. A blue info banner on the course selection step informs students they can proceed without choosing a course. Key file: `src/pages/Register.tsx`.

### Assessment Direct Link (Shareable Shortcut)
A shareable URL `/register?path=assessment` provides a condensed 2-step registration flow for assessment-only sessions: (1) contact info, (2) payment. The `assessmentDirectMode` flag auto-sets `wantsAssessment=true`, `assessmentChoice="assessment_only"`, `trainerPreference="now"` and bypasses all intermediate steps (level, dream, course, plan). Custom step titles show "احجز جلسة تحديد مستوى" instead of the normal registration header. The prefill useEffect is guarded to prevent step-advancement conflicts. Works with smart currency system and coupon system.

### Dynamic Content & Settings
A dynamic service page system enables SEO-friendly content. Database-driven site settings control CTAs, social media links, contact info, and registration parameters.

### Content Protection
A database-driven system with 16 admin-controllable toggles for browser, bot/scraper, and advanced server/browser protection, including watermarking.

### Admin & AI Tools
Admin panels for trainer, guide, and feedback management. An AI-powered assistant provides data analysis, content generation, student management, Manus AI integration, web search (Tavily), and image generation (FLUX), utilizing OpenAI's gpt-5-mini.

### Analytics
A comprehensive, built-in analytics system tracks website visits and visitor behavior without external services.

### Smart Currency System
Auto-detects each visitor's country and displays prices in their local currency. Supports 69 currencies across 80+ countries (all Arab nations, Europe, Americas, Asia Pacific, Africa, Central Asia). Detection uses a 3-tier strategy: (1) IP geolocation via `/api/geo-currency` endpoint using ip-api.com with 24h server-side caching, (2) browser locale fallback via `localeToCurrency` map, (3) manual override via navbar dropdown saved to localStorage. Registration page auto-updates currency when user selects their country dial code. Base prices stored in USD; conversion is display-only using admin-managed exchange rates. The `exchange_rates` table stores currencies with `rate_to_usd` field, auto-seeded on first run with migration logic to add new currencies to existing databases. `CurrencyContext` provides `formatPrice(usdAmount)` for all price displays. Smart rounding: high-value currencies (LBP, IQD, VND, KRW, IDR, etc.) round to nearest 100; medium currencies (EGP, TRY, INR, JPY, etc.) round to whole numbers; standard currencies show 2 decimals. Admin CRUD at `/admin/exchange-rates` manages rates, activation, and sort order with `requirePermission('settings')`. Key files: `shared/models/exchangeRate.ts`, `server/routes/exchangeRates.ts`, `src/context/CurrencyContext.tsx`, `src/pages/admin/pages/ExchangeRates.tsx`.

### Smart Coupon & Promotions System
URL-based coupon capture and landing page-linked coupons automatically apply discounts. Coupons are saved to localStorage, displayed in a persistent banner, and auto-applied on the registration page. Course/services pages display adjusted prices with strikethrough originals. Admin CRUD for coupons includes `showInRegister` toggle and `descriptionAr` field. A public `/api/coupons/available` endpoint returns active, valid, browsable coupons. The payment step in registration shows a Careem/Talabat-style "العروض المتاحة" expandable drawer where users can browse and one-tap apply available promotions. The main coupons listing endpoint (`/api/coupons`) is admin-only.

**Coupon Analytics**: The `coupon_events` table tracks `banner_view`, `banner_click`, `code_applied`, and `code_copied` events with session-based deduplication. `trackCouponEvent()` in `couponStorage.ts` sends events via `sendBeacon` for reliability. The admin Coupons page has a "التحليلات" tab (`CouponAnalytics.tsx`) showing: summary stats (impressions, applications, registrations, revenue), daily performance charts (Recharts), per-coupon conversion rate table, top converters ranking, and revenue bar chart. The `/api/coupons/analytics` endpoint aggregates events + registration data with configurable period (7/14/30/60/90 days). Key files: `shared/models/couponEvent.ts`, `src/pages/admin/pages/CouponAnalytics.tsx`.

### Marketing & Growth
Campaign landing pages (`/l/:slug`) are admin-built, SEO-optimized, and branded marketing pages with configurable sections and UTM tracking. SEO-optimized guide content (31 articles) targets high-volume Arabic keywords. Discovery Quiz results pages include social sharing options.

### SEO
Comprehensive SEO features include server-side meta injection, dynamic XML sitemaps, client-side SEO utilities, and specific SEO for articles, categories, courses, services, ebooks, and landing pages.

### Performance Optimizations
Optimizations include gzip compression, WebP image optimization with fallbacks, font optimization (Google Fonts with async loading), lazy loading of below-the-fold sections, CSS code splitting, vendor chunking, deferred vendor loading, zero framer-motion in the critical path, static asset caching, and CSP headers.

### Security
Security measures include `helmet` for security headers, `compression`, `express-rate-limit`, `requireAdminAuth` middleware, and robust form validation. Admin dashboard authentication verifies sessions server-side.

# Multi-Adventure CMS

The platform supports a dynamic multi-adventure system. Adventures are stored in the `adventures` table and rendered both publicly and via admin CRUD.

- **Public routes**: `/adventure` (default adventure) and `/adventure/:slug` (specific adventure).
- **Default adventure**: "London 72h" (slug `london-72h`) is auto-seeded with all hero text, dialogues, scenarios, images, and SEO.
- **Admin route**: `/admin/adventure` — list view with cards, "create new", and a detail view with 4 tabs:
  - **المحتوى والإعدادات**: full form to edit hero, boarding pass codes, guide, all dialogues (intro, per-scenario, correct/wrong reactions, lead-capture), UI texts, SEO, CRM tags.
  - **السيناريوهات**: scenarios scoped to the selected adventure with full CRUD (image, time label, options, learned phrases, skills).
  - **الإحصائيات**: per-adventure analytics (started/completed/conversion).
  - **النتائج**: per-adventure leads & scores.
- **API**:
  - Public: `GET /api/adventure/config[/:slug]` returns adventure + scenarios.
  - Public: `POST /api/adventure/start|check|submit` accept `adventureId`/`slug`.
  - Admin: `/api/admin/adventures` (CRUD) + `/api/admin/adventure/scenarios|stats|results?adventureId=`.
- **Database**: `adventures` table + `adventureId` FK on `adventure_scenarios`, `adventure_starts`, `adventure_results`. Scenarios also store `imageUrl` and `timeLabel`.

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
- Nodemailer (for Google Workspace SMTP)

## AI/LLM
- OpenAI (via Replit AI Integrations)
- Manus AI
- Tavily (inference.sh)
- FLUX (inference.sh)

## Data Visualization
- Recharts