import { useState, useEffect, useRef } from "react";
import { chatAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function ChatBox({ partner }) {
  const { user }   = useAuth();
  const [messages, setMessages] = useState([]);
  const [text,     setText]     = useState("");
  const [loading,  setLoading]  = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!partner) return;
    const load = async () => {
      setLoading(true);
      try {
        const res = await chatAPI.getConversation(partner._id);
        setMessages(res.data.messages);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, [partner]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    try {
      const res = await chatAPI.send(partner._id, { message: text });
      setMessages((prev) => [...prev, res.data.message]);
      setText("");
    } catch {}
  };

  if (!partner) {
    return (
      <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"100%", color:"var(--muted)" }}>
        Select a conversation
      </div>
    );
  }

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"100%" }}>
      {/* Header */}
      <div style={{ padding:"12px 16px", borderBottom:"1px solid var(--border)", background:"var(--surface)" }}>
        <span style={{ fontWeight:700, color:"var(--accent)" }}>{partner.anonymousName}</span>
        {partner.realUsername && (
          <span style={{ marginLeft:8, fontSize:12, color:"var(--success)" }}>({partner.realUsername})</span>
        )}
      </div>

      {/* Messages */}
      <div style={{ flex:1, overflowY:"auto", padding:16 }}>
        {loading ? (
          <p style={{ color:"var(--muted)", textAlign:"center" }}>Loading…</p>
        ) : messages.length === 0 ? (
          <p style={{ color:"var(--muted)", textAlign:"center" }}>No messages yet. Say hi!</p>
        ) : (
          messages.map((m) => {
            const isMe = String(m.senderId) === String(user?.id);
            return (
              <div key={m._id} style={{
                display:"flex", justifyContent: isMe ? "flex-end" : "flex-start",
                marginBottom:8
              }}>
                <div style={{
                  maxWidth:"70%", padding:"8px 14px", borderRadius:14,
                  background: isMe ? "var(--accent)" : "var(--surface2)",
                  color: isMe ? "#fff" : "var(--text)",
                  fontSize:14,
                }}>
                  {m.message}
                  <div style={{ fontSize:10, opacity:0.6, marginTop:2, textAlign:"right" }}>
                    {new Date(m.createdAt).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" })}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form onSubmit={handleSend} style={{
        padding:"12px 16px", borderTop:"1px solid var(--border)",
        display:"flex", gap:8
      }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          style={{ flex:1 }}
        />
        <button type="submit" className="btn btn-primary btn-sm" disabled={!text.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}
