"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import PersonRow from "@/components/PersonRow";
import { api } from "@/lib/client/api";
import type { PublicUser } from "@/lib/types";

export default function ConnectionsPage() {
  const [connections, setConnections] = useState<PublicUser[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ connections: PublicUser[] }>("/api/connections")
      .then((res) => setConnections(res.connections))
      .catch((err: Error) => setError(err.message));
  }, []);

  if (error) return <p className="text-center my-10 text-red-500">{error}</p>;
  if (!connections) return <p className="text-center my-10">Loading...</p>;
  if (!connections.length) return <h1 className="text-center my-10">No Connections Found</h1>;

  return (
    <div className="my-10">
      <h1 className="text-center font-bold text-3xl">Connections</h1>
      {connections.map((person) => (
        <PersonRow key={person._id} person={person}>
          <Link href={`/chat/${person._id}`} className="btn btn-primary">Chat</Link>
        </PersonRow>
      ))}
    </div>
  );
}
