import { NextResponse } from "next/server";
import { authRoute } from "@/lib/server/http";
import { ConnectionRequest } from "@/lib/server/models";
import { PUBLIC_FIELDS, toPublicUser } from "@/lib/server/users";

export const GET = authRoute(async (_req, me) => {
  const rows: any[] = await ConnectionRequest.find({
    status: "accepted",
    $or: [{ fromUserId: me._id }, { toUserId: me._id }],
  })
    .populate("fromUserId toUserId", PUBLIC_FIELDS)
    .lean();

  const connections = rows
    .filter((r) => r.fromUserId && r.toUserId) // skip deleted users
    .map((r) => toPublicUser(String(r.fromUserId._id) === String(me._id) ? r.toUserId : r.fromUserId));

  return NextResponse.json({ connections });
});
