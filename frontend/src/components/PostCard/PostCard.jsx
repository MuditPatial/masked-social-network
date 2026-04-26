import { useState } from "react";
import { postsAPI, adminAPI } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import CommentSection from "../CommentSection/CommentSection";

export default function PostCard({ post: initPost, onDeleted }) {
  const { user }  = useAuth();
  const [post,    setPost]    = useState(initPost);
  const [loading, setLoading] = useState(false);

  const handleLike = async () => {
    try {
      const res = await postsAPI.toggleLike(post._id);
      setPost((p) => ({ ...p, likesCount: res.data.likesCount, likedByMe: res.data.likedByMe }));
    } catch {}
  };

  const handleDelete = async () => {
    if (!window.confirm("Delete this post?")) return;
    setLoading(true);
    try {
      await postsAPI.deletePost(post._id);
      onDeleted && onDeleted(post._id);
    } catch {}
    finally { setLoading(false); }
  };

  const handleReport = async () => {
    const reason = window.prompt("Reason for report:");
    if (!reason) return;
    try {
      await adminAPI.fileReport({ targetType: "post", targetId: post._id, reason });
      alert("Report submitted.");
    } catch {}
  };

  const timeAgo = (date) => {
    const s = Math.floor((Date.now() - new Date(date)) / 1000);
    if (s < 60)   return `${s}s`;
    if (s < 3600) return `${Math.floor(s/60)}m`;
    if (s < 86400)return `${Math.floor(s/3600)}h`;
    return `${Math.floor(s/86400)}d`;
  };

  return (
    <div className="card">
      {/* Header */}
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:10 }}>
        <div>
          <span style={{ fontWeight:700, color:"var(--accent)" }}>{post.anonymousName}</span>
          {post.realUsername && (
            <span style={{
              marginLeft:8, fontSize:12, color:"var(--success)",
              background:"rgba(78,203,113,0.1)", padding:"2px 8px", borderRadius:20
            }}>
              ✓ {post.realUsername}
            </span>
          )}
        </div>
        <span style={{ color:"var(--muted)", fontSize:12 }}>{timeAgo(post.createdAt)}</span>
      </div>

      {/* Content */}
      <p style={{ lineHeight:1.7, marginBottom:14 }}>{post.content}</p>

      {/* Actions */}
      <div style={{ display:"flex", gap:8, flexWrap:"wrap" }}>
        <button
          onClick={handleLike}
          className={`btn btn-sm ${post.likedByMe ? "btn-primary" : "btn-outline"}`}
        >
          ❤️ {post.likesCount}
        </button>

        {!post.isOwner && (
          <button onClick={handleReport} className="btn btn-outline btn-sm" style={{ marginLeft:"auto" }}>
            🚩
          </button>
        )}
        {(post.isOwner || user?.role === "admin") && (
          <button onClick={handleDelete} className="btn btn-danger btn-sm" disabled={loading}>
            🗑 Delete
          </button>
        )}
      </div>

      <CommentSection postId={post._id} comments={post.comments} />
    </div>
  );
}
