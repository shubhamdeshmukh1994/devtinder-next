import { createClient } from "redis";

type Client = Awaited<ReturnType<typeof connect>>;
const globalForRedis = globalThis as unknown as {
  redis?: Promise<Client>;
  subscriber?: Promise<Client>;
};

async function connect() {
  const client = createClient({ url: process.env.REDIS_URL || "redis://localhost:6379" });
  client.on("error", (err) => console.error("Redis error", err.message));
  await client.connect();
  return client;
}

export function getRedis() {
  return (globalForRedis.redis ??= connect().catch((err) => {
    globalForRedis.redis = undefined;
    throw err;
  }));
}

// A subscribed connection cannot run other commands, so it is kept separate
export function getSubscriber() {
  return (globalForRedis.subscriber ??= connect().catch((err) => {
    globalForRedis.subscriber = undefined;
    throw err;
  }));
}
