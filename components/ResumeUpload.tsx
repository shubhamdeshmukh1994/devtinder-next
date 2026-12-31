"use client";

import { useState } from "react";
import type { ResumeFields } from "@/lib/types";

export default function ResumeUpload({ onRead }: { onRead: (fields: ResumeFields) => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState({ text: "", error: false });

  async function upload(input: HTMLInputElement) {
    const file = input.files?.[0];
    input.value = ""; // so the same file can be chosen again
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) return setMessage({ text: "The file must be 4 MB or smaller", error: true });

    setBusy(true);
    setMessage({ text: "Reading your resume...", error: false });
    try {
      const body = new FormData();
      body.append("resume", file);
      const res = await fetch("/api/profile/resume", { method: "POST", body });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.message || "Upload failed");
      onRead(json.fields);
      setMessage({ text: "Form filled. Check it, then press Save Profile.", error: false });
    } catch (err) {
      setMessage({ text: (err as Error).message, error: true });
    }
    setBusy(false);
  }

  return (
    <div className="border border-dashed border-base-content/30 rounded-box p-3 my-2">
      <p className="text-sm mb-2">Fill from your resume (PDF, up to 4 MB). Admins only.</p>
      <input
        type="file"
        accept="application/pdf"
        disabled={busy}
        className="file-input file-input-bordered file-input-sm w-full"
        onChange={(e) => upload(e.target)}
      />
      {message.text && <p className={`text-sm mt-2 ${message.error ? "text-red-500" : ""}`}>{message.text}</p>}
    </div>
  );
}
