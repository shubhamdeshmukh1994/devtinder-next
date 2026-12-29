"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { api, ApiError } from "@/lib/client/api";
import { setUser, useAppDispatch, useAppSelector } from "@/lib/client/store";
import type { PublicUser } from "@/lib/types";
import Footer from "./Footer";
import NavBar from "./NavBar";

// Loads the logged-in user and keeps logged-out visitors on /login
export default function Shell({ children }: { children: React.ReactNode }) {
  const user = useAppSelector((state) => state.user);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const isLogin = usePathname() === "/login";
  const [error, setError] = useState("");

  useEffect(() => {
    if (user || isLogin) return;
    api<{ user: PublicUser }>("/api/profile")
      .then((res) => dispatch(setUser(res.user)))
      .catch((err: ApiError) => {
        if (err.status === 401) router.replace("/login");
        else setError(err.message);
      });
  }, [user, isLogin, dispatch, router]);

  return (
    <div className="pb-24">
      <NavBar />
      {user || isLogin ? children : <p className="text-center my-10">{error || "Loading..."}</p>}
      <Footer />
    </div>
  );
}
