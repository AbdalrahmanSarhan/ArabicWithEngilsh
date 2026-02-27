import type { Express } from "express";
import { db } from "../db";
import { payments } from "@shared/schema";
import { eq } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";
import { requireAdminAuth, requirePermission } from "./adminAuth";

const PAYMENT_PROOFS_DIR = path.join(process.cwd(), "uploads", "payment-proofs");
const COURSE_PDF_DIR = path.join(process.cwd(), "uploads", "course-pdfs");
const EBOOK_PDF_DIR = path.join(process.cwd(), "uploads", "ebook-pdfs");

if (!fs.existsSync(PAYMENT_PROOFS_DIR)) {
  fs.mkdirSync(PAYMENT_PROOFS_DIR, { recursive: true });
}
if (!fs.existsSync(COURSE_PDF_DIR)) {
  fs.mkdirSync(COURSE_PDF_DIR, { recursive: true });
}
if (!fs.existsSync(EBOOK_PDF_DIR)) {
  fs.mkdirSync(EBOOK_PDF_DIR, { recursive: true });
}

const paymentStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, PAYMENT_PROOFS_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `proof_${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const pdfStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, COURSE_PDF_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `course_${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const uploadPaymentProof = multer({
  storage: paymentStorage,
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

const uploadCoursePdf = multer({
  storage: pdfStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".pdf") {
      return cb(null, true);
    }
    cb(new Error("Only PDF files are allowed"));
  },
});

const ebookPdfStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, EBOOK_PDF_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `ebook_${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const uploadEbookPdf = multer({
  storage: ebookPdfStorage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".pdf") {
      return cb(null, true);
    }
    cb(new Error("Only PDF files are allowed"));
  },
});

const MARKETING_DIR = path.join(process.cwd(), "uploads", "marketing");

if (!fs.existsSync(MARKETING_DIR)) {
  fs.mkdirSync(MARKETING_DIR, { recursive: true });
}

const marketingStorage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, MARKETING_DIR);
  },
  filename: (_req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, `mkt_${uniqueSuffix}${path.extname(file.originalname)}`);
  },
});

const uploadMarketing = multer({
  storage: marketingStorage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|svg|pdf/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    if (extname) {
      return cb(null, true);
    }
    cb(new Error("Only images (jpeg, png, gif, webp, svg) and PDFs are allowed"));
  },
});

export function registerUploadRoutes(app: Express): void {
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  app.post("/api/upload/payment-proof", uploadPaymentProof.single("file"), async (req, res) => {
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

  app.post("/api/upload/course-pdf", uploadCoursePdf.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileUrl = `/uploads/course-pdfs/${req.file.filename}`;

      res.json({
        success: true,
        url: fileUrl,
        fileName: req.file.filename,
      });
    } catch (error) {
      console.error("Error uploading PDF:", error);
      res.status(500).json({ message: "Failed to upload PDF" });
    }
  });

  app.post("/api/upload/ebook-pdf", requireAdminAuth as any, requirePermission('ebooks') as any, uploadEbookPdf.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileUrl = `/uploads/ebook-pdfs/${req.file.filename}`;

      res.json({
        success: true,
        url: fileUrl,
        fileName: req.file.filename,
        originalName: req.file.originalname,
        size: req.file.size,
      });
    } catch (error) {
      console.error("Error uploading ebook PDF:", error);
      res.status(500).json({ message: "Failed to upload ebook PDF" });
    }
  });

  app.post("/api/upload/marketing", requireAdminAuth as any, requirePermission('marketing') as any, uploadMarketing.array("files", 10), async (req, res) => {
    try {
      const files = req.files as Express.Multer.File[];
      if (!files || files.length === 0) {
        return res.status(400).json({ message: "No files uploaded" });
      }

      const uploadedFiles = files.map(file => ({
        url: `/uploads/marketing/${file.filename}`,
        fileName: file.filename,
        originalName: file.originalname,
        size: file.size,
        mimeType: file.mimetype,
      }));

      res.json({
        success: true,
        files: uploadedFiles,
      });
    } catch (error) {
      console.error("Error uploading marketing files:", error);
      res.status(500).json({ message: "Failed to upload marketing files" });
    }
  });
}
