import { NextResponse } from "next/server";
import { authRoute } from "@/lib/server/http";
import { ConnectionRequest } from "@/lib/server/models";
import { PUBLIC_FIELDS, toPublicUser } from "@/lib/server/users";

export const GET = authRoute(async (_req, me) => {
  const rows: any[] = await ConnectionRequest.find({ toUserId: me._id, status: "interested" })
    .populate("fromUserId", PUBLIC_FIELDS)
    .lean();

  const requests = rows
    .filter((r) => r.fromUserId)
    .map((r) => ({ _id: String(r._id), fromUserId: toPublicUser(r.fromUserId) }));

  return NextResponse.json({ requests });
});
