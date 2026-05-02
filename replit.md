# Overview
عربي مع إنجليزي (Arabic with English) is a pre-launch SaaS educational platform focused on teaching English to Arabic speakers. It provides a public website for course access and an administrative dashboard for platform management. The project aims to deliver a comprehensive, engaging learning experience through interactive content, gamification, community features, and robust content, marketing, and user management tools, with the ambition of becoming a leading educational platform for Arabic speakers learning English.

# User Preferences
Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend
A React + TypeScript SPA built with Vite, using React Router DOM, Framer Motion, and Tailwind CSS. It supports full RTL/LTR, features a component-based structure, Context API for state management, a custom internationalization solution, and performance optimizations. The platform offers dual design identities ("Premium" glassmorphism and "Sketch" hand-drawn), dark/light modes, and a mobile-first responsive design.

## Backend
An Express.js + TypeScript API server.

## Database
PostgreSQL with Drizzle ORM.

## Authentication
Replit Auth (OpenID Connect) for Google, GitHub, Apple, and email logins.

## Key Features

### Learning & Content
The platform offers course browsing, multi-format lessons (video, audio, text, quizzes), interactive exercises, tests, conversation practice, an integrated dictionary, and a "Free Ebooks System." An admin panel allows dynamic course ordering and interactive previews. Rich article pages use custom `:::block` syntax for interactive elements.

### Student Learning Dashboard
A unified `/dashboard` for students with passwordless email-OTP login (`/login`) sent via Resend. After verifying the code, a secure server-side session is opened. The dashboard auto-links the student to their existing Discovery + Adventure + Registration data by email and renders: a welcome card with XP, streak counter, and level progress bar; an onboarding banner for incomplete profiles; a 6-skill radar compass (vocabulary, grammar, listening, conversation, reading, writing) computed from Discovery level + Adventure performance; a journey map with current/next station; three rotating daily quests with XP rewards (deterministic per email + day); a Word of the Day card with browser TTS pronunciation and a "save to my dictionary" button; a "continue from where you left off" panel; an achievements wall (unlocked + locked badges derived from XP, streak, and milestones); a passport preview with adventure stamps; smart picks (course/ebook/article recommendations weighted by goal, level, and weakest skill); and a floating AI mentor "ساعد" that uses the existing AI service with the student's context to answer questions in Arabic. Both Sketch and Premium themes are fully supported. Backed by `student_otps` and `student_profiles` tables with auto-migrations.

### User Engagement
Includes a gamified points system, progress tracking, community features, achievement certifications, a multi-step discovery quiz for personalized recommendations, and an interactive "72 Hours in London" adventure. This adventure features realistic scenarios where users choose English responses, receive feedback with Arabic translations, and learn phrases. Upon completion, users get a survival score, course recommendations, and lead capture. The multi-adventure system supports any number of adventures via slug routing, with an immersive intro, cinematic transitions, and a virtual guide with AI-generated voice. Smart CMS integration allows adventures to recommend courses, ebooks, and articles based on user performance and apply discounts. The adventure UI is fully immersive: each scenario shows a full-bleed location photo with a Ken Burns animation, a time-of-day color overlay derived from the scenario hour (dawn / morning / midday / sunset / night), a glassy trip-status HUD pill (city · day · period · time · weather), and per-option pronunciation speaker buttons. Travel between scenarios shows a cinematic transition with an animated transport icon (taxi / tube / on foot) along a route line plus an Arabic transport chip and ETA.

### Admin Management
Comprehensive admin tools manage discovery quiz questions, recommendation settings, marketing campaigns, CRM, and automated messaging. A smart recommendation engine uses configurable scoring weights. An automated messaging system provides a Unified Inbox, keyword-based auto-replies, templates, and statistics. Registration flow settings are dynamic.

### Automated Email Systems
An automated email reminder system targets incomplete registrations. Official email addresses support multi-provider sending (Resend and Google Workspace SMTP) with sender management and category-specific assignments. Admins can compose and send direct emails with enhanced logging.

### File Storage & Admin Notifications
File uploads use Replit's persistent Object Storage. A centralized notification system supports Telegram, WhatsApp, and email channels, configurable for various event types.

### Payment System
Supports multiple payment methods: CliQ (manual), E-Wallet (manual), Bank Transfer (WhatsApp-based), and direct online PayPal integration. PayPal uses `@paypal/paypal-server-sdk` and the PayPal Web SDK v6 for order creation and capture.

### Pricing System
Admins can set a platform display price for courses, overriding instructor prices for all calculations and displays. A `pricing_type` field (`duration-based` or `one-time`) determines course payment structure. The system supports assessment-only registration paths and a direct assessment link with a condensed 2-step flow.

### Dynamic Content & Settings
A dynamic service page system enables SEO-friendly content. Database-driven site settings control CTAs, social media links, contact info, and registration parameters.

### Content Protection & Security
A database-driven system offers 16 admin-controllable toggles for browser, bot/scraper, and advanced server/browser protection, including watermarking. Security measures include `helmet` for security headers, `compression`, `express-rate-limit`, `requireAdminAuth` middleware, and robust form validation.

### Admin & AI Tools
Admin panels for trainer, guide, and feedback management. An AI-powered assistant provides data analysis, content generation, student management, Manus AI integration, web search (Tavily), and image generation (FLUX), utilizing OpenAI's gpt-5-mini.

### Analytics
A comprehensive, built-in analytics system tracks website visits and visitor behavior without external services.

### Smart Currency System
Auto-detects visitor country and displays prices in local currency (69 currencies across 80+ countries). Detection uses IP geolocation (ip-api.com), browser locale, and manual override. Base prices are in USD, with display conversion based on admin-managed exchange rates. Smart rounding rules apply based on currency value.

### Smart Coupon & Promotions System
Supports URL-based coupon capture and landing page-linked coupons, saved to localStorage, displayed in a persistent banner, and auto-applied on the registration page. Admins manage coupons with `showInRegister` toggle and `descriptionAr`. A public endpoint lists available, valid coupons. The payment step includes an expandable drawer for browsing and applying promotions. Coupon analytics track events like banner views, clicks, applications, and copies, with admin dashboards for summary stats, daily performance, conversion rates, and revenue.

### Marketing & Growth & SEO
Admin-built, SEO-optimized campaign landing pages with configurable sections and UTM tracking. SEO-optimized guide content targets high-volume Arabic keywords. Discovery Quiz results pages include social sharing options. Comprehensive SEO features include server-side meta injection, dynamic XML sitemaps, client-side SEO utilities, and specific SEO for various content types.

### Performance Optimizations
Includes gzip compression, WebP image optimization, font optimization, lazy loading, CSS code splitting, vendor chunking, deferred vendor loading, zero framer-motion in critical path, static asset caching, and CSP headers.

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

## Payment Gateway
- PayPal (`@paypal/paypal-server-sdk`)

## Geolocation
- ip-api.com

## Data Visualization
- Recharts