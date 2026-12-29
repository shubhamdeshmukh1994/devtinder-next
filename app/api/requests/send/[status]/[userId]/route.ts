import { after, NextResponse } from "next/server";
import { sendEmail } from "@/lib/server/email";
import { authRoute, fail, objectId } from "@/lib/server/http";
import { ConnectionRequest, User } from "@/lib/server/models";

export const POST = authRoute(async (_req, me, { status, userId }) => {
  if (status !== "ignored" && status !== "interested") fail(400, "Invalid status");
  objectId(userId);
  if (userId === String(me._id)) fail(400, "You cannot send a request to yourself");

  const target = await User.findById(userId);
  if (!target) fail(404, "User not found");

  const existing = await ConnectionRequest.exists({
    $or: [
      { fromUserId: me._id, toUserId: userId },
      { fromUserId: userId, toUserId: me._id },
    ],
  });
  if (existing) fail(400, "A request already exists between these users");

  await ConnectionRequest.create({ fromUserId: me._id, toUserId: userId, status: status as "ignored" | "interested" });

  if (status === "interested") {
    // Runs after the response is sent (replaces the Kafka event)
    after(() =>
      sendEmail(target!.emailId, "New connection request", `${me.firstName} wants to connect with you on DevTinder.`),
    );
  }
  return NextResponse.json({ message: "Request sent" });
});
