import type { PublicUser } from "@/lib/types";

export default function UserCard({ user, children }: { user: PublicUser; children?: React.ReactNode }) {
  return (
    <div className="card bg-base-300 w-96 shadow-xl">
      <figure>
        <img src={user.profilePicture} alt="photo" className="max-h-80 object-cover" />
      </figure>
      <div className="card-body">
        <h2 className="card-title">{`${user.firstName} ${user.lastName ?? ""}`}</h2>
        {user.age && user.gender && <p>{`${user.age}, ${user.gender}`}</p>}
        <p>{user.about}</p>
        {children && <div className="card-actions justify-center my-4">{children}</div>}
      </div>
    </div>
  );
}
