import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from "axios";
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { apiUrl } from '../../lib/api';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { setUser } = useApp();

  const goToSignUp = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    navigate("/register", { state: { email } });
  };

  const validate = () => {
    const newErrors: { email?: string; password?: string } = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validate()) return;

    try {
      setLoading(true);
      setApiError('');

      const response = await axios.post(
        apiUrl("/api/auth/login"),
        {
          email,
          password
        }
      );

      const { token, user } = response.data;

      // Save token & user
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // Update global context if available
      if (setUser) {
        setUser(user);
      }

      navigate('/dashboard');

    } catch (error: any) {
      const message = error.response?.data?.message || "Login failed";
      if (message === "User not found. Please sign up.") {
        setApiError("No account found for these credentials. Please sign up first.");
      } else if (message === "Invalid credentials") {
        setApiError("Incorrect email or password.");
      } else {
        setApiError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSocialLogin = () => {
    alert("Social login not implemented yet.");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col">
      <div className="pt-8 px-8">
        <Link to="/onboarding" className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Link>
      </div>

      <div className="flex-1 flex flex-col justify-center px-8 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >

          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
              <span className="text-white font-bold text-2xl">S</span>
            </div>
            <span className="font-display font-bold text-3xl gradient-text">SpeakAR</span>
          </div>

          <h1 className="text-3xl font-display font-bold text-center text-gray-800 dark:text-white mb-2">
            Welcome Back!
          </h1>

          <p className="text-center text-gray-500 dark:text-gray-400 mb-8">
            Sign in to continue your language journey
          </p>

          <form onSubmit={handleSubmit} className="space-y-5">

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={`input ${errors.email ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`input ${errors.password ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="••••••••"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">{errors.password}</p>
              )}
            </div>

            <div className="text-right">
              <Link to="/forgot-password" className="text-sm text-primary-500 hover:text-primary-600 font-medium">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02]"
            >
              {loading ? "Signing In..." : "Sign In"}
            </button>

            {apiError && (
              <p className="text-sm text-red-500">
                {apiError}{" "}
                <button
                  type="button"
                  onClick={goToSignUp}
                  className="underline font-medium"
                >
                  Go to Sign Up
                </button>
              </p>
            )}
          </form>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">
                Or continue with
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={handleSocialLogin}
              className="py-3 px-4 bg-white dark:bg-gray-800 border rounded-xl"
            >
              Google
            </button>

            <button
              onClick={handleSocialLogin}
              className="py-3 px-4 bg-white dark:bg-gray-800 border rounded-xl"
            >
              Apple
            </button>
          </div>

          <p className="text-center mt-8 text-gray-600 dark:text-gray-400">
            Don't have an account?{' '}
            <button
              type="button"
              onClick={goToSignUp}
              className="text-primary-500 font-semibold hover:text-primary-600"
            >
              Sign Up
            </button>
          </p>

        </motion.div>
      </div>
    </div>
  );
};

export default Login;
