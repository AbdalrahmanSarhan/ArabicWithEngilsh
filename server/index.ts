import express from "express";
import cors from "cors";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";
import { registerRegistrationRoutes } from "./routes/registrations";
import { registerCourseRoutes } from "./routes/courses";
import { registerCouponRoutes } from "./routes/coupons";
import { registerPaymentRoutes } from "./routes/payments";
import { registerAdminRoutes } from "./routes/admin";
import { registerUserRoutes } from "./routes/users";
import { registerUploadRoutes } from "./routes/upload";
import { registerPaymentSettingsRoutes } from "./routes/paymentSettings";
import { registerAdminAuthRoutes } from "./routes/adminAuth";
import emailRoutes from "./routes/emails";
import { registerServiceRoutes } from "./routes/services";
import path from "path";
import { fileURLToPath } from "url";
import { seedDefaultAdmin } from "./utils/seedAdmin";
import { seedAllData } from "./utils/seedData";
import { updateEmailTemplatesDesign } from "./utils/updateEmailTemplates";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const PORT = parseInt(process.env.PORT || (isProduction ? "5000" : "3001"), 10);

// Track initialization state
let isReady = false;

// Root health check - responds immediately for Cloud Run/Autoscale health checks
// This MUST be first, before any async operations
app.get("/", (_req, res, next) => {
  // If routes are ready, pass to SPA handler
  if (isReady) {
    return next();
  }
  // Before routes are ready, respond with 200 for health checks
  res.status(200).send("OK");
});

// Health check endpoint - responds immediately
app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", ready: isReady, timestamp: Date.now() });
});

// Fallback health check endpoint
app.get("/__replit_health", (_req, res) => {
  res.status(200).send("OK");
});

app.use(cors());
app.use(express.json());

async function setupRoutes() {
  // Setup authentication (must be before other routes)
  await setupAuth(app);
  registerAuthRoutes(app);

  // API routes
  registerRegistrationRoutes(app);
  registerCourseRoutes(app);
  registerCouponRoutes(app);
  registerPaymentRoutes(app);
  registerAdminRoutes(app);
  registerUserRoutes(app);
  registerUploadRoutes(app);
  registerPaymentSettingsRoutes(app);
  registerAdminAuthRoutes(app);
  app.use('/api/emails', emailRoutes);
  registerServiceRoutes(app);

  // Serve static files in production
  if (isProduction) {
    app.use(express.static(path.join(__dirname, "../dist")));
    
    // SPA fallback - serve index.html for all non-API routes
    app.use((req, res, _next) => {
      // Skip API routes and health checks
      if (req.path.startsWith("/api/") || req.path === "/health" || req.path === "/__replit_health") {
        return res.status(404).json({ message: "API endpoint not found" });
      }
      // Serve index.html for all other routes (SPA)
      res.sendFile(path.join(__dirname, "../dist/index.html"));
    });
  }
  
  isReady = true;
  console.log("Routes setup complete");
}

function runStartupTasks() {
  setImmediate(async () => {
    try {
      await seedDefaultAdmin();
      await seedAllData();
      await updateEmailTemplatesDesign();
      console.log("Startup tasks completed");
    } catch (error) {
      console.error("Error in startup tasks:", error);
    }
  });
}

// Start server IMMEDIATELY, then setup routes in background
app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
  
  // Setup routes and startup tasks in background (non-blocking)
  setImmediate(async () => {
    try {
      await setupRoutes();
      runStartupTasks();
    } catch (error) {
      console.error("Error during initialization:", error);
    }
  });
});
