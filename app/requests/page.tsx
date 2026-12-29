"use client";

import { useEffect, useState } from "react";
import PersonRow from "@/components/PersonRow";
import { api } from "@/lib/client/api";
import type { ConnectionRequestItem } from "@/lib/types";

export default function RequestsPage() {
  const [requests, setRequests] = useState<ConnectionRequestItem[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ requests: ConnectionRequestItem[] }>("/api/requests")
      .then((res) => setRequests(res.requests))
      .catch((err: Error) => setError(err.message));
  }, []);

  async function review(status: "accepted" | "rejected", id: string) {
    setError("");
    try {
      await api(`/api/requests/review/${status}/${id}`, "POST");
      setRequests((list) => list!.filter((r) => r._id !== id));
    } catch (err) {
      setError((err as Error).message);
    }
  }

  if (!requests) return <p className="text-center my-10">{error || "Loading..."}</p>;

  return (
    <div className="my-10">
      <p className="text-center text-red-500">{error}</p>
      <h1 className="text-center font-bold text-3xl">
        {requests.length ? "Connection Requests" : "No Requests Found"}
      </h1>
      {requests.map((r) => (
        <PersonRow key={r._id} person={r.fromUserId}>
          <div>
            <button className="btn btn-primary mx-2" onClick={() => review("rejected", r._id)}>Reject</button>
            <button className="btn btn-secondary mx-2" onClick={() => review("accepted", r._id)}>Accept</button>
          </div>
        </PersonRow>
      ))}
    </div>
  );
}
