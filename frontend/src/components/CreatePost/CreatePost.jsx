import { useState } from "react";
import { postsAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";

export default function CreatePost({ onPostCreated }) {
  const { user }   = useAuth();
  const [content, setContent]   = useState("");
  const [loading, setLoading]   = useState(false);
  const [error,   setError]     = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await postsAPI.create({ content });
      setContent("");
      onPostCreated && onPostCreated(res.data.post);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card">
      <p style={{ fontSize:13, color:"var(--muted)", marginBottom:10 }}>
        Posting as <strong style={{ color:"var(--accent)" }}>{user?.anonymousName}</strong>
      </p>
      <form onSubmit={handleSubmit}>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind? (anonymous)"
          maxLength={1000}
          rows={3}
        />
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginTop:10 }}>
          <span style={{ fontSize:12, color:"var(--muted)" }}>{content.length}/1000</span>
          <button type="submit" className="btn btn-primary btn-sm" disabled={loading || !content.trim()}>
            {loading ? "Posting…" : "Post Anonymously"}
          </button>
        </div>
        {error && <p className="error-msg">{error}</p>}
      </form>
    </div>
  );
}
