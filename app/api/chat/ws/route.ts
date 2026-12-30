import { upgradeWebSocket } from "@vercel/functions";
import { NextRequest } from "next/server";
import { getCurrentUser } from "@/lib/server/auth";
import { requireConnection, roomName } from "@/lib/server/chat";
import { handleError } from "@/lib/server/http";
import { getSubscriber } from "@/lib/server/redis";

export const maxDuration = 300;

// Receive-only socket: /api/chat/ws?with=<userId>
export async function GET(req: NextRequest) {
  // Browsers send cookies on cross-site sockets too, so check the origin
  const origin = req.headers.get("origin");
  if (!origin || new URL(origin).host !== req.headers.get("host")) {
    return new Response("Forbidden", { status: 403 });
  }
  try {
    const user = await getCurrentUser(req);
    if (!user) return new Response("Please log in", { status: 401 });

    const targetUserId = req.nextUrl.searchParams.get("with") ?? "";
    await requireConnection(String(user._id), targetUserId);

    const room = roomName(String(user._id), targetUserId);
    const subscriber = await getSubscriber();

    return upgradeWebSocket(async (ws) => {
      const forward = (message: string) => ws.send(message);
      ws.on("close", () => {
        subscriber.unsubscribe(room, forward).catch((err) => console.error("Unsubscribe failed", err));
      });
      try {
        await subscriber.subscribe(room, forward);
        ws.send(JSON.stringify({ type: "ready" }));
      } catch (err) {
        console.error("Subscribe failed", err);
        ws.close(1011, "Chat is unavailable");
      }
    });
  } catch (err) {
    return handleError(err);
  }
}
