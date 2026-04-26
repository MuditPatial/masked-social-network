import { useState, useEffect } from "react";
import { connectionsAPI, identityAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const [connections, setConnections] = useState([]);
  const [revealed,    setRevealed]    = useState([]);
  const [loading,     setLoading]     = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [connRes, revRes] = await Promise.all([
          connectionsAPI.getAll(),
          identityAPI.getRevealed(),
        ]);
        setConnections(connRes.data.connections);
        setRevealed(revRes.data.revealedTo.map((r) => r._id));
      } catch {}
      finally { setLoading(false); }
    };
    load();
  }, []);

  const handleReveal = async (userId) => {
    try {
      await identityAPI.reveal(userId);
      setRevealed((prev) => [...prev, userId]);
    } catch (err) {
      alert(err.response?.data?.message || "Error");
    }
  };

  const handleHide = async (userId) => {
    try {
      await identityAPI.hide(userId);
      setRevealed((prev) => prev.filter((id) => id !== userId));
    } catch {}
  };

  const isRevealed = (id) => revealed.includes(id) || revealed.map(String).includes(String(id));

  return (
    <div className="page-wrapper">
      <div className="container">
        {/* Profile Card */}
        <div className="card">
          <div style={{ display:"flex", alignItems:"center", gap:16 }}>
            <div style={{
              width:60, height:60, borderRadius:"50%",
              background:"linear-gradient(135deg, var(--accent), var(--accent2))",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:24, fontWeight:700, color:"#fff"
            }}>
              {user?.anonymousName?.[0]}
            </div>
            <div>
              <h2 style={{ marginBottom:4 }}>{user?.anonymousName}</h2>
              <p style={{ color:"var(--muted)", fontSize:13 }}>
                Your anonymous identity · {user?.role === "admin" && <span className="badge">Admin</span>}
              </p>
            </div>
          </div>
          <div style={{
            display:"grid", gridTemplateColumns:"repeat(3,1fr)",
            gap:12, marginTop:20, textAlign:"center"
          }}>
            {[
              ["Connections", connections.length],
              ["Revealed to", revealed.length],
              ["Role", user?.role],
            ].map(([label, val]) => (
              <div key={label} style={{ background:"var(--surface2)", borderRadius:8, padding:12 }}>
                <p style={{ fontSize:20, fontWeight:700, color:"var(--accent)" }}>{val}</p>
                <p style={{ fontSize:12, color:"var(--muted)" }}>{label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Connections list */}
        <div className="card">
          <h3 style={{ marginBottom:16, fontSize:16 }}>🔗 Connections</h3>
          {loading ? (
            <p style={{ color:"var(--muted)" }}>Loading…</p>
          ) : connections.length === 0 ? (
            <p style={{ color:"var(--muted)" }}>No connections yet. Connect with people from the feed!</p>
          ) : (
            connections.map((conn) => (
              <div key={conn._id} style={{
                display:"flex", alignItems:"center", justifyContent:"space-between",
                padding:"10px 0", borderBottom:"1px solid var(--border)"
              }}>
                <div>
                  <span style={{ fontWeight:600, color:"var(--accent)" }}>{conn.anonymousName}</span>
                  {conn.realUsername && (
                    <span style={{ marginLeft:8, fontSize:12, color:"var(--success)" }}>
                      ✓ {conn.realUsername}
                    </span>
                  )}
                </div>
                <div style={{ display:"flex", gap:8 }}>
                  {isRevealed(conn._id) ? (
                    <button onClick={() => handleHide(conn._id)} className="btn btn-outline btn-sm">
                      🙈 Hide Identity
                    </button>
                  ) : (
                    <button onClick={() => handleReveal(conn._id)} className="btn btn-primary btn-sm">
                      👁 Reveal Identity
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Info box */}
        <div className="card" style={{ borderColor:"rgba(124,106,247,0.3)", background:"rgba(124,106,247,0.05)" }}>
          <h4 style={{ marginBottom:8 }}>🎭 How Identity Reveal Works</h4>
          <p style={{ fontSize:13, color:"var(--muted)", lineHeight:1.8 }}>
            When you click <strong>"Reveal Identity"</strong> for a connection, they will see your real name
            on your posts and in chat. You can revoke this anytime by clicking <strong>"Hide Identity"</strong>.
            Your identity is only revealed to people you choose — never publicly.
          </p>
        </div>
      </div>
    </div>
  );
}
