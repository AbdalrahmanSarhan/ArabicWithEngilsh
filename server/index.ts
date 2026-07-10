import express from "express";
import compression from "compression";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerRegistrationRoutes } from "./routes/registrations";
import { registerCourseRoutes } from "./routes/courses";
import { registerCenterRoutes } from "./routes/centers";
import { registerCenterAuthRoutes } from "./routes/centerAuth";
import { registerTrainerAuthRoutes } from "./routes/trainerAuth";
import { registerCouponRoutes } from "./routes/coupons";
import { registerPaymentRoutes } from "./routes/payments";
import { registerAdminRoutes } from "./routes/admin";
import { registerUserRoutes } from "./routes/users";
import { registerUploadRoutes } from "./routes/upload";
import { registerPaymentSettingsRoutes } from "./routes/paymentSettings";
import { registerAdminAuthRoutes } from "./routes/adminAuth";
import emailRoutes from "./routes/emails";
import { registerServiceRoutes } from "./routes/services";
import { registerPreviewRoutes } from "./routes/previews";
import { registerGlobalDiscountRoutes } from "./routes/globalDiscounts";
import { registerEbookRoutes } from "./routes/ebooks";
import { registerDesignSystemRoutes } from "./routes/designSystem";
import { registerContentProtectionRoutes } from "./routes/contentProtection";
import { registerContactRoutes } from "./routes/contact";
import { registerTrainerApplicationRoutes } from "./routes/trainerApplications";
import { registerTrainerRoutes } from "./routes/trainers";
import { registerMarketplaceRoutes } from "./routes/marketplace";
import { registerMarketingRoutes } from "./routes/marketing";
import { registerCrmRoutes } from "./routes/crm";
import { registerArticleRoutes } from "./routes/articles";
import { registerWelcomeContentRoutes } from "./routes/welcomeContent";
import { registerAnalyticsRoutes } from "./routes/analytics";
import { registerAIAssistantRoutes } from "./routes/aiAssistant";
import { registerFeedbackRoutes } from "./routes/feedback";
import { registerDiscoveryRoutes } from "./routes/discovery";
import { registerSiteSettingsRoutes } from "./routes/siteSettings";
import { registerSitemapRoutes } from "./routes/sitemap";
import { registerMessagingRoutes } from "./routes/messaging";
import { registerLandingPageRoutes } from "./routes/landingPages";
import { registerExchangeRateRoutes } from "./routes/exchangeRates";
import { registerAdventureRoutes } from "./routes/adventure";
import { registerStudentAuthRoutes } from "./routes/studentAuth";
import { registerStudentDashboardRoutes } from "./routes/studentDashboard";
import { registerObjectStorageRoutes } from "./replit_integrations/object_storage";
import { createPaypalOrder, capturePaypalOrder, loadPaypalDefault } from "./paypal";
import path from "path";
import { fileURLToPath } from "url";
import { seedDefaultAdmin } from "./utils/seedAdmin";
import { seedAllData } from "./utils/seedData";
import { updateEmailTemplatesDesign } from "./utils/updateEmailTemplates";
import { processIncompleteRegistrations } from "./utils/emailService";
import { botProtectionMiddleware, getProtectionSettings } from "./middleware/botProtection";
import { isBot, resolvePageMeta, injectMetaIntoHtml } from "./seoMeta";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const PORT = parseInt(process.env.PORT || (isProduction ? "5000" : "3001"), 10);

app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false,
  crossOriginOpenerPolicy: false,
  crossOriginResourcePolicy: false,
  xFrameOptions: false,
}));
app.use(cors({
  origin: (_origin, callback) => {
    callback(null, true);
  },
  credentials: true,
}));
app.use(express.json());

// Private / app-only surfaces that must never be indexed. Note the singular
// /center and /trainer (dashboards) are private, while the plural /centers and
// /trainers marketplace listings are public and intentionally excluded here.
const NOINDEX_PREFIXES = [
  "/admin",
  "/api",
  "/dashboard",
  "/login",
  "/passport",
  "/center",
  "/trainer",
  "/discover",
  "/adventure",
];

app.use(async (req, res, next) => {
  // Only block indexing on admin, API, and private app surfaces; public
  // marketing/marketplace pages must be crawlable.
  // AI-bot opt-out is handled in /public/robots.txt via per-bot Disallow rules.
  const p = req.path;
  const isPrivate = NOINDEX_PREFIXES.some((prefix) => p === prefix || p.startsWith(prefix + "/"));
  if (isPrivate) {
    res.setHeader("X-Robots-Tag", "noindex, nofollow");
  } else {
    res.setHeader("X-Robots-Tag", "index, follow, max-image-preview:large, max-snippet:-1");
  }
  res.setHeader("Permissions-Policy", "interest-cohort=()");
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-XSS-Protection", "1; mode=block");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");

  try {
    const settings = await getProtectionSettings();

    if (settings.enableCSP) {
      const cspDirectives = [
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.paypal.com https://www.sandbox.paypal.com https://*.paypal.com https://*.paypalobjects.com",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "font-src 'self' https://fonts.gstatic.com",
        "img-src 'self' data: blob: https: http:",
        "connect-src 'self' https: wss:",
        "media-src 'self' blob: https:",
        "frame-src 'self' https://www.paypal.com https://www.sandbox.paypal.com https://*.paypal.com",
        settings.blockIframeEmbed ? "frame-ancestors 'none'" : "frame-ancestors 'self'",
        "object-src 'none'",
        "base-uri 'self'",
      ];
      res.setHeader("Content-Security-Policy", cspDirectives.join("; "));
    }

    if (settings.blockIframeEmbed) {
      res.setHeader("X-Frame-Options", "DENY");
    }

    if (settings.blockCrossOriginAccess) {
      res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
      res.setHeader("Cross-Origin-Resource-Policy", "same-origin");
    }
  } catch {}

  next();
});

app.use(compression({
  level: 6,
  threshold: 1024,
  filter: (req, res) => {
    if (req.headers['x-no-compression']) return false;
    return compression.filter(req, res);
  }
}));

app.use(botProtectionMiddleware);

const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 2000,
  message: { message: 'طلبات كثيرة جداً، يرجى المحاولة لاحقاً' },
  standardHeaders: true,
  legacyHeaders: false,
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  message: { message: 'محاولات تسجيل دخول كثيرة، يرجى المحاولة لاحقاً' },
  standardHeaders: true,
  legacyHeaders: false,
});

const formLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { message: 'طلبات كثيرة جداً، يرجى المحاولة لاحقاً' },
  standardHeaders: true,
  legacyHeaders: false,
});

async function setupRoutes() {
  // Setup authentication (must be before other routes)
  await setupAuth(app);
  registerAuthRoutes(app);

  app.use('/api/admin/auth', authLimiter);
  app.use('/api/center/auth/login', authLimiter);
  app.use('/api/contact', formLimiter);
  app.use('/api/feedback', formLimiter);
  app.use('/api/discovery', formLimiter);
  app.use('/api/', generalLimiter);

  // API routes
  registerRegistrationRoutes(app);
  registerGlobalDiscountRoutes(app);
  registerCourseRoutes(app);
  registerCenterRoutes(app);
  registerCenterAuthRoutes(app);
  registerCouponRoutes(app);
  registerPaymentRoutes(app);
  registerAdminRoutes(app);
  registerUserRoutes(app);
  registerUploadRoutes(app);
  registerPaymentSettingsRoutes(app);
  registerAdminAuthRoutes(app);
  app.use('/api/emails', emailRoutes);
  registerServiceRoutes(app);
  registerPreviewRoutes(app);
  registerEbookRoutes(app);
  registerDesignSystemRoutes(app);
  registerContentProtectionRoutes(app);
  registerContactRoutes(app);
  registerTrainerApplicationRoutes(app);
  registerTrainerRoutes(app);
  registerTrainerAuthRoutes(app);
  registerMarketplaceRoutes(app);
  registerMarketingRoutes(app);
  registerCrmRoutes(app);
  registerArticleRoutes(app);
  registerWelcomeContentRoutes(app);
  registerAnalyticsRoutes(app);
  registerAIAssistantRoutes(app);
  registerFeedbackRoutes(app);
  registerDiscoveryRoutes(app);
  registerSiteSettingsRoutes(app);
  registerSitemapRoutes(app);
  registerMessagingRoutes(app);
  registerLandingPageRoutes(app);
  registerExchangeRateRoutes(app);
  registerAdventureRoutes(app);
  registerStudentAuthRoutes(app);
  registerStudentDashboardRoutes(app);
  registerObjectStorageRoutes(app);

  app.get("/api/paypal/setup", async (req, res) => {
    await loadPaypalDefault(req, res);
  });
  app.post("/api/paypal/order", async (req, res) => {
    await createPaypalOrder(req, res);
  });
  app.post("/api/paypal/order/:orderID/capture", async (req, res) => {
    await capturePaypalOrder(req, res);
  });

  // Serve static files in production
  if (isProduction) {
    app.use('/assets', express.static(path.join(__dirname, "../dist/assets"), {
      maxAge: '1y',
      immutable: true
    }));
    app.use(express.static(path.join(__dirname, "../dist"), {
      maxAge: 0,
      setHeaders: (res, filePath) => {
        if (filePath.endsWith('.html')) {
          res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
      }
    }));
    
    let cachedHtml: string | null = null;
    const indexPath = path.join(__dirname, "../dist/index.html");
    
    app.use(async (req, res, _next) => {
      if (req.path.startsWith("/api/")) {
        return res.status(404).json({ message: "API endpoint not found" });
      }
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

      if (isBot(req.headers['user-agent'])) {
        try {
          if (!cachedHtml) {
            cachedHtml = fs.readFileSync(indexPath, 'utf-8');
          }
          const meta = await resolvePageMeta(req.path);
          const injectedHtml = injectMetaIntoHtml(cachedHtml, meta);
          return res.type('html').send(injectedHtml);
        } catch (err) {
          console.error("SEO meta injection error:", err);
        }
      }

      res.sendFile(indexPath);
    });
  }
}

async function runDatabaseMigrations() {
  const { pool } = await import("./db");
  try {
    await pool.query(`
      ALTER TABLE IF EXISTS discovery_submissions 
        ADD COLUMN IF NOT EXISTS admin_notes TEXT,
        ADD COLUMN IF NOT EXISTS follow_up_status VARCHAR(50) DEFAULT 'new';
    `);
    await pool.query(`
      ALTER TABLE IF EXISTS registrations
        ADD COLUMN IF NOT EXISTS reminder_sent_at TIMESTAMP,
        ADD COLUMN IF NOT EXISTS center_lead_status VARCHAR(20);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS email_senders (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        label VARCHAR(100),
        is_default BOOLEAN DEFAULT false,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS email_category_senders (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        category VARCHAR(50) NOT NULL UNIQUE,
        sender_id VARCHAR(255),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      ALTER TABLE IF EXISTS email_senders
        ADD COLUMN IF NOT EXISTS provider VARCHAR(50) DEFAULT 'resend',
        ADD COLUMN IF NOT EXISTS smtp_host VARCHAR(255),
        ADD COLUMN IF NOT EXISTS smtp_port INTEGER,
        ADD COLUMN IF NOT EXISTS smtp_user VARCHAR(255),
        ADD COLUMN IF NOT EXISTS smtp_pass TEXT;
    `);
    await pool.query(`
      ALTER TABLE IF EXISTS email_logs
        ADD COLUMN IF NOT EXISTS sender_email VARCHAR(255),
        ADD COLUMN IF NOT EXISTS sender_name VARCHAR(255),
        ADD COLUMN IF NOT EXISTS body_html TEXT;
    `);
    await pool.query(`
      ALTER TABLE IF EXISTS courses
        ADD COLUMN IF NOT EXISTS admin_price INTEGER;
    `);
    await pool.query(`
      ALTER TABLE IF EXISTS landing_pages
        ADD COLUMN IF NOT EXISTS coupon_code VARCHAR(50);
    `);
    await pool.query(`
      ALTER TABLE IF EXISTS coupons
        ADD COLUMN IF NOT EXISTS show_in_register BOOLEAN DEFAULT false,
        ADD COLUMN IF NOT EXISTS description_ar VARCHAR(500);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS exchange_rates (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        currency_code VARCHAR(10) NOT NULL UNIQUE,
        currency_name_ar VARCHAR(100) NOT NULL,
        currency_name_en VARCHAR(100) NOT NULL,
        symbol VARCHAR(10) NOT NULL,
        rate_to_usd REAL NOT NULL DEFAULT 1,
        flag VARCHAR(10),
        dial_code VARCHAR(10),
        is_active BOOLEAN DEFAULT true,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS coupon_events (
        id SERIAL PRIMARY KEY,
        coupon_code VARCHAR(50) NOT NULL,
        event_type VARCHAR(30) NOT NULL,
        session_id VARCHAR(100),
        page VARCHAR(500),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      CREATE INDEX IF NOT EXISTS idx_coupon_events_code ON coupon_events(coupon_code);
      CREATE INDEX IF NOT EXISTS idx_coupon_events_created_at ON coupon_events(created_at);
      CREATE INDEX IF NOT EXISTS idx_coupon_events_type ON coupon_events(event_type);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS adventures (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        slug VARCHAR(100) NOT NULL UNIQUE,
        title_ar VARCHAR(255) NOT NULL,
        title_en VARCHAR(255) NOT NULL,
        hero_badge_ar VARCHAR(100) NOT NULL DEFAULT 'مغامرة تعلم تفاعلية',
        hero_title_ar VARCHAR(255) NOT NULL,
        hero_subtitle_ar TEXT NOT NULL,
        hero_image VARCHAR(500) NOT NULL,
        hero_image_alt VARCHAR(255) NOT NULL DEFAULT 'Adventure hero',
        from_code VARCHAR(10) NOT NULL DEFAULT 'AMM',
        from_city VARCHAR(100) NOT NULL DEFAULT 'عَمّان',
        to_code VARCHAR(10) NOT NULL DEFAULT 'LHR',
        to_city VARCHAR(100) NOT NULL DEFAULT 'لندن',
        stations_label_ar VARCHAR(100) NOT NULL DEFAULT 'محطات الرحلة',
        stamp_location_label VARCHAR(100) NOT NULL DEFAULT 'LONDON 2024',
        passport_title_ar VARCHAR(200) NOT NULL DEFAULT 'جواز سفر المغامرة',
        passport_subtitle_ar VARCHAR(200) NOT NULL DEFAULT 'أختام رحلتك في لندن',
        cta_button_ar VARCHAR(100) NOT NULL DEFAULT 'ابدأ المغامرة الآن',
        loading_text_ar VARCHAR(200) NOT NULL DEFAULT 'جارٍ تحميل رحلتك...',
        completion_title_ar VARCHAR(200) NOT NULL DEFAULT 'أحسنت! أتممت المغامرة',
        guide_name VARCHAR(100) NOT NULL DEFAULT 'سارة',
        guide_role_ar VARCHAR(100) NOT NULL DEFAULT 'مرافقتك',
        guide_avatar VARCHAR(500) NOT NULL DEFAULT '/images/adventure/guide-sarah.png',
        intro_dialogue TEXT NOT NULL,
        scenario_dialogues JSONB DEFAULT '[]',
        correct_reactions JSONB DEFAULT '[]',
        wrong_reactions JSONB DEFAULT '[]',
        lead_capture_dialogue TEXT NOT NULL,
        seo_title VARCHAR(255) NOT NULL,
        seo_description TEXT NOT NULL,
        seo_keywords JSONB DEFAULT '[]',
        duration_minutes INTEGER NOT NULL DEFAULT 5,
        crm_tags JSONB DEFAULT '[]',
        is_active BOOLEAN DEFAULT true,
        is_default BOOLEAN DEFAULT false,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS adventure_scenarios (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        title_ar VARCHAR(255) NOT NULL,
        title_en VARCHAR(255) NOT NULL,
        description_ar TEXT NOT NULL,
        description_en TEXT NOT NULL,
        icon VARCHAR(50) NOT NULL DEFAULT 'MapPin',
        options JSONB NOT NULL,
        learned_phrases JSONB NOT NULL,
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      ALTER TABLE adventure_scenarios ADD COLUMN IF NOT EXISTS skill_categories JSONB DEFAULT '["grammar"]';
    `).catch(() => {});
    await pool.query(`
      ALTER TABLE adventure_scenarios ADD COLUMN IF NOT EXISTS adventure_id VARCHAR;
    `).catch(() => {});
    await pool.query(`
      ALTER TABLE adventure_scenarios ADD COLUMN IF NOT EXISTS image_url VARCHAR(500) DEFAULT '';
    `).catch(() => {});
    await pool.query(`
      ALTER TABLE adventure_scenarios ADD COLUMN IF NOT EXISTS time_label VARCHAR(50) DEFAULT '';
    `).catch(() => {});
    await pool.query(`
      ALTER TABLE adventure_scenarios ADD COLUMN IF NOT EXISTS question_type VARCHAR(32) NOT NULL DEFAULT 'multiple-choice';
    `).catch(() => {});
    await pool.query(`
      ALTER TABLE adventure_scenarios ADD COLUMN IF NOT EXISTS audio_prompt_en TEXT DEFAULT '';
    `).catch(() => {});
    await pool.query(`
      CREATE TABLE IF NOT EXISTS adventure_starts (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        session_id VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      ALTER TABLE adventure_starts ADD COLUMN IF NOT EXISTS adventure_id VARCHAR;
    `).catch(() => {});
    await pool.query(`
      CREATE TABLE IF NOT EXISTS adventure_results (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL,
        phone VARCHAR(50),
        answers JSONB NOT NULL,
        score INTEGER NOT NULL,
        total_questions INTEGER NOT NULL,
        strengths JSONB DEFAULT '[]',
        weaknesses JSONB DEFAULT '[]',
        recommended_course VARCHAR(255),
        completed_at TIMESTAMP DEFAULT NOW(),
        created_at TIMESTAMP DEFAULT NOW()
      );
    `);
    await pool.query(`
      ALTER TABLE adventure_results ADD COLUMN IF NOT EXISTS adventure_id VARCHAR;
    `).catch(() => {});
    await pool.query(`
      ALTER TABLE adventures ADD COLUMN IF NOT EXISTS recommended_course_ids JSONB DEFAULT '[]';
      ALTER TABLE adventures ADD COLUMN IF NOT EXISTS recommended_ebook_ids JSONB DEFAULT '[]';
      ALTER TABLE adventures ADD COLUMN IF NOT EXISTS related_article_ids JSONB DEFAULT '[]';
      ALTER TABLE adventures ADD COLUMN IF NOT EXISTS weak_skill_course_map JSONB DEFAULT '{}';
      ALTER TABLE adventures ADD COLUMN IF NOT EXISTS discount_percent INTEGER NOT NULL DEFAULT 0;
    `).catch(() => {});
    await pool.query(`
      ALTER TABLE adventure_results ADD COLUMN IF NOT EXISTS recommended_course_ids JSONB DEFAULT '[]';
      ALTER TABLE adventure_results ADD COLUMN IF NOT EXISTS recommended_ebook_ids JSONB DEFAULT '[]';
      ALTER TABLE adventure_results ADD COLUMN IF NOT EXISTS related_article_ids JSONB DEFAULT '[]';
      ALTER TABLE adventure_results ADD COLUMN IF NOT EXISTS applied_discount_percent INTEGER NOT NULL DEFAULT 0;
    `).catch(() => {});
    await pool.query(`
      CREATE TABLE IF NOT EXISTS student_otps (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL,
        code_hash VARCHAR(128) NOT NULL,
        attempts INTEGER NOT NULL DEFAULT 0,
        expires_at TIMESTAMP NOT NULL,
        consumed_at TIMESTAMP,
        ip_address VARCHAR(64),
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_student_otps_email ON student_otps(email);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS student_profiles (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL UNIQUE,
        display_name VARCHAR(255),
        xp INTEGER NOT NULL DEFAULT 0,
        streak_days INTEGER NOT NULL DEFAULT 0,
        last_active_on VARCHAR(20),
        completed_content JSONB DEFAULT '[]',
        completed_quests JSONB DEFAULT '[]',
        saved_words JSONB DEFAULT '[]',
        unlocked_badges JSONB DEFAULT '[]',
        last_seen_content JSONB,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_student_profiles_email ON student_profiles(email);
    `);
    await pool.query(`
      ALTER TABLE student_profiles
        ADD COLUMN IF NOT EXISTS credited_activity JSONB DEFAULT '{"discovery":[],"adventure":[],"registration":[]}';
    `).catch(() => {});
    await pool.query(`
      CREATE TABLE IF NOT EXISTS student_sessions (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        revoked_at TIMESTAMP,
        ip_address VARCHAR(64),
        user_agent VARCHAR(512),
        created_at TIMESTAMP DEFAULT NOW(),
        last_used_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_student_sessions_email ON student_sessions(email);
      CREATE INDEX IF NOT EXISTS idx_student_sessions_expires_at ON student_sessions(expires_at);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS centers (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        slug VARCHAR(255) UNIQUE,
        name_ar VARCHAR(255) NOT NULL,
        name_en VARCHAR(255) NOT NULL,
        description_ar TEXT,
        description_en TEXT,
        tagline VARCHAR(300),
        logo_url VARCHAR(500),
        cover_url VARCHAR(500),
        brand_color VARCHAR(20),
        rating REAL DEFAULT 0,
        country VARCHAR(100),
        city VARCHAR(100),
        address TEXT,
        phone VARCHAR(50),
        whatsapp VARCHAR(50),
        email VARCHAR(255),
        website VARCHAR(500),
        social_links JSONB,
        specialties JSONB,
        money_model VARCHAR(30) NOT NULL DEFAULT 'commission',
        commission_percent INTEGER DEFAULT 0,
        lead_whatsapp VARCHAR(50),
        lead_phone VARCHAR(50),
        lead_email VARCHAR(255),
        is_active BOOLEAN DEFAULT TRUE,
        is_featured BOOLEAN DEFAULT FALSE,
        is_verified BOOLEAN DEFAULT FALSE,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_centers_slug ON centers(slug);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS center_leads (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        center_id VARCHAR NOT NULL,
        center_name VARCHAR(255),
        course_id VARCHAR,
        course_name VARCHAR(255),
        contact_channel VARCHAR(20) NOT NULL,
        contact_name VARCHAR(255),
        contact_email VARCHAR(255),
        contact_phone VARCHAR(50),
        status VARCHAR(20) NOT NULL DEFAULT 'new',
        utm_source VARCHAR(255),
        notes TEXT,
        created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_center_leads_center_id ON center_leads(center_id);
      CREATE INDEX IF NOT EXISTS idx_center_leads_created_at ON center_leads(created_at);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS trainers (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        slug VARCHAR(255) UNIQUE,
        application_id VARCHAR,
        center_id VARCHAR,
        name_ar VARCHAR(255) NOT NULL,
        name_en VARCHAR(255) NOT NULL,
        headline VARCHAR(300),
        bio TEXT,
        avatar_url VARCHAR(500),
        cover_url VARCHAR(500),
        brand_color VARCHAR(20),
        specializations JSONB,
        languages JSONB,
        teaching_levels JSONB,
        certifications JSONB,
        teaching_method VARCHAR(20) DEFAULT 'online',
        years_experience VARCHAR(20),
        country VARCHAR(100),
        city VARCHAR(100),
        rating REAL DEFAULT 0,
        rating_count INTEGER DEFAULT 0,
        commission_percent INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        is_published BOOLEAN DEFAULT FALSE,
        is_featured BOOLEAN DEFAULT FALSE,
        is_verified BOOLEAN DEFAULT FALSE,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_trainers_slug ON trainers(slug);
      CREATE INDEX IF NOT EXISTS idx_trainers_center_id ON trainers(center_id);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS trainer_offerings (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        trainer_id VARCHAR NOT NULL,
        category VARCHAR(50) NOT NULL,
        title_ar VARCHAR(255),
        title_en VARCHAR(255),
        description TEXT,
        format VARCHAR(20) NOT NULL DEFAULT 'individual',
        delivery_mode VARCHAR(20) NOT NULL DEFAULT 'online',
        session_duration_minutes INTEGER DEFAULT 60,
        price INTEGER NOT NULL,
        is_active BOOLEAN DEFAULT TRUE,
        sort_order INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_trainer_offerings_trainer_id ON trainer_offerings(trainer_id);
      CREATE INDEX IF NOT EXISTS idx_trainer_offerings_category ON trainer_offerings(category);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS trainer_availability (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        trainer_id VARCHAR NOT NULL,
        day_of_week INTEGER NOT NULL,
        start_time VARCHAR(5) NOT NULL,
        end_time VARCHAR(5) NOT NULL,
        slot_duration_minutes INTEGER DEFAULT 60,
        is_active BOOLEAN DEFAULT TRUE,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_trainer_availability_trainer_id ON trainer_availability(trainer_id);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS trainer_time_slots (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        trainer_id VARCHAR NOT NULL,
        date VARCHAR(10) NOT NULL,
        start_time VARCHAR(5) NOT NULL,
        end_time VARCHAR(5) NOT NULL,
        duration_minutes INTEGER DEFAULT 60,
        status VARCHAR(20) NOT NULL DEFAULT 'free',
        booking_id VARCHAR,
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_trainer_time_slots_trainer_id ON trainer_time_slots(trainer_id);
      CREATE INDEX IF NOT EXISTS idx_trainer_time_slots_date ON trainer_time_slots(date);
      CREATE UNIQUE INDEX IF NOT EXISTS idx_trainer_time_slots_unique ON trainer_time_slots(trainer_id, date, start_time);
    `);
    await pool.query(`
      CREATE TABLE IF NOT EXISTS trainer_bookings (
        id VARCHAR PRIMARY KEY DEFAULT gen_random_uuid(),
        trainer_id VARCHAR NOT NULL,
        offering_id VARCHAR NOT NULL,
        slot_id VARCHAR NOT NULL,
        center_id VARCHAR,
        student_name VARCHAR(255) NOT NULL,
        student_email VARCHAR(255) NOT NULL,
        student_phone VARCHAR(50),
        category VARCHAR(50),
        slot_date VARCHAR(10) NOT NULL,
        slot_start_time VARCHAR(5) NOT NULL,
        slot_end_time VARCHAR(5) NOT NULL,
        amount_usd INTEGER NOT NULL,
        currency VARCHAR(10),
        display_amount INTEGER,
        commission_percent INTEGER DEFAULT 0,
        commission_amount INTEGER DEFAULT 0,
        status VARCHAR(20) NOT NULL DEFAULT 'pending',
        payment_provider VARCHAR(30),
        paypal_order_id VARCHAR(100),
        transaction_id VARCHAR(100),
        expires_at TIMESTAMP,
        utm_source VARCHAR(200),
        utm_medium VARCHAR(200),
        utm_campaign VARCHAR(200),
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );
      -- A slot may only be claimed by ONE live booking, but once a booking is
      -- cancelled (admin reject / trainer cancel) its slot is freed and must be
      -- re-bookable. A global unique index on slot_id would let the kept
      -- cancelled row block the next booking's insert (23505), so the index is
      -- partial: it only constrains statuses that still hold the slot. The old
      -- global index is dropped first; both statements are idempotent.
      DROP INDEX IF EXISTS idx_trainer_bookings_slot_id;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_trainer_bookings_active_slot ON trainer_bookings(slot_id) WHERE status NOT IN ('cancelled', 'expired');
      CREATE INDEX IF NOT EXISTS idx_trainer_bookings_trainer_id ON trainer_bookings(trainer_id);
      CREATE INDEX IF NOT EXISTS idx_trainer_bookings_status ON trainer_bookings(status);
      CREATE INDEX IF NOT EXISTS idx_trainer_bookings_email ON trainer_bookings(student_email);
      ALTER TABLE IF EXISTS trainer_bookings
        ADD COLUMN IF NOT EXISTS utm_source VARCHAR(200),
        ADD COLUMN IF NOT EXISTS utm_medium VARCHAR(200),
        ADD COLUMN IF NOT EXISTS utm_campaign VARCHAR(200),
        ADD COLUMN IF NOT EXISTS payment_method VARCHAR(30),
        ADD COLUMN IF NOT EXISTS payment_proof_url VARCHAR(500);
    `);
    await pool.query(`
      ALTER TABLE IF EXISTS centers
        ADD COLUMN IF NOT EXISTS brand_color VARCHAR(20),
        ADD COLUMN IF NOT EXISTS rating REAL DEFAULT 0,
        ADD COLUMN IF NOT EXISTS login_email VARCHAR(255),
        ADD COLUMN IF NOT EXISTS password_hash TEXT,
        ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_centers_login_email ON centers(login_email) WHERE login_email IS NOT NULL;
      ALTER TABLE IF EXISTS trainers
        ADD COLUMN IF NOT EXISTS login_email VARCHAR(255),
        ADD COLUMN IF NOT EXISTS password_hash TEXT,
        ADD COLUMN IF NOT EXISTS last_login_at TIMESTAMP,
        ADD COLUMN IF NOT EXISTS achievements JSONB,
        ADD COLUMN IF NOT EXISTS testimonials JSONB,
        ADD COLUMN IF NOT EXISTS faqs JSONB,
        ADD COLUMN IF NOT EXISTS contact_links JSONB;
      CREATE UNIQUE INDEX IF NOT EXISTS idx_trainers_login_email ON trainers(login_email) WHERE login_email IS NOT NULL;
      ALTER TABLE IF EXISTS courses
        ADD COLUMN IF NOT EXISTS center_id VARCHAR,
        ADD COLUMN IF NOT EXISTS approval_status VARCHAR(20) NOT NULL DEFAULT 'approved',
        ADD COLUMN IF NOT EXISTS review_notes TEXT,
        ADD COLUMN IF NOT EXISTS submitted_by_center BOOLEAN DEFAULT false;
      ALTER TABLE IF EXISTS trainer_applications
        ADD COLUMN IF NOT EXISTS center_id VARCHAR;
      ALTER TABLE IF EXISTS registrations
        ADD COLUMN IF NOT EXISTS center_id VARCHAR,
        ADD COLUMN IF NOT EXISTS center_name VARCHAR(255),
        ADD COLUMN IF NOT EXISTS commission_amount INTEGER DEFAULT 0;
    `).catch(() => {});
    console.log("Database migrations validated successfully");
  } catch (error) {
    console.error("Migration check error (non-fatal):", error);
  }
}

async function runStartupTasks() {
  try {
    await runDatabaseMigrations();
    await seedDefaultAdmin();
    await Promise.all([
      seedAllData(),
      updateEmailTemplatesDesign(),
    ]);
    console.log("Startup tasks completed");

    setInterval(() => {
      processIncompleteRegistrations().catch(err =>
        console.error("Incomplete registration check failed:", err)
      );
    }, 30 * 60 * 1000);
  } catch (error) {
    console.error("Error in startup tasks:", error);
  }
}

async function startServer() {
  // Setup routes first
  await setupRoutes();

  // Start the server FIRST to pass health checks
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
    
    // Run startup tasks AFTER server is listening (non-blocking)
    runStartupTasks();
  });
}

startServer().catch(console.error);
