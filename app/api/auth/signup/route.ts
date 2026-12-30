import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import validator from "validator";
import { setAuthCookie } from "@/lib/server/auth";
import { body, fail, publicRoute } from "@/lib/server/http";
import { User } from "@/lib/server/models";
import { avatarUrl, toSessionUser } from "@/lib/server/users";

export const POST = publicRoute(async (req) => {
  const { firstName, lastName = "", emailId, password, age, gender } = await body(req);
  if (typeof firstName !== "string" || firstName.trim().length < 2) fail(400, "First name needs at least 2 characters");
  if (typeof lastName !== "string") fail(400, "Invalid last name");
  if (typeof emailId !== "string" || !validator.isEmail(emailId)) fail(400, "Invalid email");
  if (typeof password !== "string" || password.length > 72 || !validator.isStrongPassword(password, { minLength: 6 })) {
    fail(400, "Password needs 6+ characters with upper case, lower case, number and symbol");
  }

  const email = (emailId as string).toLowerCase();
  if (await User.exists({ emailId: email })) fail(409, "That email is already registered");

  const user = await User.create({
    firstName: firstName as string,
    lastName: lastName as string,
    emailId: email,
    password: await bcrypt.hash(password as string, 10),
    age: age ? Number(age) : undefined,
    gender: (gender || undefined) as "male" | "female" | "other" | undefined,
    profilePicture: avatarUrl(firstName as string, lastName as string),
  });

  const res = NextResponse.json({ user: toSessionUser(user) });
  setAuthCookie(res, String(user._id));
  return res;
});
