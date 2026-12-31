"use client";

import { useState } from "react";
import ResumeUpload from "@/components/ResumeUpload";
import UserCard from "@/components/UserCard";
import { api } from "@/lib/client/api";
import { setUser, useAppDispatch, useAppSelector } from "@/lib/client/store";
import type { PublicUser } from "@/lib/types";

const toList = (text: string) => text.split(",").map((s) => s.trim()).filter(Boolean);

export default function ProfilePage() {
  const user = useAppSelector((state) => state.user);
  return user ? <EditProfile user={user} /> : null;
}

function EditProfile({ user }: { user: PublicUser }) {
  const [form, setForm] = useState({
    firstName: user.firstName,
    lastName: user.lastName ?? "",
    profilePicture: user.profilePicture,
    age: String(user.age ?? ""),
    gender: user.gender ?? "",
    about: user.about ?? "",
    skills: (user.skills ?? []).join(", "),
    education: user.education ?? "",
    interests: (user.interests ?? []).join(", "),
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const dispatch = useAppDispatch();

  const field = (name: keyof typeof form, label: string) => (
    <label className="form-control w-full max-w-xs my-2">
      <div className="label">
        <span className="label-text">{label}</span>
      </div>
      <input
        value={form[name]}
        className="input input-bordered w-full max-w-xs"
        onChange={(e) => setForm({ ...form, [name]: e.target.value })}
      />
    </label>
  );

  async function save() {
    setError("");
    if (!form.age) return setError("Age is required.");
    try {
      const res = await api<{ user: PublicUser }>("/api/profile", "PATCH", {
        ...form,
        age: Number(form.age),
        skills: toList(form.skills),
        interests: toList(form.interests),
      });
      dispatch(setUser(res.user));
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <div className="flex flex-wrap justify-center items-start gap-10 my-10">
      <div className="card bg-base-300 w-96 shadow-xl">
        <div className="card-body">
          <h2 className="card-title justify-center">Edit Profile</h2>
          {user.isAdmin && (
            <ResumeUpload
              onRead={(found) =>
                // A field the resume did not have keeps its current value
                setForm((current) => ({
                  ...current,
                  skills: found.skills.join(", ") || current.skills,
                  interests: found.interests.join(", ") || current.interests,
                  education: found.education || current.education,
                  about: found.about || current.about,
                }))
              }
            />
          )}
          {field("firstName", "First Name")}
          {field("lastName", "Last Name")}
          {field("profilePicture", "Photo URL")}
          {field("age", "Age")}
          {field("gender", "Gender")}
          {field("about", "About")}
          {field("skills", "Skills (separated by commas)")}
          {field("education", "Education")}
          {field("interests", "Interests (separated by commas)")}
          <p className="text-red-500">{error}</p>
          <div className="card-actions justify-center m-2">
            <button className="btn btn-primary" onClick={save}>Save Profile</button>
          </div>
        </div>
      </div>
      <UserCard user={{ ...user, ...form, age: Number(form.age) || undefined, skills: toList(form.skills), interests: toList(form.interests) }} />
      {saved && (
        <div className="toast toast-top toast-center">
          <div className="alert alert-success">
            <span>Profile saved successfully.</span>
          </div>
        </div>
      )}
    </div>
  );
}
