import React from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useApp } from "../../context/AppContext";


const Layout: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useApp();

  return (
    <div className="min-h-screen flex flex-col">
      
      {/* Header */}
      <header className="p-4 shadow-md flex justify-between items-center">
        <h1 className="text-xl font-bold">SpeakAR</h1>
        <div className="text-sm">XP: {user?.totalXP ?? 0}</div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4">
        <Outlet />
      </main>

      {/* Bottom Navigation */}
      <nav className="p-4 border-t flex justify-around">
        <button onClick={() => navigate("/dashboard")}>Home</button>
        <button onClick={() => navigate("/leaderboard")}>Leaderboard</button>
        <button onClick={() => navigate("/profile")}>Profile</button>
        <button onClick={() => navigate("/settings")}>Settings</button>
      </nav>

    </div>
  );
};

export default Layout;
