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

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ status: "ok", timestamp: new Date().toISOString() });
});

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
    // Use middleware instead of '*' for compatibility
    app.use((req, res, _next) => {
      // Skip API routes and health check
      if (req.path.startsWith("/api/") || req.path === "/health") {
        return res.status(404).json({ message: "API endpoint not found" });
      }
      // Serve index.html for all other routes (SPA)
      res.sendFile(path.join(__dirname, "../dist/index.html"));
    });
  }
}

async function runStartupTasks() {
  try {
    // Run startup tasks in background after server is listening
    await seedDefaultAdmin();
    await seedAllData();
    await updateEmailTemplatesDesign();
    console.log("Startup tasks completed");
  } catch (error) {
    console.error("Error in startup tasks:", error);
  }
}

async function startServer() {
  // Start the server FIRST to pass health checks immediately
  const server = app.listen(PORT, "0.0.0.0", async () => {
    console.log(`Server running on port ${PORT}`);
    
    // Setup routes AFTER server is listening
    await setupRoutes();
    console.log("Routes configured");
    
    // Run startup tasks (non-blocking)
    runStartupTasks();
  });
  
  return server;
}

startServer().catch(console.error);
