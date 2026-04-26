import { useState, useEffect, useCallback } from "react";
import { postsAPI, connectionsAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";
import CreatePost from "../components/CreatePost/CreatePost";
import PostCard from "../components/PostCard/PostCard";
import ConnectionRequestCard from "../components/ConnectionRequestCard/ConnectionRequestCard";

export default function Home() {
  const { user, refreshUser } = useAuth();
  const [posts,    setPosts]    = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [page,     setPage]     = useState(1);
  const [hasMore,  setHasMore]  = useState(true);

  const loadPosts = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const res = await postsAPI.getFeed(p);
      if (p === 1) setPosts(res.data.posts);
      else setPosts((prev) => [...prev, ...res.data.posts]);
      setHasMore(res.data.posts.length === 20);
    } catch {}
    finally { setLoading(false); }
  }, []);

  const loadRequests = useCallback(async () => {
    try {
      const res = await connectionsAPI.getRequests();
      setRequests(res.data.requests);
    } catch {}
  }, []);

  useEffect(() => {
    loadPosts(1);
    loadRequests();
  }, []);

  const handlePostCreated = (newPost) => {
    setPosts((prev) => [newPost, ...prev]);
  };

  const handlePostDeleted = (id) => {
    setPosts((prev) => prev.filter((p) => p._id !== id));
  };

  const handleRequestUpdate = () => {
    loadRequests();
    refreshUser();
  };

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Pending requests banner */}
        {requests.length > 0 && (
          <div className="card" style={{ borderColor:"var(--accent)" }}>
            <h3 style={{ marginBottom:12, fontSize:15 }}>
              🤝 Connection Requests ({requests.length})
            </h3>
            {requests.map((r) => (
              <ConnectionRequestCard key={r._id} request={r} onUpdate={handleRequestUpdate} />
            ))}
          </div>
        )}

        <CreatePost onPostCreated={handlePostCreated} />

        {loading && page === 1 ? (
          <p style={{ color:"var(--muted)", textAlign:"center", padding:40 }}>Loading feed…</p>
        ) : posts.length === 0 ? (
          <div className="card text-center">
            <p style={{ color:"var(--muted)" }}>No posts yet. Be the first to share something!</p>
          </div>
        ) : (
          <>
            {posts.map((post) => (
              <PostCard key={post._id} post={post} onDeleted={handlePostDeleted} />
            ))}
            {hasMore && (
              <div className="text-center mt-2">
                <button
                  className="btn btn-outline"
                  onClick={() => { const next = page + 1; setPage(next); loadPosts(next); }}
                  disabled={loading}
                >
                  {loading ? "Loading…" : "Load more"}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
