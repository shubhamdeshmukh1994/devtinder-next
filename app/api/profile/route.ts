import { NextResponse } from "next/server";
import { authRoute, body, fail } from "@/lib/server/http";
import { toSessionUser } from "@/lib/server/users";

const EDITABLE = ["firstName", "lastName", "age", "gender", "profilePicture", "about", "skills", "education", "interests"];

export const GET = authRoute(async (_req, user) => NextResponse.json({ user: toSessionUser(user) }));

export const PATCH = authRoute(async (req, user) => {
  const data = await body(req);
  if (!Object.keys(data).every((key) => EDITABLE.includes(key))) fail(400, "Invalid update field");
  if (data.profilePicture && !/^https?:\/\//i.test(String(data.profilePicture))) {
    fail(400, "Photo URL must start with http:// or https://");
  }
  if (data.gender === "") data.gender = undefined;
  for (const key of ["skills", "interests"]) {
    if (!(key in data)) continue;
    const items = data[key];
    if (!Array.isArray(items) || !items.every((s) => typeof s === "string")) fail(400, `${key} must be a list`);
    const clean = [...new Set((items as string[]).map((s) => s.trim()).filter(Boolean))];
    if (clean.length > 30 || clean.some((s) => s.length > 40)) fail(400, `Up to 30 ${key} of 40 characters`);
    data[key] = clean;
  }
  if ("education" in data && (typeof data.education !== "string" || data.education.length > 200)) {
    fail(400, "Education must be up to 200 characters");
  }

  user.set(data);
  await user.save();
  return NextResponse.json({ user: toSessionUser(user) });
});
