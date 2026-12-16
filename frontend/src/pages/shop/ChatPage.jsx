import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { chatApi } from "@/lib/api/chat.api";
import { useAuth } from "@/hooks/useAuth";
import { useNotifications } from "@/hooks/useNotifications";

const ChatPage = () => {
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { socket } = useNotifications();

  const initialRoom = searchParams.get("room") || "";
  const initialShopId = searchParams.get("shopId") || "";
  const initialShopName = searchParams.get("shopName") || "";

  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(initialRoom);
  const [activeShopId, setActiveShopId] = useState(initialShopId);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const endRef = useRef(null);

  useEffect(() => {
    chatApi
      .listRooms()
      .then((list) => {
        setRooms(list);
        if (!activeRoom && list.length > 0) {
          setActiveRoom(list[0].roomId);
          setActiveShopId(list[0].shopId || "");
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!activeRoom) return undefined;

    chatApi
      .listMessages(activeRoom)
      .then((list) => setMessages(list))
      .catch(() => setMessages([]));

    if (socket) {
      socket.emit("chat:join", activeRoom);
      const handler = (msg) => {
        if (msg.roomId === activeRoom) {
          setMessages((prev) =>
            prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
          );
        }
      };
      socket.on("chat:message", handler);
      return () => {
        socket.emit("chat:leave", activeRoom);
        socket.off("chat:message", handler);
      };
    }
    return undefined;
  }, [activeRoom, socket]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!activeRoom || !text.trim()) return;
    try {
      const msg = await chatApi.sendMessage(activeRoom, {
        content: text.trim(),
        shopId: activeShopId || undefined,
      });
      setMessages((prev) =>
        prev.some((m) => m._id === msg._id) ? prev : [...prev, msg]
      );
      setText("");
    } catch (error) {
      toast.error(error.message || "Failed to send message");
    }
  };

  return (
    <div
      style={{
        maxWidth: "1100px",
        margin: "30px auto",
        padding: "0 20px",
        display: "grid",
        gridTemplateColumns: "280px 1fr",
        gap: "20px",
        minHeight: "520px",
      }}
    >
      <div style={{ border: "1px solid #e5e7eb", borderRadius: "10px", padding: "14px", background: "#fff" }}>
        <h3 style={{ marginTop: 0 }}>Conversations</h3>
        {rooms.length === 0 && !initialRoom && (
          <p style={{ fontSize: "13px", color: "#6b7280" }}>
            No conversations yet. Visit any Shop page to start chatting!
          </p>
        )}
        {initialRoom && !rooms.some((r) => r.roomId === initialRoom) && (
          <div
            onClick={() => {
              setActiveRoom(initialRoom);
              setActiveShopId(initialShopId);
            }}
            style={{
              padding: "10px",
              borderRadius: "8px",
              cursor: "pointer",
              background: activeRoom === initialRoom ? "#eef2ff" : "#f9fafb",
              marginBottom: "8px",
            }}
          >
            <strong>{initialShopName || "New Shop Chat"}</strong>
          </div>
        )}
        {rooms.map((r) => (
          <div
            key={r.roomId}
            onClick={() => {
              setActiveRoom(r.roomId);
              setActiveShopId(r.shopId || "");
            }}
            style={{
              padding: "10px",
              borderRadius: "8px",
              cursor: "pointer",
              background: activeRoom === r.roomId ? "#eef2ff" : "#f9fafb",
              marginBottom: "8px",
            }}
          >
            <div style={{ fontWeight: 600, fontSize: "13px" }}>{r.lastSender}</div>
            <div style={{ fontSize: "12px", color: "#6b7280", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {r.lastMessage}
            </div>
          </div>
        ))}
      </div>

      <div
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: "10px",
          background: "#fff",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div style={{ padding: "14px 18px", borderBottom: "1px solid #e5e7eb", fontWeight: 600 }}>
          {activeRoom ? `Realtime Chat (${initialShopName || activeRoom})` : "Select a conversation"}
        </div>
        <div style={{ flex: 1, padding: "16px", overflowY: "auto", maxHeight: "400px" }}>
          {messages.map((m) => {
            const mine = m.senderId === user?.id;
            return (
              <div
                key={m._id}
                style={{
                  display: "flex",
                  justifyContent: mine ? "flex-end" : "flex-start",
                  marginBottom: "10px",
                }}
              >
                <div
                  style={{
                    maxWidth: "70%",
                    padding: "10px 14px",
                    borderRadius: "12px",
                    background: mine ? "#6079ff" : "#f3f4f6",
                    color: mine ? "#fff" : "#111827",
                  }}
                >
                  <div style={{ fontSize: "11px", opacity: 0.8, marginBottom: "2px" }}>
                    {m.senderName} ({m.senderRole})
                  </div>
                  <div>{m.content}</div>
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
        <form
          onSubmit={handleSend}
          style={{
            display: "flex",
            gap: "10px",
            padding: "12px",
            borderTop: "1px solid #e5e7eb",
          }}
        >
          <input
            type="text"
            placeholder="Type a message..."
            value={text}
            onChange={(e) => setText(e.target.value)}
            disabled={!activeRoom}
            style={{ flex: 1, padding: "10px 14px", borderRadius: "8px", border: "1px solid #d1d5db" }}
          />
          <button
            type="submit"
            disabled={!activeRoom}
            style={{
              padding: "10px 20px",
              background: "#6079ff",
              color: "#fff",
              border: "none",
              borderRadius: "8px",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatPage;
