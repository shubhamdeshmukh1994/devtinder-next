import { useCallback, useEffect, useState } from "react";
import type { ChatMessage } from "@/lib/types";
import { api } from "./api";

// Adds messages without duplicates, oldest first
function merge(current: ChatMessage[], incoming: ChatMessage[]) {
  const byId = new Map([...current, ...incoming].map((m) => [m._id, m]));
  return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export function useChat(targetUserId: string) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [live, setLive] = useState(false);
  const [error, setError] = useState("");
  const url = `/api/chat/${targetUserId}`;

  useEffect(() => {
    let socket: WebSocket | undefined;
    let timer: ReturnType<typeof setTimeout>;
    let stopped = false;
    let connected = false;
    let delay = 1000;

    const loadHistory = () =>
      api<{ messages: ChatMessage[] }>(url)
        .then((res) => !stopped && setMessages((m) => merge(m, res.messages)))
        .catch((err: Error) => !stopped && setError(err.message));

    function open() {
      const scheme = window.location.protocol === "https:" ? "wss" : "ws";
      socket = new WebSocket(`${scheme}://${window.location.host}/api/chat/ws?with=${targetUserId}`);
      socket.onmessage = (event) => {
        const data = JSON.parse(event.data);
        if (data.type === "ready") {
          delay = 1000;
          connected = true;
          setLive(true);
          loadHistory(); // picks up anything sent while disconnected
        } else {
          setMessages((m) => merge(m, [data]));
        }
      };
      // Vercel closes sockets at the function time limit, so reconnect
      socket.onclose = () => {
        connected = false;
        setLive(false);
        if (stopped) return;
        timer = setTimeout(open, delay);
        delay = Math.min(delay * 2, 30000);
      };
    }

    loadHistory();
    open();
    // Without a live socket (next dev, or while reconnecting) check for new messages instead
    const poll = setInterval(() => {
      if (!connected && document.visibilityState === "visible") loadHistory();
    }, 3000);
    return () => {
      stopped = true;
      clearTimeout(timer);
      clearInterval(poll);
      socket?.close();
    };
  }, [url, targetUserId]);

  const send = useCallback(
    async (text: string) => {
      setError("");
      try {
        const res = await api<{ message: ChatMessage }>(url, "POST", { text });
        setMessages((m) => merge(m, [res.message]));
        return true;
      } catch (err) {
        setError((err as Error).message);
        return false;
      }
    },
    [url],
  );

  return { messages, live, error, send };
}
