import { NextResponse } from "next/server";
import { requireConnection, roomName } from "@/lib/server/chat";
import { authRoute, body, fail } from "@/lib/server/http";
import { Chat } from "@/lib/server/models";
import { getRedis } from "@/lib/server/redis";
import type { ChatMessage } from "@/lib/types";

export const GET = authRoute(async (_req, me, { targetUserId }) => {
  await requireConnection(String(me._id), targetUserId);

  const chat: any = await Chat.findOne({ participants: { $all: [me._id, targetUserId] } })
    .populate("messages.senderId", "firstName lastName")
    .lean();

  const messages: ChatMessage[] = (chat?.messages ?? []).map((m: any) => ({
    _id: String(m._id),
    senderId: String(m.senderId?._id),
    firstName: m.senderId?.firstName ?? "Deleted user",
    lastName: m.senderId?.lastName ?? "",
    text: m.text,
    createdAt: new Date(m.createdAt).toISOString(),
  }));
  return NextResponse.json({ messages });
});

// Messages are saved here, then pushed to open sockets through Redis
export const POST = authRoute(async (req, me, { targetUserId }) => {
  await requireConnection(String(me._id), targetUserId);
  const { text } = await body(req);
  if (typeof text !== "string" || !text.trim() || text.length > 2000) fail(400, "Message must be 1-2000 characters");

  const chat = await Chat.findOneAndUpdate(
    { participants: { $all: [me._id, targetUserId] } },
    { $push: { messages: { senderId: me._id, text: (text as string).trim() } } },
    { returnDocument: "after" },
  );
  const saved: any =
    chat ??
    (await Chat.create({
      participants: [me._id, targetUserId],
      messages: [{ senderId: me._id, text: (text as string).trim() }],
    }));

  const last = saved.messages[saved.messages.length - 1];
  const message: ChatMessage = {
    _id: String(last._id),
    senderId: String(me._id),
    firstName: me.firstName,
    lastName: me.lastName ?? "",
    text: last.text,
    createdAt: new Date(last.createdAt).toISOString(),
  };

  try {
    const redis = await getRedis();
    await redis.publish(roomName(String(me._id), targetUserId), JSON.stringify(message));
  } catch (err) {
    console.error("Live delivery failed; message is saved", err);
  }
  return NextResponse.json({ message });
});
