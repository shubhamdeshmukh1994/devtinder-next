"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import type { AdminUser } from "@/lib/types";

// Without `user` it creates one; with `user` it edits that one
export default function AdminUserForm({ user }: { user?: AdminUser }) {
  const [form, setForm] = useState({
    firstName: user?.firstName ?? "",
    lastName: user?.lastName ?? "",
    emailId: user?.emailId ?? "",
    password: "",
    age: String(user?.age ?? ""),
    gender: user?.gender ?? "",
    skills: user?.skills.join(", ") ?? "",
    about: user?.about ?? "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();

  const set = (name: keyof typeof form, value: string) => setForm({ ...form, [name]: value });
  const field = (name: keyof typeof form, label: string, type = "text") => (
    <label className="form-control w-full my-2">
      <div className="label"><span className="label-text">{label}</span></div>
      <input type={type} value={form[name]} className="input input-bordered w-full" onChange={(e) => set(name, e.target.value)} />
    </label>
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const { password, skills, ...rest } = form;
    const data = { ...rest, skills: skills.split(",") };
    try {
      if (user) await api(`/api/admin/users/${user._id}`, "PATCH", data);
      else await api("/api/admin/users", "POST", { ...data, password });
      router.push("/admin/users");
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <form className="card bg-base-300 shadow-xl max-w-lg mx-auto" onSubmit={submit} noValidate>
      <div className="card-body">
        <h1 className="card-title justify-center">{user ? "Edit user" : "Create user"}</h1>
        {field("firstName", "First Name")}
        {field("lastName", "Last Name")}
        {field("emailId", "Email ID", "email")}
        {!user && field("password", "Temporary password", "password")}
        {field("age", "Age", "number")}
        <label className="form-control w-full my-2">
          <div className="label"><span className="label-text">Gender</span></div>
          <select className="select select-bordered w-full" value={form.gender} onChange={(e) => set("gender", e.target.value)}>
            <option value="">Not set</option>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </select>
        </label>
        {field("skills", "Skills (separated by commas)")}
        <label className="form-control w-full my-2">
          <div className="label"><span className="label-text">About</span></div>
          <textarea className="textarea textarea-bordered w-full" rows={3} maxLength={500} value={form.about} onChange={(e) => set("about", e.target.value)} />
        </label>
        {error && <p className="text-red-500">{error}</p>}
        <div className="card-actions justify-center mt-2">
          <Link href="/admin/users" className="btn">Cancel</Link>
          <button className="btn btn-primary" disabled={busy}>{user ? "Save" : "Create"}</button>
        </div>
      </div>
    </form>
  );
}
