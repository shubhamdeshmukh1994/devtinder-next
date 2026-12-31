import { NextResponse } from "next/server";
import { adminRoute, fail } from "@/lib/server/http";
import { getRedis } from "@/lib/server/redis";
import { readResume } from "@/lib/server/resume";

export const maxDuration = 60;

const MAX_BYTES = 4 * 1024 * 1024; // Vercel refuses request bodies over 4.5 MB
const PER_DAY = 10;

// Admins only for now. Returns suggestions; nothing is saved and the file is not kept.
export const POST = adminRoute(async (req, user) => {
  const form = await req.formData().catch(() => null);
  const file = form?.get("resume");
  if (!(file instanceof File)) fail(400, "Choose a PDF file");
  const upload = file as File;
  if (upload.size > MAX_BYTES) fail(413, "The file must be 4 MB or smaller");
  const pdf = Buffer.from(await upload.arrayBuffer());
  if (pdf.subarray(0, 5).toString() !== "%PDF-") fail(400, "That file is not a PDF");

  // Each upload costs money, so count them per user
  const redis = await getRedis();
  const key = `resume_uploads:${user._id}:${new Date().toISOString().slice(0, 10)}`;
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, 24 * 60 * 60);
  if (count > PER_DAY) fail(429, `You can upload ${PER_DAY} resumes a day`);

  return NextResponse.json({ fields: await readResume(pdf) });
});
