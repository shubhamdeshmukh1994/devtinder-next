import type { PublicUser } from "@/lib/types";

export default function PersonRow({ person, children }: { person: PublicUser; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-4 m-4 p-4 rounded-lg bg-base-300 max-w-2xl mx-auto">
      <img alt="photo" className="w-20 h-20 rounded-full object-cover" src={person.profilePicture} />
      <div className="text-left flex-1">
        <h2 className="font-bold text-xl">{`${person.firstName} ${person.lastName ?? ""}`}</h2>
        {person.age && person.gender && <p>{`${person.age}, ${person.gender}`}</p>}
        <p>{person.about}</p>
      </div>
      {children}
    </div>
  );
}
