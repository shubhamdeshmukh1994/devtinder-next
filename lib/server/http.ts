import mongoose from "mongoose";
import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "./auth";
import { connectDb } from "./db";
import { getRedis } from "./redis";

export class HttpError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const fail = (status: number, message: string): never => {
  throw new HttpError(status, message);
};

export function objectId(value: string) {
  if (!mongoose.isValidObjectId(value)) fail(400, "Invalid id");
  return value;
}

export async function body(req: NextRequest): Promise<Record<string, unknown>> {
  const data = await req.json().catch(() => null);
  if (!data || typeof data !== "object" || Array.isArray(data)) fail(400, "Invalid JSON body");
  return data as Record<string, unknown>;
}

// 100 requests per minute per IP. If Redis is down, requests are let through.
async function rateLimit(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  let count = 0;
  try {
    const redis = await getRedis();
    const key = `rate_limit:${ip}`;
    count = await redis.incr(key);
    if (count === 1) await redis.expire(key, 60);
  } catch (err) {
    console.error("Rate limit skipped", err);
  }
  if (count > 100) fail(429, "Too many requests");
}

// Turns any thrown error into a JSON response. Routes not using the wrappers below call it directly.
export function handleError(err: unknown) {
  if (err instanceof HttpError) {
    return NextResponse.json({ message: err.message }, { status: err.status });
  }
  if (err instanceof mongoose.Error.ValidationError) {
    return NextResponse.json({ message: err.message }, { status: 400 });
  }
  if ((err as { code?: number })?.code === 11000) {
    return NextResponse.json({ message: "That record already exists" }, { status: 409 });
  }
  console.error(err);
  return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
}

type Params = Record<string, string>;
type Ctx = { params: Promise<any> };
type CurrentUser = NonNullable<Awaited<ReturnType<typeof getCurrentUser>>>;

export function publicRoute(fn: (req: NextRequest, params: Params) => Promise<Response>) {
  return async (req: NextRequest, ctx: Ctx) => {
    try {
      await rateLimit(req);
      await connectDb();
      return await fn(req, await ctx.params);
    } catch (err) {
      return handleError(err);
    }
  };
}

export function authRoute(fn: (req: NextRequest, user: CurrentUser, params: Params) => Promise<Response>) {
  return publicRoute(async (req, params) => {
    const user = await getCurrentUser(req);
    if (!user) fail(401, "Please log in");
    return fn(req, user!, params);
  });
}

export function adminRoute(fn: (req: NextRequest, admin: CurrentUser, params: Params) => Promise<Response>) {
  return authRoute(async (req, user, params) => {
    if (user.isAdmin !== true) fail(403, "Admins only");
    return fn(req, user, params);
  });
}
