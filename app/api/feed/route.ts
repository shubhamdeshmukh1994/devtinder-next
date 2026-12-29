import { NextResponse } from "next/server";
import { authRoute } from "@/lib/server/http";
import { ConnectionRequest, User } from "@/lib/server/models";
import { PUBLIC_FIELDS, toPublicUser } from "@/lib/server/users";

// Everyone except me and anyone I already share a request with
export const GET = authRoute(async (_req, me) => {
  const requests = await ConnectionRequest.find({ $or: [{ fromUserId: me._id }, { toUserId: me._id }] })
    .select("fromUserId toUserId")
    .lean();

  const hidden = [me._id, ...requests.flatMap((r) => [r.fromUserId, r.toUserId])];
  const users = await User.find({ _id: { $nin: hidden } }).select(PUBLIC_FIELDS).limit(10).lean();

  return NextResponse.json({ users: users.map(toPublicUser) });
});
