import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";

const UPLOAD_ROOT = process.env.VERCEL
  ? path.join("/tmp", "uploads")
  : path.join(process.cwd(), "uploads");

export type UploadFolder = "profiles" | "nics" | "slips" | "exams" | "feedback" | "documents";

const ALLOWED_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".pdf",
  ".txt",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
]);

export async function saveUploadedFile(
  file: File,
  folder: UploadFolder
): Promise<string> {
  const ext = path.extname(file.name).toLowerCase() || ".png";
  if (!ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error(
      `Unsupported file type (${ext}). Allowed: PDF, DOC/DOCX, PPT/PPTX, TXT, JPG, PNG, WEBP.`
    );
  }

  if (file.size > 10 * 1024 * 1024) {
    throw new Error("File size exceeds 10 MB limit.");
  }

  const targetDir = path.join(UPLOAD_ROOT, folder);
  await mkdir(targetDir, { recursive: true });

  const fileName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const fullPath = path.join(targetDir, fileName);
  const bytes = await file.arrayBuffer();
  await writeFile(fullPath, Buffer.from(bytes));

  return `/api/files/${folder}/${fileName}`;
}
