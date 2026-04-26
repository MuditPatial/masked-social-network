import { connectionsAPI } from "../../services/api";

export default function ConnectionRequestCard({ request, onUpdate }) {
  const handle = async (action) => {
    try {
      if (action === "accept") await connectionsAPI.accept(request._id);
      else                     await connectionsAPI.reject(request._id);
      onUpdate && onUpdate();
    } catch {}
  };

  return (
    <div style={{
      display:"flex", alignItems:"center", justifyContent:"space-between",
      background:"var(--surface2)", borderRadius:8, padding:"12px 16px", marginBottom:8
    }}>
      <div>
        <span style={{ fontWeight:600, color:"var(--accent)" }}>{request.anonymousName}</span>
        <p style={{ fontSize:12, color:"var(--muted)", marginTop:2 }}>wants to connect</p>
      </div>
      <div style={{ display:"flex", gap:8 }}>
        <button onClick={() => handle("accept")} className="btn btn-success btn-sm">✓ Accept</button>
        <button onClick={() => handle("reject")} className="btn btn-outline btn-sm">✕ Reject</button>
      </div>
    </div>
  );
}
