"use client";

import Link from "next/link";
import { api } from "@/lib/client/api";
import { useAppSelector } from "@/lib/client/store";

export default function NavBar() {
  const user = useAppSelector((state) => state.user);

  async function logout() {
    await api("/api/auth/logout", "POST");
    // A full page load clears everything held for the previous user
    window.location.assign("/login");
  }

  return (
    <div className="navbar bg-base-300">
      <div className="flex-1">
        <Link href="/" className="btn btn-ghost text-xl">
          👩‍💻 DevTinder
        </Link>
      </div>
      {user && (
        <div className="flex-none gap-2">
          {user.isAdmin && (
            <Link href="/admin/users" className="btn btn-primary btn-sm">
              Admin Panel
            </Link>
          )}
          <div>Welcome, {user.firstName}</div>
          <div className="dropdown dropdown-end mx-5 flex">
            <div tabIndex={0} role="button" className="btn btn-ghost btn-circle avatar">
              <div className="w-10 rounded-full">
                <img alt="user photo" src={user.profilePicture} />
              </div>
            </div>
            <ul tabIndex={0} className="menu menu-sm dropdown-content bg-base-100 rounded-box z-[1] mt-12 w-52 p-2 shadow">
              <li><Link href="/profile">Profile</Link></li>
              <li><Link href="/connections">Connections</Link></li>
              <li><Link href="/requests">Requests</Link></li>
              <li><button onClick={logout}>Logout</button></li>
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
