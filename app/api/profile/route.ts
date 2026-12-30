import { NextResponse } from "next/server";
import { authRoute, body, fail } from "@/lib/server/http";
import { toSessionUser } from "@/lib/server/users";

const EDITABLE = ["firstName", "lastName", "age", "gender", "profilePicture", "about"];

export const GET = authRoute(async (_req, user) => NextResponse.json({ user: toSessionUser(user) }));

export const PATCH = authRoute(async (req, user) => {
  const data = await body(req);
  if (!Object.keys(data).every((key) => EDITABLE.includes(key))) fail(400, "Invalid update field");
  if (data.profilePicture && !/^https?:\/\//i.test(String(data.profilePicture))) {
    fail(400, "Photo URL must start with http:// or https://");
  }
  if (data.gender === "") data.gender = undefined;

  user.set(data);
  await user.save();
  return NextResponse.json({ user: toSessionUser(user) });
});
