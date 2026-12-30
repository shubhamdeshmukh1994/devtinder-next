import { NextResponse } from "next/server";
import { clearAuthCookie } from "@/lib/server/auth";
import { handleError } from "@/lib/server/http";


export async function POST() {
  try {
    const res = NextResponse.json({ message: "Logged out" });
    clearAuthCookie(res);
    return res;
  } catch (err) {
    return handleError(err);
  }
}
