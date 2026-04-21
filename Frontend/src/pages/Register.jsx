import React, { useState, useContext } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { User, Mail, Phone, Lock, UserPlus, AlertCircle, ArrowRight, GraduationCap as StudentIcon, Briefcase } from 'lucide-react';
import axios from 'axios';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    role: 'Student'
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Frontend Validation
    if (formData.password !== formData.confirmPassword) {
      setError(['Passwords do not match']);
      setLoading(false);
      return;
    }
    
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/register`, formData);
      // Auto login after register
      await login(formData.email, formData.password);
      navigate(formData.role === 'PropertyOwner' ? '/dashboard' : '/properties');
    } catch (err) {
      const backendErrors = err.response?.data?.errors;
      if (Array.isArray(backendErrors)) {
        setError(backendErrors);
      } else {
        setError([err.response?.data?.message || 'Registration failed']);
      }
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen pt-24 pb-12 flex items-center justify-center px-4 sm:px-6 lg:px-8 mesh-gradient relative overflow-hidden">
      {/* Decorative Orbs */}
      <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-brand-500/20 rounded-full blur-[100px] animate-pulse" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[120px]" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full z-10"
      >
        <div className="glass-card-dark rounded-3xl p-8 sm:p-10 shadow-2xl border border-white/10">
          <div className="text-center mb-8">
            <motion.div 
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="w-16 h-16 bg-brand-600 rounded-2xl flex items-center justify-center text-white mx-auto mb-6 shadow-lg shadow-brand-500/20"
            >
              <UserPlus size={32} />
            </motion.div>
            <h2 className="text-3xl font-extrabold text-white tracking-tight mb-2">
              Join Roomie Finder
            </h2>
            <p className="text-slate-400">
              Create an account to get started.
            </p>
          </div>
          
          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-red-500/10 border border-red-500/20 p-4 rounded-xl flex items-start gap-3 mb-6"
            >
              <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={18} />
              <div className="flex flex-col gap-1">
                {Array.isArray(error) ? (
                  error.map((err, idx) => (
                    <p key={idx} className="text-sm text-red-200">{err}</p>
                  ))
                ) : (
                  <p className="text-sm text-red-200">{error}</p>
                )}
              </div>
            </motion.div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            {/* Role Selector */}
            <div className="flex gap-3 p-1 bg-slate-800/50 rounded-2xl border border-slate-700 mb-6">
              <button
                type="button"
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all ${
                  formData.role === 'Student' 
                    ? 'bg-brand-600 text-white shadow-lg' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                onClick={() => setFormData({ ...formData, role: 'Student' })}
              >
                <User size={18} />
                <span className="text-sm font-semibold">Student</span>
              </button>
              <button
                type="button"
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl transition-all ${
                  formData.role === 'PropertyOwner' 
                    ? 'bg-brand-600 text-white shadow-lg' 
                    : 'text-slate-400 hover:text-slate-200'
                }`}
                onClick={() => setFormData({ ...formData, role: 'PropertyOwner' })}
              >
                <Briefcase size={18} />
                <span className="text-sm font-semibold">Owner</span>
              </button>
            </div>

            <div className="space-y-4">
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-brand-400 transition-colors">
                  <User size={18} />
                </div>
                <input
                  name="name"
                  type="text"
                  required
                  className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 outline-none transition-all placeholder:text-slate-500"
                  placeholder="Full Name"
                  onChange={handleChange}
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-brand-400 transition-colors">
                  <Mail size={18} />
                </div>
                <input
                  name="email"
                  type="email"
                  required
                  className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 outline-none transition-all placeholder:text-slate-500"
                  placeholder="Email address"
                  onChange={handleChange}
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-brand-400 transition-colors">
                  <Phone size={18} />
                </div>
                <input
                  name="phone"
                  type="text"
                  required
                  className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 outline-none transition-all placeholder:text-slate-500"
                  placeholder="Phone number"
                  onChange={handleChange}
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-brand-400 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  name="password"
                  type="password"
                  required
                  className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 outline-none transition-all placeholder:text-slate-500"
                  placeholder="Create Password"
                  onChange={handleChange}
                />
              </div>

              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-500 group-focus-within:text-brand-400 transition-colors">
                  <Lock size={18} />
                </div>
                <input
                  name="confirmPassword"
                  type="password"
                  required
                  className="w-full bg-slate-800/50 border border-slate-700 text-white rounded-xl py-3.5 pl-11 pr-4 focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500 outline-none transition-all placeholder:text-slate-500"
                  placeholder="Confirm Password"
                  onChange={handleChange}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-4 mt-4 flex items-center justify-center gap-2 text-base shadow-lg shadow-brand-600/20 group"
            >
              {loading ? 'Creating account...' : 'Create Account'}
              {!loading && <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />}
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-slate-800 text-center">
            <p className="text-slate-400">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-white hover:text-brand-400 transition-colors">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default Register;
