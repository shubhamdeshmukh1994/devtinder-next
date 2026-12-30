"use client";

import { useAppSelector } from "@/lib/client/store";

// Hides the pages from other users. The real check is in each admin API.
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = useAppSelector((state) => state.user);
  if (!user) return null;
  if (!user.isAdmin) return <p className="text-center my-10">This page is for admins only.</p>;
  return <div className="max-w-4xl mx-auto px-4 my-8">{children}</div>;
}
