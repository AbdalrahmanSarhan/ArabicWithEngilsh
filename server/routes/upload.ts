import type { Express } from "express";
import { db } from "../db";
import { payments } from "@shared/schema";
import { eq } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";

const UPLOAD_DIR = path.join(process.cwd(), "uploads", "payment-proofs");

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `proof_${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    }
    cb(new Error("Only images and PDFs are allowed"));
  },
});

export function registerUploadRoutes(app: Express): void {
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  app.post("/api/upload/payment-proof", upload.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileUrl = `/uploads/payment-proofs/${req.file.filename}`;
      const paymentId = req.body.paymentId;

      if (paymentId) {
        await db
          .update(payments)
          .set({ paymentProofUrl: fileUrl, updatedAt: new Date() })
          .where(eq(payments.id, paymentId));
      }

      res.json({
        success: true,
        url: fileUrl,
        fileName: req.file.filename,
      });
    } catch (error) {
      console.error("Error uploading file:", error);
      res.status(500).json({ message: "Failed to upload file" });
    }
  });

  app.get("/api/payments/:id/proof", async (req, res) => {
    try {
      const [payment] = await db
        .select()
        .from(payments)
        .where(eq(payments.id, req.params.id));
      
      if (!payment || !payment.paymentProofUrl) {
        return res.status(404).json({ message: "Payment proof not found" });
      }

      res.json({ url: payment.paymentProofUrl });
    } catch (error) {
      console.error("Error fetching proof:", error);
      res.status(500).json({ message: "Failed to fetch proof" });
    }
  });
}
