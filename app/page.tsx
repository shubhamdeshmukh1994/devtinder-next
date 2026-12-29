"use client";

import { useCallback, useEffect, useState } from "react";
import UserCard from "@/components/UserCard";
import { api } from "@/lib/client/api";
import type { PublicUser } from "@/lib/types";

export default function FeedPage() {
  const [feed, setFeed] = useState<PublicUser[] | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    api<{ users: PublicUser[] }>("/api/feed")
      .then((res) => setFeed(res.users))
      .catch((err: Error) => setError(err.message));
  }, []);

  useEffect(load, [load]);

  async function respond(status: "ignored" | "interested", userId: string) {
    setBusy(true);
    setError("");
    try {
      await api(`/api/requests/send/${status}/${userId}`, "POST");
      const rest = feed!.filter((u) => u._id !== userId);
      setFeed(rest.length ? rest : null);
      if (!rest.length) load(); // fetch the next batch
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !feed) return <p className="text-center my-10 text-red-500">{error}</p>;
  if (!feed) return <p className="text-center my-10">Loading...</p>;
  if (!feed.length) return <h1 className="text-center my-10">No new users found!</h1>;

  return (
    <div className="flex flex-col items-center my-10">
      <p className="text-red-500">{error}</p>
      <UserCard user={feed[0]}>
        <button className="btn btn-primary" disabled={busy} onClick={() => respond("ignored", feed[0]._id)}>
          Ignore
        </button>
        <button className="btn btn-secondary" disabled={busy} onClick={() => respond("interested", feed[0]._id)}>
          Interested
        </button>
      </UserCard>
    </div>
  );
}
