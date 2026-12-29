"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/client/api";
import { setUser, useAppDispatch } from "@/lib/client/store";
import type { PublicUser } from "@/lib/types";

const EMPTY = { firstName: "", lastName: "", gender: "", age: "", emailId: "", password: "" };

export default function LoginPage() {
  const [form, setForm] = useState(EMPTY);
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();
  const dispatch = useAppDispatch();

  const field = (name: keyof typeof EMPTY, label: string, type = "text") => (
    <label className="form-control w-full max-w-xs my-2">
      <div className="label">
        <span className="label-text">{label}</span>
      </div>
      <input
        type={type}
        value={form[name]}
        className="input input-bordered w-full max-w-xs"
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      />
    </label>
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    try {
      const url = isLogin ? "/api/auth/login" : "/api/auth/signup";
      const res = await api<{ user: PublicUser }>(url, "POST", form);
      dispatch(setUser(res.user));
      router.push(isLogin ? "/" : "/profile");
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="flex justify-center my-10">
      <form className="card bg-base-300 w-96 shadow-xl" onSubmit={submit}>
        <div className="card-body">
          <h2 className="card-title justify-center">{isLogin ? "Login" : "Sign Up"}</h2>
          <div>
            {!isLogin && (
              <>
                {field("firstName", "First Name")}
                {field("lastName", "Last Name")}
                {field("gender", "Gender (male, female, other)")}
                {field("age", "Age", "number")}
              </>
            )}
            {field("emailId", "Email ID", "email")}
            {field("password", "Password", "password")}
          </div>
          <p className="text-red-500">{error}</p>
          <div className="card-actions justify-center m-2">
            <button type="submit" className="btn btn-primary">{isLogin ? "Login" : "Sign Up"}</button>
          </div>
          <button type="button" className="m-auto py-2" onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "New User? Signup Here" : "Existing User? Login Here"}
          </button>
        </div>
      </form>
    </div>
  );
}
