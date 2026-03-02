# Overview

عربي مع إنجليزي (Arabic with English) is a pre-launch SaaS educational platform designed to teach English to Arabic speakers. It features a public-facing website for course browsing and registration, and an admin dashboard for platform management. The platform aims to provide a comprehensive learning experience for Arabic speakers learning English, leveraging modern web technologies.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend is a React + TypeScript Single Page Application built with Vite. It uses React Router DOM for routing, Framer Motion for animations, and Tailwind CSS for styling, with full RTL/LTR support. The application employs a component-based structure, uses React's Context API for state management, and implements a custom internationalization solution.

### Performance Optimizations
- **Code Splitting**: All pages except the Welcome landing page are lazy-loaded via `React.lazy()` with `Suspense` fallbacks, including all 22+ admin pages loaded from individual files (not barrel exports).
- **Vendor Chunking**: Vite build configured with `manualChunks` to split large vendor libraries (react, framer-motion, recharts, pdfjs-dist, @tanstack/react-query) into separate cacheable chunks.
- **Lazy PDF Loading**: `pdfjs-dist` is dynamically imported only when a PDF preview component mounts, keeping it out of the main bundle.
- **Memoization**: Heavy components (`Welcome.tsx`, `BusinessModel.tsx`) use `useMemo` for static data arrays and `useCallback` for event handlers to prevent unnecessary re-renders.

## Styling & Theming
The platform features a dual design identity, allowing users to switch between a "Premium" glassmorphism style and a "Sketch" hand-drawn style, both preserving the core brand color. It uses a defined color palette, Arabic and English typography, and supports dark/light mode. A mobile-first responsive design approach is utilized with Tailwind CSS breakpoints. A public `/design-system` page showcases the brand's visual identity, including logos, color palettes, typography, components, and contrast checker, with an admin editor for management. A dedicated `/design-system/marketing` page provides social media guidelines and content strategy.

## Backend Architecture
The backend is an Express.js + TypeScript API server.

## Database
PostgreSQL is used as the database, integrated with Drizzle ORM.

## Authentication
Replit Auth (OpenID Connect) handles authentication, supporting Google, GitHub, Apple, and email logins.

## Key Features

### Learning & Content Management
The platform supports course browsing, lesson progression (video, audio, text, quizzes), interactive exercises, tests, and conversation practice. An integrated dictionary is available. Admins have CRUD capabilities for courses and lessons. A "Course Display System" allows dynamic ordering and highlighting of courses on the welcome page. Interactive Previews system provides database-driven demos (vocabulary, conversation, games, quizzes) with admin management and audio pronunciation. A "Free Ebooks System" markets educational PDFs with previews, sample phrases, audio pronunciation, and a registration call-to-action.

### User Engagement
Features include a gamified points system, progress tracking, community functionalities, and achievement certifications.

### Marketing Management
A comprehensive marketing plan system at `/admin/marketing` with tabs for campaigns, platforms, Islamic events, viral ideas, budgets, KPIs, and tips. Includes content management, design management, and deliverables dashboard. Features multi-file upload (images + PDFs, up to 10 files per task) with drag-and-drop, thumbnail previews in task cards and deliverables. Data stored in `marketing_content` and `marketing_designs` tables with `fileUrls` (JSON text) columns. Protected by admin `marketing` permission.

### File Storage (Persistent Object Storage)
All file uploads (marketing files, payment proofs, course PDFs, ebook PDFs) use Replit's persistent Object Storage instead of local disk. Files are uploaded via multer memory storage, then saved to Object Storage using the GCS client. URLs are in the format `/objects/uploads/<category>_<timestamp>-<uuid>.<ext>` and served via `GET /objects/:path1/:path2`. Old `/uploads/` URLs still work via static file serving for backward compatibility. Integration files in `server/replit_integrations/object_storage/`.

### Email Management
A comprehensive email system allows creating customizable templates with dynamic variables, filtering recipients, configuring social links, including meeting/assessment links, and tracking email logs. It uses Resend for delivery.

### Dynamic Services
A dynamic service page system allows creation and management of service pages (`/services/{slug}`) with SEO control, feature lists, pricing, and icon customization, all managed via an admin panel. Active services are automatically included in the sitemap.

### Text-to-Speech Audio
Professional English pronunciation audio is provided using the Web Speech API, with automatic selection of high-quality voices and integration into various learning modules.

### Content Protection
A database-driven content protection system allows administrators to toggle features like right-click disabling, copy prevention, text selection blocking, screenshot prevention (with blurring and overlay), invisible watermarks, and print protection.

### Trainer Registration
A public multi-step application form for trainers is available at `/trainers`, with step-level validation and detailed information capture. An admin panel at `/admin/trainers` allows managing applications, searching, filtering, and status changes.

### CRM System
A built-in CRM system in the admin dashboard (`/admin/crm`) for managing student leads and relationships. Features include contact management with stages (lead, contacted, interested, trial, student, inactive), interaction logging (calls, WhatsApp, email, meetings, notes), reminder system with priorities, and a stats dashboard with pie chart for source distribution. Data stored in 3 tables: `crm_contacts`, `crm_interactions`, `crm_reminders`. Protected by admin `crm` permission. Auto-links all website forms (registration, contact, trainer applications) with duplicate prevention and UTM source tracking.

### UTM Analytics
A dedicated analytics page at `/admin/utm` for tracking visitor sources and marketing channel performance. Features include: source distribution pie chart, UTM tag detail breakdown, monthly growth area chart, stage-by-source stacked bar chart, and conversion rate table per source. Uses Recharts for data visualization. Data derived from CRM contacts with `utm:` prefixed tags. Protected by admin `crm` permission.

### Educational Guide System (الدليل الشامل)
A comprehensive educational articles/guide system at `/guide` for teaching English to Arabic speakers. Features include:
- **Public pages**: `/guide` (main listing with hero, categories bar, search, featured/all articles grid), `/guide/:slug` (individual article with smart content rendering), `/guide/category/:slug` (category filtered view)
- **Smart Content Renderer**: Parses special markdown markers (`:::type\n...\n:::`) to render interactive educational elements: example boxes, grammar rules, tips, warnings, styled tables, audio pronunciation (with Web Speech API), interactive quizzes with feedback, and exercises
- **Admin management**: `/admin/articles` (CRUD with smart editor toolbar for inserting educational elements), `/admin/article-categories` (category CRUD with icons and colors)
- **SEO**: Full meta tags, Open Graph, Schema.org JSON-LD structured data per article
- Database: 4 tables (`articles`, `article_categories`, `article_tags`, `article_tag_links`). Protected by admin `articles` permission.

### Conversion Optimization
Smart floating UI components, such as a session-dismissible Floating WhatsApp button and a scroll-triggered CTA bar with dynamic messaging, are implemented to optimize user engagement and registration. Both comparison and situations sections are database-driven with admin management at `/admin/welcome-content`, stored in `welcome_comparisons` and `welcome_situations` tables. Protected by `services` permission.

### Welcome Page Structure (9 sections)
The Welcome page (`src/pages/Welcome.tsx`) is organized into 9 consolidated sections:
1. **Hero** — Goals grid + CTA + promo banner
2. **لماذا نحن مختلفون (Why Us)** — Feature badge pills + comparison table (ours vs traditional)
3. **المقتطفات التفاعلية (Previews)** — InteractivePreviews component
4. **خدماتنا التعليمية (Services)** — Tabbed section (courses tab + dynamic services tab) with AnimatePresence transitions
5. **مواقف حياتية (Situations)** — Horizontal scroll carousel with scroll-snap, 280px-wide cards
6. **تعلم مجاناً (Free Learning)** — FreeEbooks component + 3 featured articles from `/api/articles/featured` linking to `/guide`
7. **ابدأ رحلتك (Start Journey)** — 3-step timeline + early bird benefits + trust signals row
8. **FAQ** — Accordion Q&A
9. **CTA النهائي + Footer**

### Built-in Analytics System
A comprehensive built-in analytics system (like Google Analytics, no external services) at `/admin/analytics` for tracking website visits and visitor behavior. Features include:
- **Automatic tracking**: `src/utils/analytics.ts` tracks every public page view on route change (skips `/admin/*`), sends session duration on page leave via `navigator.sendBeacon`
- **Session management**: Session ID in `sessionStorage`, new/returning visitor detection via `localStorage`
- **Dashboard tabs**: 5 tabs in one page — Overview, Conversion Funnel, Page Flow, Period Comparison, Visitor Behavior
- **Overview tab**: Total views, unique visitors, avg session duration, bounce rate, real-time active visitors (last 5 min), daily views area chart, top pages bar, device/browser/OS pie charts, referrer sources, hourly activity heatmap
- **Conversion Funnel tab**: 5-stage funnel (Visitors → Course Views → Registration Page → Actual Registration → Payment) with colored bars, conversion rates between stages, and overall conversion indicator
- **Page Flow tab**: Entry pages, exit pages, common page transitions (from → to with counts), avg pages per session
- **Period Comparison tab**: Current vs previous period metrics (views, visitors, duration, bounce rate, new/returning) with percentage change arrows, overlaid area chart comparing both periods
- **Visitor Behavior tab**: New vs returning visitor pie chart, behavior comparison (session duration, pages/session, bounce rate), top pages per visitor type, daily trend area chart
- **Time filters**: Today, this week, this month, last 3 months, all
- **Backend**: `POST /api/analytics/track` (public), `POST /api/analytics/duration` (public), `GET /api/analytics/dashboard` (admin), `GET /api/analytics/realtime` (admin), `GET /api/analytics/funnel` (admin), `GET /api/analytics/flow` (admin), `GET /api/analytics/compare` (admin), `GET /api/analytics/visitors` (admin) — all admin endpoints require `reports` permission
- **UA parsing**: Extracts device type (mobile/tablet/desktop), browser, and OS from user agent string
- Database: `page_views` table with session_id, path, referrer, user_agent, device_type, browser, os, language, screen_width, UTM params, duration, is_new_visitor. Funnel also queries `registrations` and `payments` tables. Protected by admin `reports` permission.

### AI Admin Assistant
An AI-powered assistant at `/admin/ai-assistant` helps platform administrators with data analysis, marketing ideas, student reply suggestions, and platform insights. Features include:
- **Chat interface**: Full conversation UI with streaming responses, markdown rendering, message history
- **Conversation persistence**: Conversations are saved to DB automatically, with sidebar listing all saved conversations. Users can resume, rename, or delete past conversations.
- **Quick actions**: Pre-built prompts for daily summary, registration analysis, sales analysis, marketing ideas, CRM status, growth tips
- **Context-aware**: Automatically gathers platform stats (registrations, payments, visitors, CRM data) and sends to AI for informed responses
- **Specialized endpoints**: `/api/admin/ai/chat` (streaming chat with auto-save), `/api/admin/ai/suggest-reply` (student reply suggestions), `/api/admin/ai/analyze` (data analysis), `/api/admin/ai/quick-insights` (quick platform insights)
- **Conversation management endpoints**: `GET/DELETE/PATCH /api/admin/ai/conversations/:id`, `GET /api/admin/ai/conversations`
- **Floating button**: Sparkles icon in bottom-left corner on all admin pages links to AI assistant
- **Model**: Uses OpenAI gpt-5-mini via Replit AI Integrations (no API key needed, billed to credits)
- Database: `conversations` table (with `admin_user_id`, `updated_at`) and `messages` table (with cascade delete). Protected by admin authentication (dashboard permission).

### Smart RTL/LTR Text Direction
An `isEnglishText()` helper in `GuideArticlePage.tsx` detects English vs Arabic text and applies `dir="ltr"` to English inline segments. All content block renderers (paragraphs, headings, list items, tables, audio, quiz, dialogue) use `dir="auto"` for proper bidirectional text rendering.

# External Dependencies

## Core Technologies
- React (v18.3.1)
- React DOM (v18.3.1)
- React Router DOM (v7.13.0)
- TypeScript (v5.5.4)

## UI & Styling
- Tailwind CSS (v3.4.17)
- Framer Motion (v11.5.4)
- Lucide React (v0.441.0)
- Autoprefixer
- PostCSS

## HTTP & API
- Axios (v1.13.5)

## Build Tools
- Vite (v5.2.0)
- @vitejs/plugin-react (v4.2.1)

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

## Data Visualization
- Recharts