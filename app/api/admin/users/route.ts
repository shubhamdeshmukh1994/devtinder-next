import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { strongPassword, toAdminUser, userFields } from "@/lib/server/admin";
import { adminRoute, body, fail } from "@/lib/server/http";
import { User } from "@/lib/server/models";
import { avatarUrl } from "@/lib/server/users";

const PAGE_SIZE = 20;

export const GET = adminRoute(async (req) => {
  const query = req.nextUrl.searchParams;
  const page = Math.max(1, Math.floor(Number(query.get("page"))) || 1);

  // Every word typed must appear in the first name, last name or email
  const words = (query.get("search") ?? "").trim().slice(0, 80).split(/\s+/).filter(Boolean);
  const filter = words.length
    ? {
        $and: words.map((word) => {
          const match = new RegExp(word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
          return { $or: [{ firstName: match }, { lastName: match }, { emailId: match }] };
        }),
      }
    : {};

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1, _id: -1 }).skip((page - 1) * PAGE_SIZE).limit(PAGE_SIZE),
    User.countDocuments(filter),
  ]);

  return NextResponse.json({
    users: users.map(toAdminUser),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  });
});

export const POST = adminRoute(async (req) => {
  const { password, ...data } = await body(req);
  const fields = userFields(data);
  if (!fields.firstName || !fields.emailId) fail(400, "First name and email are required");
  const hash = await bcrypt.hash(strongPassword(password), 10);

  if (await User.exists({ emailId: fields.emailId })) fail(409, "That email is already registered");
  const user = await User.create({
    ...fields,
    password: hash,
    profilePicture: avatarUrl(fields.firstName, fields.lastName),
  });

  return NextResponse.json({ user: toAdminUser(user) }, { status: 201 });
});
