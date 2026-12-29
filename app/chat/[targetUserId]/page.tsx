"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { useAppSelector } from "@/lib/client/store";
import { useChat } from "@/lib/client/useChat";

export default function ChatPage() {
  const { targetUserId } = useParams<{ targetUserId: string }>();
  const user = useAppSelector((state) => state.user);
  const { messages, live, error, send } = useChat(targetUserId);
  const [text, setText] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!text.trim()) return;
    if (await send(text)) setText("");
  }

  return (
    <div className="w-3/4 mx-auto border border-gray-600 my-5 h-[65vh] flex flex-col">
      <h1 className="p-5 border-b border-gray-600 flex justify-between">
        Chat <span className="text-xs opacity-60">{live ? "Live" : "Checking every 3s"}</span>
      </h1>
      <div className="flex-1 overflow-y-auto p-5">
        {messages.map((msg) => (
          <div key={msg._id} className={"chat " + (msg.senderId === user?._id ? "chat-end" : "chat-start")}>
            <div className="chat-header">
              {`${msg.firstName} ${msg.lastName}`}
              <time className="text-xs opacity-50"> {new Date(msg.createdAt).toLocaleString()}</time>
            </div>
            <div className="chat-bubble">{msg.text}</div>
          </div>
        ))}
      </div>
      <p className="px-5 text-red-500">{error}</p>
      <form className="p-5 border-t border-gray-600 flex items-center gap-2" onSubmit={submit}>
        <input value={text} onChange={(e) => setText(e.target.value)} className="flex-1 border border-gray-500 rounded p-2" />
        <button type="submit" className="btn btn-secondary">Send</button>
      </form>
    </div>
  );
}
