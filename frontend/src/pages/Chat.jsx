import { useState, useEffect } from "react";
import { chatAPI } from "../services/api";
import ChatBox from "../components/ChatBox/ChatBox";

export default function Chat() {
  const [conversations, setConversations] = useState([]);
  const [selected,      setSelected]      = useState(null);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const res = await chatAPI.getList();
        setConversations(res.data.conversations);
        if (res.data.conversations.length > 0) setSelected(res.data.conversations[0]);
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  return (
    <div className="page-wrapper" style={{ paddingTop:60 }}>
      <div style={{
        maxWidth:960, margin:"0 auto", padding:"0 16px",
        display:"grid", gridTemplateColumns:"260px 1fr", gap:0,
        height:"calc(100vh - 60px)",
      }}>
        {/* Sidebar */}
        <div style={{
          background:"var(--surface)", borderRight:"1px solid var(--border)",
          overflowY:"auto", padding:"16px 0"
        }}>
          <h3 style={{ padding:"0 16px 12px", fontSize:14, color:"var(--muted)", fontWeight:700, letterSpacing:".4px" }}>
            MESSAGES
          </h3>
          {loading ? (
            <p style={{ padding:"0 16px", color:"var(--muted)", fontSize:13 }}>Loading…</p>
          ) : conversations.length === 0 ? (
            <p style={{ padding:"0 16px", color:"var(--muted)", fontSize:13 }}>
              No conversations yet.<br />Accept a connection to start chatting.
            </p>
          ) : (
            conversations.map((c) => (
              <button key={c._id} onClick={() => setSelected(c)} style={{
                width:"100%", textAlign:"left", padding:"10px 16px",
                background: selected?._id === c._id ? "rgba(124,106,247,0.12)" : "transparent",
                border:"none", cursor:"pointer", color:"var(--text)",
                borderLeft: selected?._id === c._id ? "3px solid var(--accent)" : "3px solid transparent",
              }}>
                <div style={{ fontWeight:600, color:"var(--accent)", fontSize:14 }}>{c.anonymousName}</div>
                {c.realUsername && (
                  <div style={{ fontSize:11, color:"var(--success)", marginTop:2 }}>{c.realUsername}</div>
                )}
              </button>
            ))
          )}
        </div>

        {/* Chat area */}
        <div style={{ background:"var(--bg)", display:"flex", flexDirection:"column" }}>
          <ChatBox partner={selected} />
        </div>
      </div>
    </div>
  );
}
