import { connectToDatabase } from "@/lib/db/connect";
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";
import { NextResponse } from "next/server";

import { requireAdmin } from "@/lib/auth/require-admin";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);
const MAX_SIZE = 4 * 1024 * 1024;

export async function POST(request: Request) {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File) || file.size === 0) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }
    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Unsupported file type." },
        { status: 400 },
      );
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "File exceeds 4MB limit." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      const types: Record<string, string> = {
        "image/jpeg": "ffd8ff",
        "image/png": "89504e470d0a1a0a",
        "image/webp": "52494646",
        "image/gif": "47494638",
      };
      if (
        !buffer.toString("hex", 0, 8).startsWith(types[file.type]) ||
        (file.type === "image/webp" &&
          buffer.toString("ascii", 8, 12) !== "WEBP")
      )
        return NextResponse.json({ error: "Invalid image" }, { status: 400 });
      const db = await connectToDatabase();
      const result = await db.connection
        .collection("media")
        .insertOne({ data: buffer, mime: file.type, createdAt: new Date() });
      return NextResponse.json({
        url: "/api/admin/upload?id=" + result.insertedId.toString(),
      });
    }
    const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder: "nsrgfx/blog",
      resource_type: "image",
    });

    return NextResponse.json({ url: result.secure_url });
  } catch (err) {
    console.error("Upload failed", err);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id");
  if (!id || !mongoose.isObjectIdOrHexString(id))
    return new Response(null, { status: 404 });
  const db = await connectToDatabase();
  const file = await db.connection
    .collection("media")
    .findOne({ _id: new mongoose.Types.ObjectId(id) });
  if (!file || !ALLOWED_TYPES.has(file.mime))
    return new Response(null, { status: 404 });
  return new Response(new Uint8Array(file.data.buffer), {
    headers: {
      "Content-Type": file.mime,
      "Cache-Control": "public,max-age=31536000,immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'",
    },
  });
}
