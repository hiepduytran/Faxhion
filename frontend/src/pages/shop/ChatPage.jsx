import { useEffect, useState, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { Input, Button, Avatar, Empty } from "antd";
import { SendOutlined, MessageOutlined, ShopOutlined } from "@ant-design/icons";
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
        setRooms(list || []);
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
      .then((list) => setMessages(list || []))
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
    <div className="lazada-container py-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 min-h-[540px]">
        {/* Left: Conversations List */}
        <div className="md:col-span-4 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-[#0F146D] text-white font-bold text-sm flex items-center gap-2">
            <MessageOutlined /> Messages
          </div>

          <div className="p-2.5 space-y-1.5 flex-1 overflow-y-auto">
            {rooms.length === 0 && !initialRoom && (
              <div className="py-10">
                <Empty
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                  description="No conversations yet. Visit any Shop page to chat!"
                />
              </div>
            )}

            {initialRoom && !rooms.some((r) => r.roomId === initialRoom) && (
              <div
                onClick={() => {
                  setActiveRoom(initialRoom);
                  setActiveShopId(initialShopId);
                }}
                className={`p-3 rounded-md cursor-pointer flex items-center gap-3 ${
                  activeRoom === initialRoom
                    ? "bg-orange-50 dark:bg-orange-950/30 border border-[#F57224]"
                    : "hover:bg-slate-50 dark:hover:bg-slate-800"
                }`}
              >
                <Avatar icon={<ShopOutlined />} className="bg-[#F57224]" />
                <strong className="text-sm">
                  {initialShopName || "New Shop Chat"}
                </strong>
              </div>
            )}

            {rooms.map((r) => {
              const active = activeRoom === r.roomId;
              return (
                <div
                  key={r.roomId}
                  onClick={() => {
                    setActiveRoom(r.roomId);
                    setActiveShopId(r.shopId || "");
                  }}
                  className={`p-3 rounded-md cursor-pointer flex items-center gap-3 transition-colors ${
                    active
                      ? "bg-orange-50 dark:bg-orange-950/30 border border-[#F57224]"
                      : "hover:bg-slate-50 dark:hover:bg-slate-800 border border-transparent"
                  }`}
                >
                  <Avatar
                    icon={<ShopOutlined />}
                    className={active ? "bg-[#F57224]" : "bg-[#0F146D]"}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">
                      {r.lastSender}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {r.lastMessage}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Active Chat Thread */}
        <div className="md:col-span-8 bg-white dark:bg-slate-900 rounded-md border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col overflow-hidden">
          <div className="px-5 py-3.5 border-b border-slate-100 dark:border-slate-800 font-bold text-sm text-slate-900 dark:text-slate-100">
            {activeRoom
              ? `Realtime Chat — ${initialShopName || activeRoom}`
              : "Select a conversation"}
          </div>

          <div className="flex-1 p-4 overflow-y-auto max-h-[420px] space-y-3 bg-slate-50/50 dark:bg-slate-950/30">
            {messages.map((m) => {
              const mine = m.senderId === user?.id;
              return (
                <div
                  key={m._id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[75%] px-3.5 py-2.5 rounded-xl text-sm shadow-sm ${
                      mine
                        ? "bg-[#F57224] text-white rounded-br-none"
                        : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-none"
                    }`}
                  >
                    <div
                      className={`text-[11px] mb-0.5 ${
                        mine ? "text-white/80" : "text-slate-400"
                      }`}
                    >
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
            className="p-3 border-t border-slate-100 dark:border-slate-800 flex gap-2 bg-white dark:bg-slate-900"
          >
            <Input
              size="large"
              placeholder="Type your message..."
              value={text}
              onChange={(e) => setText(e.target.value)}
              disabled={!activeRoom}
            />
            <Button
              type="primary"
              htmlType="submit"
              size="large"
              icon={<SendOutlined />}
              disabled={!activeRoom}
              className="bg-[#F57224] hover:bg-[#D85B12] border-0 font-semibold"
            >
              Send
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;
