"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client/api";
import type { AdminUser } from "@/lib/types";

type Result = { users: AdminUser[]; total: number; page: number; pages: number };

export default function AdminUsersPage() {
  const [text, setText] = useState("");
  const [query, setQuery] = useState({ search: "", page: 1 });
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    // Ignore a slow reply that arrives after a newer search
    let current = true;
    setError("");
    api<Result>(`/api/admin/users?${new URLSearchParams({ search: query.search, page: String(query.page) })}`)
      .then((res) => current && setResult(res))
      .catch((err: Error) => current && setError(err.message));
    return () => {
      current = false;
    };
  }, [query]);

  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-2xl font-bold">Users</h1>
        <Link href="/admin/users/new" className="btn btn-primary btn-sm">Create user</Link>
      </div>

      <form
        className="flex gap-2 mb-4"
        onSubmit={(e) => {
          e.preventDefault();
          setQuery({ search: text, page: 1 });
        }}
      >
        <input
          className="input input-bordered w-full"
          placeholder="Search by name or email"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <button className="btn">Search</button>
      </form>

      {error && <p className="text-red-500">{error}</p>}
      {!result && !error && <p>Loading...</p>}
      {result && (
        <>
          <div className="overflow-x-auto bg-base-300 rounded-box">
            <table className="table">
              <thead>
                <tr><th>Name</th><th>Email</th><th>Age</th><th>Skills</th><th></th></tr>
              </thead>
              <tbody>
                {result.users.map((u) => (
                  <tr key={u._id}>
                    <td>
                      {u.firstName} {u.lastName}
                      {u.isAdmin && <span className="badge badge-primary ml-2">admin</span>}
                    </td>
                    <td>{u.emailId}</td>
                    <td>{u.age ?? "-"}</td>
                    <td>{u.skills.join(", ") || "-"}</td>
                    <td><Link href={`/admin/users/${u._id}`} className="link">Edit</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!result.users.length && <p className="text-center my-4">No users found.</p>}
          <div className="flex justify-between items-center mt-4">
            <button className="btn btn-sm" disabled={result.page <= 1} onClick={() => setQuery({ ...query, page: result.page - 1 })}>
              Previous
            </button>
            <span>Page {result.page} of {result.pages} ({result.total} users)</span>
            <button className="btn btn-sm" disabled={result.page >= result.pages} onClick={() => setQuery({ ...query, page: result.page + 1 })}>
              Next
            </button>
          </div>
        </>
      )}
    </>
  );
}
