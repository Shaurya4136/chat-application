import { useContext } from "react";
import { Navigate } from "react-router-dom";
import AuthContext from "../context/AuthContext";

export default function ProtectedRoute({ children }) {

  const { user, loading } = useContext(AuthContext);

  // ✅ Show loader instead of blank screen
  if (loading) {
  return (
    <div className="h-screen flex items-center justify-center bg-zinc-950">
      <div className="w-10 h-10 border-4 border-indigo-500
      border-t-transparent rounded-full animate-spin"/>
    </div>
  );
}

  return user
    ? children
    : <Navigate to="/login" replace />;
}