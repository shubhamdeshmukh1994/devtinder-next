"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import AdminUserForm from "@/components/AdminUserForm";
import { api } from "@/lib/client/api";
import type { AdminUser } from "@/lib/types";

export default function EditUserPage() {
  const { id } = useParams<{ id: string }>();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ user: AdminUser }>(`/api/admin/users/${id}`)
      .then((res) => setUser(res.user))
      .catch((err: Error) => setError(err.message));
  }, [id]);

  if (error) return <p className="text-center text-red-500">{error}</p>;
  return user ? <AdminUserForm key={user._id} user={user} /> : <p className="text-center">Loading...</p>;
}
