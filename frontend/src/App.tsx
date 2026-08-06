import { Routes, Route, Navigate } from "react-router-dom";
import { useApp } from "./context/AppContext";

import Layout from "./components/layout/Layout";

import Login from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Dashboard from "./pages/Dashboard/Dashboard";
import Vocabulary from "./pages/Vocabulary/Vocabulary";
import ARMode from "./pages/ARMode/ARMode";
import Pronunciation from "./pages/Pronunciation/Pronunciation";
import ChatPractice from "./pages/ChatPractice/ChatPractice";
import Leaderboard from "./pages/Leaderboard/Leaderboard";
import Profile from "./pages/Profile/Profile";
import Settings from "./pages/Settings/Settings";
import Practice from "./pages/Practice/Practice";

function App() {
  const { user, isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen px-4 py-10">
        <div className="page-shell mx-auto max-w-4xl space-y-4">
          <div className="skeleton h-16 w-full" />
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="skeleton h-28" />
            <div className="skeleton h-28" />
            <div className="skeleton h-28" />
          </div>
          <div className="skeleton h-64 w-full" />
        </div>
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/onboarding" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />

      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <Register />} />

      <Route element={user ? <Layout /> : <Navigate to="/login" replace />}>
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/vocabulary" element={<Vocabulary />} />
        <Route path="/ar-mode" element={<ARMode />} />
        <Route path="/ar-learning" element={<ARMode />} />
        <Route path="/pronunciation" element={<Pronunciation />} />
        <Route path="/practice" element={<Practice />} />
        <Route path="/chat" element={<ChatPractice />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
