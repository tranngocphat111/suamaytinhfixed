import crypto from "crypto";
import { mkdir, writeFile } from "fs/promises";
import path from "path";

export interface UploadResult {
  url: string;
  provider: "cloudinary" | "local";
}

export function getUploadsDir(): string {
  const configured = process.env.UPLOAD_DIR?.trim();
  if (configured) return configured;
  return path.join(process.cwd(), "public", "uploads");
}

function sanitizeFilename(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9.\-_]/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

async function uploadToCloudinary(
  buffer: Buffer,
  mimeType: string,
  folder = "suamaytinhfixed"
): Promise<string> {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary credentials incomplete");
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const paramsToSign = `folder=${folder}&timestamp=${timestamp}`;
  const signature = crypto
    .createHash("sha1")
    .update(`${paramsToSign}${apiSecret}`)
    .digest("hex");

  const dataUri = `data:${mimeType};base64,${buffer.toString("base64")}`;

  const form = new FormData();
  form.append("file", dataUri);
  form.append("api_key", apiKey);
  form.append("timestamp", timestamp);
  form.append("folder", folder);
  form.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    {
      method: "POST",
      body: form,
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Cloudinary upload failed (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as { secure_url?: string };
  if (!data.secure_url) {
    throw new Error("Cloudinary did not return secure_url");
  }
  return data.secure_url.replace("/upload/", "/upload/f_auto,q_auto/");
}

async function saveToLocalUploads(
  buffer: Buffer,
  originalName: string
): Promise<string> {
  const uploadsDir = getUploadsDir();
  await mkdir(uploadsDir, { recursive: true });
  const safeName = `${Date.now()}-${sanitizeFilename(originalName || "image.webp")}`;
  const filePath = path.join(uploadsDir, safeName);
  await writeFile(filePath, buffer);
  return `/uploads/${safeName}`;
}

export async function uploadImageFile(
  file: File,
  folder = "suamaytinhfixed"
): Promise<UploadResult> {
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const storageMode = (process.env.STORAGE_PROVIDER || "").trim().toLowerCase();
  const forceLocal = storageMode === "local" || Boolean(process.env.UPLOAD_DIR?.trim());

  const hasCloudinary =
    !forceLocal &&
    Boolean(process.env.CLOUDINARY_CLOUD_NAME?.trim()) &&
    Boolean(process.env.CLOUDINARY_API_KEY?.trim()) &&
    Boolean(process.env.CLOUDINARY_API_SECRET?.trim());

  if (hasCloudinary) {
    const url = await uploadToCloudinary(
      buffer,
      file.type || "image/jpeg",
      folder
    );
    return { url, provider: "cloudinary" };
  }

  const url = await saveToLocalUploads(buffer, file.name);
  return { url, provider: "local" };
}
