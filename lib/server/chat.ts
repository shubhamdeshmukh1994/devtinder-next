import { ConnectionRequest } from "./models";
import { fail, objectId } from "./http";

export const roomName = (a: string, b: string) => `chat:${[a, b].sort().join(":")}`;

// Chat is only for users with an accepted connection
export async function requireConnection(userId: string, targetUserId: string) {
  objectId(targetUserId);
  const connected = await ConnectionRequest.exists({
    status: "accepted",
    $or: [
      { fromUserId: userId, toUserId: targetUserId },
      { fromUserId: targetUserId, toUserId: userId },
    ],
  });
  if (!connected) fail(403, "You are not connected with this user");
}
