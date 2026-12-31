import type { PublicUser } from "@/lib/types";

const SHOWN = 8;

export default function UserCard({ user, children }: { user: PublicUser; children?: React.ReactNode }) {
  const skills = user.skills ?? [];

  return (
    <div className="card bg-base-300 w-96 shadow-xl">
      <figure>
        <img src={user.profilePicture} alt="photo" className="max-h-80 object-cover" />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{`${user.firstName} ${user.lastName ?? ""}`}</h2>
        {user.age && user.gender && <p>{`${user.age}, ${user.gender}`}</p>}
        <p>{user.about}</p>
        {skills.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-2">
            {skills.slice(0, SHOWN).map((skill) => (
              <span key={skill} className="badge badge-outline">{skill}</span>
            ))}
            {skills.length > SHOWN && <span className="badge badge-ghost">+{skills.length - SHOWN} more</span>}
          </div>
        )}
        {children && <div className="card-actions justify-center my-4">{children}</div>}
      </div>
    </div>
  );
}
