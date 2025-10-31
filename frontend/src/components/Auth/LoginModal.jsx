import React, { useState } from 'react';
import { X, Mail, Lock, Loader } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail } from '../../utils/validation';

export default function LoginModal({ isOpen, onClose }) {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    return newErrors;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: '',
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = validateForm();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    try {
      await login(formData.email, formData.password);
      // Clear form on successful login
      setFormData({ email: '', password: '' });
      setErrors({});
      onClose();
    } catch (error) {
      console.error('Login error:', error);
      // Error is handled by toast in useAuth hook
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-soul-dark rounded-xl w-full max-w-md glass-effect border border-soul-bright border-opacity-30 animate-slide-down">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-soul-mid">
          <h2 className="text-2xl font-bold text-soul-text-primary">Login</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-soul-mid rounded-lg transition"
            title="Close"
          >
            <X size={24} className="text-soul-text-secondary" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Email Field */}
          <div>
            <label className="block text-sm font-medium text-soul-text-secondary mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-4 top-3 text-soul-bright pointer-events-none" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="your@email.com"
                className={`w-full pl-12 pr-4 py-2 bg-soul-darker border rounded-lg text-soul-text-primary placeholder-soul-text-secondary focus:outline-none transition ${
                  errors.email
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-soul-mid focus:border-soul-bright'
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                ⚠️ {errors.email}
              </p>
            )}
          </div>

          {/* Password Field */}
          <div>
            <label className="block text-sm font-medium text-soul-text-secondary mb-2">
              Password
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-3 text-soul-bright pointer-events-none" />
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-12 pr-12 py-2 bg-soul-darker border rounded-lg text-soul-text-primary placeholder-soul-text-secondary focus:outline-none transition ${
                  errors.password
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-soul-mid focus:border-soul-bright'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-4 top-3 text-soul-text-secondary hover:text-soul-bright transition"
                title={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                ⚠️ {errors.password}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-soul-btn hover:bg-soul-btn-hover disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition flex items-center justify-center gap-2 mt-6"
          >
            {loading && <Loader size={18} className="animate-spin" />}
            {loading ? 'Logging in...' : 'Login'}
          </button>

          {/* Forgot Password Link */}
          <p className="text-center text-soul-text-secondary text-sm">
            <button
              type="button"
              className="text-soul-bright hover:text-soul-light transition"
              onClick={onClose}
            >
              Forgot password?
            </button>
          </p>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-soul-mid text-center text-sm">
          <p className="text-soul-text-secondary">
            Don't have an account?{' '}
            <button
              type="button"
              className="text-soul-bright hover:text-soul-light transition font-semibold"
              onClick={onClose}
            >
              Sign up here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}