import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { setAuthCookie } from "@/lib/server/auth";
import { body, fail, publicRoute } from "@/lib/server/http";
import { User } from "@/lib/server/models";
import { toSessionUser } from "@/lib/server/users";

export const POST = publicRoute(async (req) => {
  const { emailId, password } = await body(req);
  if (typeof emailId !== "string" || typeof password !== "string") fail(400, "Email and password are required");

  const user = await User.findOne({ emailId: (emailId as string).trim().toLowerCase() });
  // Same message for both cases, so emails cannot be probed
  if (!user || !(await bcrypt.compare(password as string, user.password))) fail(401, "Invalid credentials");

  const res = NextResponse.json({ user: toSessionUser(user) });
  setAuthCookie(res, String(user!._id));
  return res;
});
