import type { Express } from "express";
import { db } from "../db";
import { payments } from "@shared/schema";
import { eq } from "drizzle-orm";
import multer from "multer";
import path from "path";
import fs from "fs";
import express from "express";
import { requireAdminAuth, requirePermission } from "./adminAuth";
import { objectStorageClient } from "../replit_integrations/object_storage/objectStorage";
import { randomUUID } from "crypto";

function getBucketName(): string {
  const privateDir = process.env.PRIVATE_OBJECT_DIR || "";
  if (!privateDir) {
    throw new Error("PRIVATE_OBJECT_DIR not set");
  }
  const parts = privateDir.startsWith("/") ? privateDir.slice(1).split("/") : privateDir.split("/");
  return parts[0];
}

function getObjectPrefix(): string {
  const privateDir = process.env.PRIVATE_OBJECT_DIR || "";
  if (!privateDir) return "";
  const parts = privateDir.startsWith("/") ? privateDir.slice(1).split("/") : privateDir.split("/");
  return parts.slice(1).join("/");
}

export async function uploadToObjectStorage(
  buffer: Buffer,
  originalName: string,
  mimeType: string,
  category: string
): Promise<string> {
  const bucketName = getBucketName();
  const prefix = getObjectPrefix();
  const ext = path.extname(originalName).toLowerCase();
  const objectId = `${category}_${Date.now()}-${randomUUID()}${ext}`;
  const objectName = prefix ? `${prefix}/uploads/${objectId}` : `uploads/${objectId}`;

  const bucket = objectStorageClient.bucket(bucketName);
  const file = bucket.file(objectName);

  await file.save(buffer, {
    contentType: mimeType,
    metadata: {
      originalName: originalName,
      category: category,
    },
  });

  return `/objects/uploads/${objectId}`;
}

const memoryUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
});

const paymentProofFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = /jpeg|jpg|png|gif|pdf|webp/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);
  if (extname && mimetype) {
    return cb(null, true);
  }
  cb(new Error("Only images and PDFs are allowed"));
};

const pdfFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (ext === ".pdf") {
    return cb(null, true);
  }
  cb(new Error("Only PDF files are allowed"));
};

const marketingFilter = (_req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = /jpeg|jpg|png|gif|webp|svg|pdf/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  if (extname) {
    return cb(null, true);
  }
  cb(new Error("Only images (jpeg, png, gif, webp, svg) and PDFs are allowed"));
};

const uploadPaymentProof = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: paymentProofFilter,
});

const uploadCoursePdf = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: pdfFilter,
});

const uploadEbookPdf = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: pdfFilter,
});

const MARKETING_MAX_FILE_MB = 50;
const uploadMarketing = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MARKETING_MAX_FILE_MB * 1024 * 1024 },
  fileFilter: marketingFilter,
});

export function registerUploadRoutes(app: Express): void {
  app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));

  app.post("/api/upload/payment-proof", uploadPaymentProof.single("file"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const fileUrl = await uploadToObjectStorage(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        "proof"
      );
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
        fileName: req.file.originalname,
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

      const fileUrl = await uploadToObjectStorage(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        "course"
      );

      res.json({
        success: true,
        url: fileUrl,
        fileName: req.file.originalname,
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

      const fileUrl = await uploadToObjectStorage(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        "ebook"
      );

      res.json({
        success: true,
        url: fileUrl,
        fileName: req.file.originalname,
        originalName: req.file.originalname,
        size: req.file.size,
      });
    } catch (error) {
      console.error("Error uploading ebook PDF:", error);
      res.status(500).json({ message: "Failed to upload ebook PDF" });
    }
  });

  app.post(
    "/api/upload/center-image",
    requireAdminAuth as any,
    uploadMarketing.single("file"),
    async (req, res) => {
      try {
        if (!req.file) {
          return res.status(400).json({ message: "No file uploaded" });
        }
        const fileUrl = await uploadToObjectStorage(
          req.file.buffer,
          req.file.originalname,
          req.file.mimetype,
          "center"
        );
        res.json({ success: true, url: fileUrl, fileName: req.file.originalname });
      } catch (error) {
        console.error("Error uploading center image:", error);
        res.status(500).json({ message: "Failed to upload image" });
      }
    }
  );

  const marketingMulter = uploadMarketing.array("files", 10);
  app.post(
    "/api/upload/marketing",
    requireAdminAuth as any,
    requirePermission('marketing') as any,
    (req, res, next) => {
      marketingMulter(req, res, (err: any) => {
        if (err) {
          const code = err?.code || "";
          let message = "فشل رفع الملفات";
          if (code === "LIMIT_FILE_SIZE") message = `حجم الملف كبير جداً (الحد الأقصى ${MARKETING_MAX_FILE_MB} ميغابايت لكل ملف)`;
          else if (code === "LIMIT_FILE_COUNT") message = "تجاوزت الحد الأقصى لعدد الملفات (10)";
          else if (err?.message) message = err.message;
          return res.status(400).json({ success: false, message });
        }
        next();
      });
    },
    async (req, res) => {
      try {
        const files = req.files as Express.Multer.File[];
        if (!files || files.length === 0) {
          return res.status(400).json({ success: false, message: "لم يتم اختيار أي ملف" });
        }

        const uploaded: Array<any> = [];
        const errors: Array<{ fileName: string; message: string }> = [];

        await Promise.all(
          files.map(async (file) => {
            try {
              const url = await uploadToObjectStorage(
                file.buffer,
                file.originalname,
                file.mimetype,
                "mkt"
              );
              uploaded.push({
                url,
                fileName: file.originalname,
                originalName: file.originalname,
                size: file.size,
                mimeType: file.mimetype,
              });
            } catch (e: any) {
              console.error(`Failed to upload marketing file ${file.originalname}:`, e);
              errors.push({ fileName: file.originalname, message: e?.message || "خطأ غير معروف" });
            }
          })
        );

        if (uploaded.length === 0) {
          return res.status(500).json({
            success: false,
            message: "فشل رفع جميع الملفات",
            errors,
          });
        }

        res.json({
          success: true,
          files: uploaded,
          errors: errors.length ? errors : undefined,
        });
      } catch (error: any) {
        console.error("Error uploading marketing files:", error);
        res.status(500).json({ success: false, message: error?.message || "فشل رفع الملفات" });
      }
    }
  );
}
