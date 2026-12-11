import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function storeUploadedImage(file: File, collection: "products" | "categories" | "banners") {
  if (file.size > 5 * 1024 * 1024) throw new Error("Each image must be 5 MB or smaller.");
  if (!allowedTypes.has(file.type)) throw new Error("Images must be JPEG, PNG, WebP, or GIF files.");

  const isBanner = collection === "banners";
  const bytes = await sharp(Buffer.from(await file.arrayBuffer()), { limitInputPixels: 40_000_000 })
    .rotate()
    .resize(isBanner ? 1600 : 1200, isBanner ? 520 : 1200, { fit: "cover", position: "attention" })
    .webp({ quality: 80, effort: 4 })
    .toBuffer();

  const directory = path.join(process.cwd(), "public", "uploads", collection);
  await mkdir(directory, { recursive: true });
  const filename = `${randomUUID()}.webp`;
  const filePath = path.join(directory, filename);
  await writeFile(filePath, bytes, { flag: "wx" });
  return { path: filePath, url: `/uploads/${collection}/${filename}` };
}
