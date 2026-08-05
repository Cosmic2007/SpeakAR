import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import { languages } from '../../data/mockData';
import { apiUrl } from '../../lib/api';

type RegisterLocationState = {
  email?: string;
};

const Register: React.FC = () => {
  const [name, setName] = useState('');
  const location = useLocation();
  const locationState = (location.state || {}) as RegisterLocationState;
  const [email, setEmail] = useState(locationState.email || '');
  const [password, setPassword] = useState('');
  const [selectedLanguage, setSelectedLanguage] = useState('es');
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string }>({});
  const [apiError, setApiError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUser, setHasCompletedOnboarding } = useApp();

  const validate = () => {
    const newErrors: { name?: string; email?: string; password?: string } = {};
    if (!name) {
      newErrors.name = 'Name is required';
    } else if (name.length < 2) {
      newErrors.name = 'Name must be at least 2 characters';
    }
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

      // Register with backend - use username (name) as required by backend
      await axios.post(apiUrl('/api/auth/register'), {
        username: name,
        email,
        password,
        learningLanguage: selectedLanguage,
        nativeLanguage: 'en'
      });

      // After successful registration, login automatically
      const response = await axios.post(apiUrl('/api/auth/login'), {
        email,
        password
      });

      const { token, user } = response.data;

      // Save token & user
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));

      // Update context
      setUser(user);
      
      // Mark onboarding as completed
      setHasCompletedOnboarding(true);

      navigate('/dashboard');

    } catch (error: any) {
      const message = error.response?.data?.message || 'Registration failed';
      if (message === 'User already exists' || message === 'Email already registered. Please sign in.') {
        setApiError('This email is already registered. Please sign in.');
      } else {
        setApiError(message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-secondary-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 flex flex-col">
      {/* Header */}
      <div className="pt-8 px-8">
        <Link to="/onboarding" className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </Link>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center px-8 pb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Logo */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
              <span className="text-white font-bold text-2xl">S</span>
            </div>
            <span className="font-display font-bold text-3xl gradient-text">SpeakAR</span>
          </div>

          {/* Title */}
          <h1 className="text-3xl font-display font-bold text-center text-gray-800 dark:text-white mb-2">
            Create Account
          </h1>
          <p className="text-center text-gray-500 dark:text-gray-400 mb-8">
            Start your language learning adventure
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className={`input ${errors.name ? 'border-red-500 focus:ring-red-500' : ''}`}
                placeholder="John Doe"
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-500">{errors.name}</p>
              )}
            </div>

            {/* Email */}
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

            {/* Password */}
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

            {/* Language Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                I want to learn
              </label>
              <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setSelectedLanguage(lang.code)}
                    className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${
                      selectedLanguage === lang.code
                        ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/30'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-2xl mb-1">{lang.flag}</span>
                    <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{lang.name}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-gradient-to-r from-primary-500 to-secondary-500 text-white font-semibold rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-[1.02]"
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>

            {apiError && (
              <p className="text-sm text-red-500">
                {apiError}{" "}
                <Link to="/login" className="underline font-medium">
                  Go to Sign In
                </Link>
              </p>
            )}
          </form>

          {/* Terms */}
          <p className="text-center mt-6 text-sm text-gray-500 dark:text-gray-400">
            By signing up, you agree to our{' '}
            <a href="#" className="text-primary-500 hover:text-primary-600">Terms of Service</a>
            {' '}and{' '}
            <a href="#" className="text-primary-500 hover:text-primary-600">Privacy Policy</a>
          </p>

          {/* Sign In Link */}
          <p className="text-center mt-6 text-gray-600 dark:text-gray-400">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-500 font-semibold hover:text-primary-600">
              Sign In
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
