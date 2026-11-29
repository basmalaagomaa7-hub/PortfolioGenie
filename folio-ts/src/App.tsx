import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Account from "./pages/Account";
import Placeholder from "./pages/Placeholder";
import NotFound from "./pages/NotFound";

/*
 * Route map for the whole team.
 * Public:     /  /login  /register
 * Protected:  /profile (Member 2)  /templates (Member 3)  /preview (Member 5)  /account (Member 1)
 * Replace each <Placeholder /> with your real page component.
 */
export default function App() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/profile" element={<ProtectedRoute><Placeholder title="Profile form" owner="Member 2" /></ProtectedRoute>} />
        <Route path="/templates" element={<ProtectedRoute><Placeholder title="Templates" owner="Member 3" /></ProtectedRoute>} />
        <Route path="/preview" element={<ProtectedRoute><Placeholder title="Portfolio preview" owner="Member 5" /></ProtectedRoute>} />
        <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}
