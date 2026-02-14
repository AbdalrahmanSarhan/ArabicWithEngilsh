# Overview

عربي مع إنجليزي (Arabic with English) is a pre-launch SaaS educational platform designed to teach English to Arabic speakers. It provides a public-facing website with course browsing, registration, and an admin dashboard for management. The old authenticated user dashboard (Dashboard, Courses, Lessons, Exercises, Tests, Conversation, Dictionary, Progress, Community, Certificates, Payments, Points) has been removed. The platform focuses on the public website and admin panel only.

The application is a full-stack project utilizing:
- **Frontend**: React + TypeScript SPA with Vite, Framer Motion, Tailwind CSS, and RTL/LTR support.
- **Backend**: Express.js + TypeScript API server.
- **Database**: PostgreSQL with Drizzle ORM.
- **Authentication**: Replit Auth (OpenID Connect).

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

### Core Technologies
- **React 18** with TypeScript
- **Vite** for build and development
- **React Router DOM v7** for client-side routing
- **Framer Motion** for animations
- **Tailwind CSS** for styling
- **Lucide React** for iconography

### Application Structure
Component-based architecture with dedicated folders for pages, reusable components, and context providers. TypeScript types are centralized.

### State Management
Utilizes React's Context API for global state (e.g., LanguageContext, ThemeContext) and local state with React hooks.

### Routing Strategy
Client-side routing with React Router DOM, including public and authenticated routes, and a dashboard layout wrapper.

### Internationalization (i18n)
Custom `LanguageContext` for Arabic/English support, handling RTL/LTR direction, and bilingual content storage.

## Styling & Theming

### Design System
- **Color Palette**: Primary blue (#3498db), with distinct dark and light theme palettes.
- **Typography**: Arabic fonts (Tajawal, Cairo), English font (Inter).
- **Theme Switching**: Dark/light mode toggle with `localStorage` persistence.
- **Dual Design Identity**: Users can toggle between two visual styles via a Palette button in the navbar:
  - **Premium (default)**: Modern glassmorphism, rounded 16-20px borders, soft layered shadows, gradient backgrounds, backdrop blur effects.
  - **Sketch**: Hand-drawn style with sharp 4px borders, hard offset shadows (3px 3px 0), dot-grid paper background, no glassmorphism.
- Design identity preference persisted in `localStorage` via `data-design` attribute on HTML element.
- Both styles preserve the original blue brand identity (#3498db).

### Responsive Design
Mobile-first approach using Tailwind breakpoints, responsive layouts, and a collapsible sidebar. Fluid typography, spacing, and grids are implemented using CSS clamp() and custom utilities.

## Data Models

### Core Entities (TypeScript Interfaces)
Includes `Course`, `Lesson`, `Exercise`, `Payment`, and `User Data` to structure application information. Content types support video, audio, text, quizzes, and conversation scenarios.

## Authentication & Authorization
Currently uses Replit Auth (OpenID Connect) for authentication with Google, GitHub, Apple, and email login. JWT token-based authentication and role-based access control are part of the design.

## Features & Modules

### Learning Management
Includes course browsing, lesson progression (video, audio, text, quizzes), interactive exercises, comprehensive tests, and conversation practice. A dictionary with pronunciation and examples is also provided.

### User Engagement
Gamification through a points system, progress tracking with analytics, community features (leaderboards, challenges), and achievement certifications.

### Administration
Covers CRUD operations for courses and lessons, user management, and platform analytics.

### Course Display System
- **Show First 3**: Welcome page shows first 3 courses (by sortOrder), with "عرض المزيد" button to reveal remaining courses
- **Admin Sort Control**: Admin table has up/down arrows to reorder courses; first 3 are highlighted with "يظهر أولاً" labels
- **Sort Order API**: `PUT /api/courses/:id/sort-order` endpoint for efficient course reordering
- **Data Sync**: Courses sync from admin database to public website via `/api/courses/with-discounts` (ordered by sortOrder)

### Email Management System
Comprehensive email system with:
- **Email Templates**: Create and manage customizable email templates with dynamic variables ({{name}}, {{email}}, {{meetingLink}}, {{assessmentLink}})
- **Recipient Filtering**: Send emails to all registrants, paid users only, or pending users
- **Social Links**: Configure social media links (Facebook, Instagram, YouTube, WhatsApp, Telegram) for email footers
- **Meeting & Assessment Links**: Include custom links for meetings (Zoom, etc.) and level assessment tests
- **Email Logs**: Track all sent emails with status (sent/failed) and timestamps
- **Settings**: Configure sender name, reply-to address, and default links

Uses Resend integration for transactional email delivery. Protected by admin authentication and permission system.

### Payment System
Supports subscription plans, multiple payment methods (credit card, e-wallet, bank transfer, cash), and transaction tracking.

### Dynamic Services System
Fully dynamic service pages with:
- **Slug-based Routing**: Each service has a unique URL at `/services/{slug}`
- **Single Template**: One ServicePage component renders all services dynamically
- **SEO Control**: Each service has its own SEO title, description, keywords, and canonical URL
- **Admin Management**: Full CRUD operations from admin panel at `/admin/services`
- **Active/Inactive Toggle**: Services can be activated/deactivated without deletion
- **Auto Sitemap**: `/sitemap.xml` automatically includes only active services
- **404 Handling**: Non-existent or inactive services return 404 with noindex meta tag
- **Features List**: Each service can have multiple features displayed as checkmarks
- **Pricing Display**: Optional pricing section with currency support
- **Icon Customization**: Choose from Lucide icons with color options

Database table: `services` with fields for slug, multilingual content, SEO fields, features array, pricing, and status flags.

### Text-to-Speech Audio System
Professional English pronunciation audio using Web Speech API:
- **useTextToSpeech Hook**: Reusable hook with automatic best English voice selection (prefers Google/Microsoft voices)
- **SpeakButton Component**: Animated clickable audio button with active state feedback
- **Voice Priority**: Searches for highest quality voices (Google US English > UK Female > Microsoft > system defaults)
- **Coverage**: Audio buttons on FreeEbooks phrases, VocabDemo flashcards, ConvoDemo messages, GameDemo words, Dictionary words, Conversation scenario titles
- **Cleanup**: Cancels speech on component unmount, clears timeouts
- **Accessibility**: ARIA labels in Arabic, keyboard accessible, visual feedback during playback

### Free Ebooks System
Marketing feature on the homepage showcasing free educational PDF ebooks:
- **4 Ebooks**: Learn English in 4 Steps, At the Airport, At the Mall, At the Restaurant
- **Book Cards**: Attractive cards with gradient covers, icons, and descriptions
- **PDF Preview**: Modal shows actual first page of the PDF via embedded viewer
- **Content Samples**: Displays sample phrases from each book alongside PDF preview with audio pronunciation
- **Registration CTA**: Blurred remaining content with lock icon and "Register to get it free" call-to-action
- **Accessibility**: ESC to close, focus management, ARIA dialog attributes, keyboard navigation
- **Static Assets**: PDFs served from `public/ebooks/` directory

### Interactive Previews System
Database-driven interactive demo management with:
- **4 Demo Types**: Vocabulary flashcards (vocab), Conversation simulation (convo), Word matching game (game), Grammar quiz (quiz)
- **Audio Pronunciation**: All English words and phrases have clickable speak buttons
- **Admin CRUD**: Full create/read/update/delete from admin panel at `/admin/previews`
- **JSON Content Editor**: Edit demo content directly as JSON with validation and formatting
- **Active/Inactive Toggle**: Enable/disable demos without deletion
- **Sort Order**: Control display order of demos on the welcome page
- **RBAC Permission**: `previews` permission controls access to the admin page
- **Auto Seed**: Default 4 demos seeded on first startup
- **Public API**: `/api/previews` returns active demos ordered by sort order

Database table: `interactive_previews` with fields for demoType, labelAr/labelEn, icon, content (JSONB), isActive, sortOrder.

### Design System Page
Public visual identity guide at `/design-system` with database-backed settings:
- **Brand & Logo**: Light/dark logo previews with download assets (SVG, PNG 512/1024, WebP)
- **Light Colors**: Color palette swatches with click-to-copy hex values
- **Dark Colors**: Dark mode color tokens with brand blue comparison (#3498db vs #2968ed)
- **Typography**: Font families (Cairo, Tajawal, Inter) with weight samples
- **Components**: Border radii, shadows, and breakpoint references
- **Contrast Checker**: WCAG 2.1 compliant contrast ratio calculator with AA/AAA badges, live preview, and quick-pick color pairs
- **Backgrounds**: 8 brand patterns (gradients, dot grids, textures) with live previews and copy-CSS buttons
- **Do's & Don'ts**: Visual examples for correct/incorrect logo, color, and typography usage
- **Imagery Guidelines**: Photography style rules, color filter examples, and image selection guidelines
- **Admin Editor**: 4-tab editor at `/admin/design-system` with RBAC `designSystem` permission
- **Responsive**: Mobile-first with sticky nav, scroll-tracked active section highlighting

Database table: `design_system_settings` with JSON content field for all brand configuration.

### Marketing & Media Guide
Dedicated marketing design system page at `/design-system/marketing` with:
- **Social Media Dimensions**: Complete 2026 size guide for Instagram, Facebook, X/Twitter, LinkedIn, TikTok, YouTube, Snapchat with quick-reference table and copy-to-clipboard
- **Instagram Algorithm**: Top 3 ranking factors, content performance by format, algorithm-friendly design tips
- **Safe Zones**: Visual safe zone diagrams for Stories, Reels, TikTok, YouTube Shorts with buffer measurements
- **Content Strategy**: Brand consistency rules for color, typography, visual identity, bilingual content, CTAs, engagement hooks
- **Brand Post Templates**: 6 template structures (Educational, Carousel, Story/Reel, Quote, Before/After, Announcement) with aspect ratios
- **Marketing Do's & Don'ts**: Visual examples across 4 categories (brand usage, content design, typography, image quality)
- **Imagery Guidelines**: Photography style, color filters, image selection rules for marketing
- **Pre-Publish Checklist**: Interactive checklist for design quality, content, and platform optimization
- **Navigation**: Linked from main Design System page header via "Marketing & Media" button

### Content Protection System
Database-driven content protection with admin toggle controls:
- **Admin Page**: Full control panel at `/admin/content-protection` with RBAC `contentProtection` permission
- **9 Toggle Controls**: Right-click, copy, text selection, keyboard shortcuts, image drag, print, screenshot prevention, watermark, notice - each independently toggleable
- **Bulk Actions**: Enable all, disable all, restore defaults buttons
- **Custom Text**: Editable watermark text and notice message
- **Public API**: `/api/content-protection` returns active settings for frontend
- **Smart Handlers**: Event handlers use `settingsRef` for instant reactivity, exclude inputs/textareas/contenteditable
- **Print Protection**: CSS hides all content on print, shows copyright notice
- **Invisible Watermark**: Low-opacity diagonal text overlay with `pointer-events-none`
- **Screenshot Prevention**: Blurs entire page on tab switch/window blur, blocks PrintScreen key, shows protection overlay with shield icon and Arabic message

Database table: `content_protection_settings` with JSONB settings field.

### Conversion Optimization
Smart floating UI components to increase registration rates:
- **FloatingWhatsApp**: Green WhatsApp button (bottom-left, z-50) with auto-tooltip, pulse animation, session-dismissible, opens wa.me with configurable phone number and pre-filled message
- **ScrollTriggeredCTA**: Smart CTA bar (bottom, z-40) appears after 40% scroll, uses IntersectionObserver to track 11 data-section attributes on Welcome page and dynamically changes CTA text per section (e.g., "ابدأ رحلتك في تعلم الإنجليزية" near courses, "احصل على كتبك المجانية" near ebooks), session-dismissible, positioned above WhatsApp button

# External Dependencies

## Core Libraries
- **react** (v18.3.1)
- **react-dom** (v18.3.1)
- **react-router-dom** (v7.13.0)
- **typescript** (v5.5.4)

## UI & Styling
- **tailwindcss** (v3.4.17)
- **framer-motion** (v11.5.4)
- **lucide-react** (v0.441.0)
- **autoprefixer**
- **postcss**

## HTTP & API Integration
- **axios** (v1.13.5)

## Build & Development Tools
- **vite** (v5.2.0)
- **@vitejs/plugin-react** (v4.2.1)
- **eslint**
- **@typescript-eslint/eslint-plugin**
- **@typescript-eslint/parser**

## Backend & Database
- **Express.js** (for API server)
- **PostgreSQL** (with Drizzle ORM)

## Authentication
- **Replit Auth** (OpenID Connect)

## Email Service
- **Resend** (transactional email delivery)