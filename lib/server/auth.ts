import jwt from "jsonwebtoken";
import type { NextRequest, NextResponse } from "next/server";
import { connectDb } from "./db";
import { User } from "./models";

const COOKIE = "token";
const DAY = 24 * 60 * 60;

function secret() {
  if (!process.env.JWT_SECRET) throw new Error("JWT_SECRET is not set");
  return process.env.JWT_SECRET;
}

export function setAuthCookie(res: NextResponse, userId: string) {
  res.cookies.set(COOKIE, jwt.sign({ _id: userId }, secret(), { expiresIn: DAY }), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: DAY,
    path: "/",
  });
}

export function clearAuthCookie(res: NextResponse) {
  res.cookies.delete(COOKIE);
}

export async function getCurrentUser(req: NextRequest) {
  const token = req.cookies.get(COOKIE)?.value;
  if (!token) return null;
  let id: string;
  try {
    id = (jwt.verify(token, secret()) as { _id: string })._id;
  } catch {
    return null;
  }
  await connectDb();
  return User.findById(id);
}
