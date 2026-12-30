import { NextResponse } from "next/server";
import { toAdminUser, userFields } from "@/lib/server/admin";
import { adminRoute, body, fail, objectId } from "@/lib/server/http";
import { User } from "@/lib/server/models";

async function findUser(id: string) {
  const user = await User.findById(objectId(id));
  if (!user) fail(404, "User not found");
  return user!;
}

export const GET = adminRoute(async (_req, _admin, { id }) => {
  return NextResponse.json({ user: toAdminUser(await findUser(id)) });
});

export const PATCH = adminRoute(async (req, _admin, { id }) => {
  const fields = userFields(await body(req));
  const user = await findUser(id);

  if (fields.emailId && fields.emailId !== user.emailId && (await User.exists({ emailId: fields.emailId }))) {
    fail(409, "That email is already registered");
  }
  user.set(fields);
  await user.save();
  return NextResponse.json({ user: toAdminUser(user) });
});
