import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext';

// Layout
import Layout from './components/layout/Layout';

// Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';
import Dashboard from './pages/Dashboard/Dashboard';
import Vocabulary from './pages/Vocabulary/Vocabulary';
import ARMode from './pages/ARMode/ARMode';
import Pronunciation from './pages/Pronunciation/Pronunciation';
import ChatPractice from './pages/ChatPractice/ChatPractice';
import Leaderboard from './pages/Leaderboard/Leaderboard';
import Profile from './pages/Profile/Profile';
import Settings from './pages/Settings/Settings';

function App() {
  const { user, isLoading } = useApp();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p>Loading SpeakAR...</p>
      </div>
    );
  }

  return (
    <Routes>

      {/* Onboarding */}
      <Route
        path="/onboarding"
        element={
          <Navigate to="/login" replace />
        }
      />

      {/* Auth Routes */}
      <Route
        path="/login"
        element={<Login />}
      />

      <Route
        path="/register"
        element={
          user
            ? <Navigate to="/dashboard" replace />
            : <Register />
        }
      />

      {/* Protected Routes */}
      <Route
        element={
          user
            ? <Layout />
            : <Navigate to="/login" replace />
        }
      >
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/vocabulary" element={<Vocabulary />} />
        <Route path="/ar-mode" element={<ARMode />} />
        <Route path="/pronunciation" element={<Pronunciation />} />
        <Route path="/chat" element={<ChatPractice />} />
        <Route path="/leaderboard" element={<Leaderboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Default Route */}
      <Route
        path="/"
        element={<Navigate to="/login" replace />}
      />


      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />

    </Routes>
  );
}

export default App;
