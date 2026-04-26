import { useState } from "react";
import { postsAPI } from "../../services/api";

export default function CommentSection({ postId, comments: initComments }) {
  const [comments, setComments] = useState(initComments || []);
  const [text,     setText]     = useState("");
  const [loading,  setLoading]  = useState(false);
  const [open,     setOpen]     = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    try {
      const res = await postsAPI.addComment(postId, { content: text });
      setComments((prev) => [...prev, res.data.comment]);
      setText("");
    } catch {}
    finally { setLoading(false); }
  };

  return (
    <div style={{ marginTop: 12 }}>
      <button
        onClick={() => setOpen(!open)}
        className="btn btn-outline btn-sm"
        style={{ marginBottom: open ? 10 : 0 }}
      >
        💬 {comments.length} comment{comments.length !== 1 ? "s" : ""}
      </button>

      {open && (
        <>
          <div style={{ maxHeight: 200, overflowY: "auto", marginBottom: 10 }}>
            {comments.length === 0 && (
              <p style={{ color:"var(--muted)", fontSize:13 }}>No comments yet.</p>
            )}
            {comments.map((c) => (
              <div key={c._id} style={{
                background: "var(--surface2)", borderRadius: 8,
                padding: "8px 12px", marginBottom: 6,
              }}>
                <span style={{ color:"var(--accent)", fontWeight:600, fontSize:13 }}>{c.anonymousName}</span>
                <span style={{ color:"var(--muted)", fontSize:11, marginLeft:8 }}>
                  {new Date(c.createdAt).toLocaleTimeString([], { hour:"2-digit", minute:"2-digit" })}
                </span>
                <p style={{ fontSize:14, marginTop:2 }}>{c.content}</p>
              </div>
            ))}
          </div>
          <form onSubmit={handleSubmit} style={{ display:"flex", gap:8 }}>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Add a comment…"
              maxLength={500}
              style={{ flex: 1 }}
            />
            <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !text.trim()}>
              {loading ? "…" : "Send"}
            </button>
          </form>
        </>
      )}
    </div>
  );
}
