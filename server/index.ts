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

app.get("/health", (_req, res) => {
  res.status(200).send("ok");
});

app.get("/", (_req, res) => {
  const acceptHeader = _req.headers.accept || "";
  if (!acceptHeader.includes("text/html")) {
    return res.status(200).send("ok");
  }
  if (isProduction) {
    const distPath = path.resolve(process.cwd(), "dist");
    return res.sendFile(path.join(distPath, "index.html"));
  }
  res.status(200).send("ok");
});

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

if (isProduction) {
  const distPath = path.resolve(process.cwd(), "dist");
  app.use(express.static(distPath));
  
  app.use((req, res, next) => {
    if (req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(distPath, "index.html"));
  });
}

const server = app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server listening on port ${PORT}`);
  initializeAuth().catch((error) => {
    console.error("Failed to initialize auth:", error);
    server.close(() => process.exit(1));
  });
});

async function initializeAuth() {
  console.log("Initializing auth...");
  await setupAuth(app);
  registerAuthRoutes(app);
  console.log("Server fully initialized");
}
