import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Navbar    from "./components/Navbar/Navbar";
import Login     from "./pages/Login";
import Signup    from "./pages/Signup";
import Home      from "./pages/Home";
import Profile   from "./pages/Profile";
import Chat      from "./pages/Chat";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div style={{textAlign:"center",paddingTop:80,color:"var(--muted)"}}>Loading…</div>;
  return user ? children : <Navigate to="/login" replace />;
};

const GuestRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/" replace />;
};

export default function App() {
  const { user } = useAuth();
  return (
    <>
      {user && <Navbar />}
      <Routes>
        <Route path="/login"   element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/signup"  element={<GuestRoute><Signup /></GuestRoute>} />
        <Route path="/"        element={<ProtectedRoute><Home /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
        <Route path="/chat"    element={<ProtectedRoute><Chat /></ProtectedRoute>} />
        <Route path="*"        element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
