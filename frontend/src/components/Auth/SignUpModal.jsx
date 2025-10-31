import React, { useState } from 'react';
import { X, User, Mail, Lock, Loader, AlertCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { validateEmail, validateUsername } from '../../utils/validation';

export default function SignUpModal({ isOpen, onClose }) {
  const { signup } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreedToTerms, setAgreedToTerms] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    // Username validation
    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (!validateUsername(formData.username)) {
      newErrors.username = 'Username must be 3+ characters (letters, numbers, underscore only)';
    }

    // Email validation
    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    // Password validation
    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    // Confirm password validation
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    // Terms agreement
    if (!agreedToTerms) {
      newErrors.terms = 'You must agree to the terms';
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
      await signup(
        formData.username,
        formData.email,
        formData.password,
        formData.confirmPassword
      );
      // Clear form on successful signup
      setFormData({
        username: '',
        email: '',
        password: '',
        confirmPassword: '',
      });
      setErrors({});
      setAgreedToTerms(false);
      onClose();
    } catch (error) {
      console.error('Signup error:', error);
      // Error is handled by toast in useAuth hook
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 animate-fade-in overflow-y-auto">
      <div className="bg-soul-dark rounded-xl w-full max-w-md glass-effect border border-soul-bright border-opacity-30 animate-slide-down my-8">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-soul-mid">
          <h2 className="text-2xl font-bold text-soul-text-primary">Create Account</h2>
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
          {/* Username Field */}
          <div>
            <label className="block text-sm font-medium text-soul-text-secondary mb-2">
              Username
            </label>
            <div className="relative">
              <User size={18} className="absolute left-4 top-3 text-soul-bright pointer-events-none" />
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="username123"
                className={`w-full pl-12 pr-4 py-2 bg-soul-darker border rounded-lg text-soul-text-primary placeholder-soul-text-secondary focus:outline-none transition ${
                  errors.username
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-soul-mid focus:border-soul-bright'
                }`}
              />
            </div>
            {errors.username && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                ⚠️ {errors.username}
              </p>
            )}
          </div>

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

          {/* Confirm Password Field */}
          <div>
            <label className="block text-sm font-medium text-soul-text-secondary mb-2">
              Confirm Password
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-4 top-3 text-soul-bright pointer-events-none" />
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="••••••••"
                className={`w-full pl-12 pr-12 py-2 bg-soul-darker border rounded-lg text-soul-text-primary placeholder-soul-text-secondary focus:outline-none transition ${
                  errors.confirmPassword
                    ? 'border-red-500 focus:border-red-500'
                    : 'border-soul-mid focus:border-soul-bright'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-4 top-3 text-soul-text-secondary hover:text-soul-bright transition"
                title={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="text-red-400 text-sm mt-1 flex items-center gap-1">
                ⚠️ {errors.confirmPassword}
              </p>
            )}
          </div>

          {/* Terms Checkbox */}
          <div className="flex items-start gap-3 p-3 bg-soul-darker rounded-lg">
            <input
              type="checkbox"
              id="terms"
              checked={agreedToTerms}
              onChange={(e) => {
                setAgreedToTerms(e.target.checked);
                if (errors.terms) {
                  setErrors((prev) => ({
                    ...prev,
                    terms: '',
                  }));
                }
              }}
              className="mt-1 w-4 h-4 accent-soul-bright cursor-pointer"
            />
            <label htmlFor="terms" className="text-sm text-soul-text-secondary cursor-pointer">
              I agree to the Terms of Service and Privacy Policy
            </label>
          </div>
          {errors.terms && (
            <p className="text-red-400 text-sm flex items-center gap-1">
              <AlertCircle size={16} />
              {errors.terms}
            </p>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-2 bg-soul-btn hover:bg-soul-btn-hover disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold rounded-lg transition flex items-center justify-center gap-2 mt-6"
          >
            {loading && <Loader size={18} className="animate-spin" />}
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-soul-mid text-center text-sm">
          <p className="text-soul-text-secondary">
            Already have an account?{' '}
            <button
              type="button"
              className="text-soul-bright hover:text-soul-light transition font-semibold"
              onClick={onClose}
            >
              Login here
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}