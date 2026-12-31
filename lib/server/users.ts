import type { PublicUser } from "@/lib/types";

// Only these fields ever leave the server (never the password hash)
export const PUBLIC_FIELDS = "firstName lastName age gender about profilePicture skills";

export function avatarUrl(firstName?: string, lastName?: string | null) {
  const name = `${firstName || "User"} ${lastName || ""}`.trim();
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`;
}

export function toPublicUser(user: any): PublicUser {
  return {
    _id: String(user._id),
    firstName: user.firstName,
    lastName: user.lastName ?? "",
    age: user.age ?? undefined,
    gender: user.gender ?? undefined,
    about: user.about ?? undefined,
    skills: user.skills ? [...user.skills] : [],
    profilePicture: user.profilePicture || avatarUrl(user.firstName, user.lastName),
  };
}

// For responses about the logged-in user themself; other people never see isAdmin
export function toSessionUser(user: any): PublicUser {
  return {
    ...toPublicUser(user),
    isAdmin: user.isAdmin === true,
    education: user.education ?? "",
    interests: user.interests ? [...user.interests] : [],
  };
}
