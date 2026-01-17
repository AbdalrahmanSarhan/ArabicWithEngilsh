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
import path from "path";

const app = express();
const isProduction = process.env.NODE_ENV === "production";
const PORT = isProduction ? parseInt(process.env.PORT || "5000", 10) : 3001;

app.use(cors());
app.use(express.json());

async function startServer() {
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

  // Health check endpoint
  app.get("/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
  });

  // Serve static files in production
  if (isProduction) {
    const distPath = path.resolve(process.cwd(), "dist");
    app.use(express.static(distPath));
    
    // Serve index.html for all non-API routes (SPA support)
    app.use((req, res, next) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer().catch(console.error);
