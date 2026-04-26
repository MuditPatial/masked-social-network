import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav style={{
      position:   "fixed", top: 0, left: 0, right: 0, zIndex: 100,
      background: "var(--surface)", borderBottom: "1px solid var(--border)",
      height: "60px", display: "flex", alignItems: "center",
    }}>
      <div className="container" style={{ display:"flex", alignItems:"center", justifyContent:"space-between", width:"100%" }}>
        <Link to="/" style={{ fontWeight:700, fontSize:18, color:"var(--accent)", textDecoration:"none" }}>
          🎭 MaskedNet
        </Link>
        <div style={{ display:"flex", gap:8, alignItems:"center" }}>
          {[["/ ", "/", "Feed"], ["/profile", "/profile", "Profile"], ["/chat", "/chat", "Chat"]].map(([, path, label]) => (
            <Link key={path} to={path} style={{
              padding: "6px 12px", borderRadius: 8,
              color: isActive(path) ? "var(--accent)" : "var(--muted)",
              background: isActive(path) ? "rgba(124,106,247,0.1)" : "transparent",
              fontWeight: isActive(path) ? 700 : 400,
              fontSize: 14, textDecoration:"none",
            }}>{label}</Link>
          ))}
          <span style={{ color:"var(--muted)", fontSize:13, marginLeft:8 }}>
            {user?.anonymousName}
          </span>
          <button onClick={handleLogout} className="btn btn-outline btn-sm" style={{ marginLeft:8 }}>
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
