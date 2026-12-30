import validator from "validator";
import type { AdminUser } from "@/lib/types";
import { fail } from "./http";

const EDITABLE = ["firstName", "lastName", "emailId", "age", "gender", "about", "skills"];

export function toAdminUser(user: any): AdminUser {
  return {
    _id: String(user._id),
    firstName: user.firstName,
    lastName: user.lastName ?? "",
    emailId: user.emailId,
    age: user.age ?? undefined,
    gender: user.gender ?? undefined,
    about: user.about ?? undefined,
    skills: user.skills ? [...user.skills] : [],
    isAdmin: user.isAdmin === true,
    createdAt: user.createdAt?.toISOString(),
  };
}

export function strongPassword(value: unknown): string {
  if (typeof value !== "string" || value.length > 72 || !validator.isStrongPassword(value, { minLength: 6 })) {
    fail(400, "Password needs 6+ characters with upper case, lower case, number and symbol");
  }
  return value as string;
}

// Validates the fields an admin sent. Fields that were not sent are left out.
export function userFields(data: Record<string, unknown>) {
  const unknown = Object.keys(data).find((key) => !EDITABLE.includes(key));
  if (unknown) fail(400, `Invalid field: ${unknown}`);

  const out: {
    firstName?: string;
    lastName?: string;
    emailId?: string;
    age?: number;
    gender?: "male" | "female" | "other";
    about?: string;
    skills?: string[];
  } = {};
  const text = (key: string, label: string) => {
    if (typeof data[key] !== "string") fail(400, `Invalid ${label}`);
    return (data[key] as string).trim();
  };

  if ("firstName" in data) {
    out.firstName = text("firstName", "first name");
    if (out.firstName.length < 2) fail(400, "First name needs at least 2 characters");
  }
  if ("lastName" in data) out.lastName = text("lastName", "last name");
  if ("emailId" in data) {
    out.emailId = text("emailId", "email").toLowerCase();
    if (!validator.isEmail(out.emailId)) fail(400, "Invalid email");
  }
  if ("age" in data) {
    const raw = data.age;
    const age = raw === "" || raw === null ? undefined : Number(raw);
    if (age !== undefined && (!Number.isInteger(age) || age < 18 || age > 120)) fail(400, "Age must be 18 to 120");
    out.age = age;
  }
  if ("gender" in data) {
    const gender = text("gender", "gender");
    if (gender && !["male", "female", "other"].includes(gender)) fail(400, "Invalid gender");
    out.gender = (gender || undefined) as typeof out.gender;
  }
  if ("about" in data) out.about = text("about", "about");
  if ("skills" in data) {
    const skills = data.skills;
    if (!Array.isArray(skills) || !skills.every((s) => typeof s === "string")) fail(400, "Skills must be a list");
    out.skills = [...new Set((skills as string[]).map((s) => s.trim()).filter(Boolean))];
    if (out.skills.length > 30 || out.skills.some((s) => s.length > 40)) fail(400, "Up to 30 skills of 40 characters");
  }
  return out;
}
