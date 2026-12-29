import { NextResponse } from "next/server";
import { authRoute, fail, objectId } from "@/lib/server/http";
import { ConnectionRequest } from "@/lib/server/models";

export const POST = authRoute(async (_req, me, { status, requestId }) => {
  if (status !== "accepted" && status !== "rejected") fail(400, "Invalid status");

  // Only the person who received a pending request can review it
  const updated = await ConnectionRequest.findOneAndUpdate(
    { _id: objectId(requestId), toUserId: me._id, status: "interested" },
    { status: status as "accepted" | "rejected" },
  );
  if (!updated) fail(404, "Pending request not found");

  return NextResponse.json({ message: `Request ${status}` });
});
