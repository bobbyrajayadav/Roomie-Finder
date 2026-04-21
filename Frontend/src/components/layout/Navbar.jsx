import React, { useContext, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { Home, Search, LayoutDashboard, LogOut, User, Menu, X } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Find Rooms', path: '/properties', icon: Search },
  ];

  if (user?.role === 'PropertyOwner') {
    navLinks.push({ name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard });
  }

  return (
    <nav 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'py-3' : 'py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={`glass-card rounded-2xl px-6 py-3 flex justify-between items-center transition-all duration-300 ${
          isScrolled ? 'shadow-xl' : 'shadow-none'
        }`}>
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-10 h-10 bg-brand-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-brand-500/30 group-hover:rotate-6 transition-transform">
              <Home size={24} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              Roomie<span className="text-brand-600">Finder</span>
            </span>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-2">
            {navLinks.map((link) => (
              <Link 
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  location.pathname === link.path 
                    ? 'bg-brand-50 text-brand-600' 
                    : 'text-slate-600 hover:bg-slate-50 hover:text-brand-600'
                }`}
              >
                <link.icon size={18} />
                {link.name}
              </Link>
            ))}

            <div className="w-px h-6 bg-slate-200 mx-2" />

            {user ? (
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end mr-2">
                  <span className="text-xs font-semibold text-brand-600 uppercase tracking-wider">
                    {user.role === 'PropertyOwner' ? 'Owner' : 'Student'}
                  </span>
                  <span className="text-sm font-medium text-slate-900 truncate max-w-[120px]">
                    {user.name}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="p-2.5 rounded-xl bg-slate-50 text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all group"
                  title="Logout"
                >
                  <LogOut size={20} className="group-hover:scale-110 transition-transform" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link to="/login" className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-brand-600 transition-colors">
                  Log in
                </Link>
                <Link to="/register" className="btn-primary">
                  Sign up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden p-2 text-slate-600"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden absolute top-full left-0 right-0 px-4 mt-2"
        >
          <div className="glass-card rounded-2xl p-4 flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link 
                key={link.path}
                to={link.path}
                className="flex items-center gap-3 p-3 rounded-xl text-slate-600 hover:bg-brand-50 hover:text-brand-600"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <link.icon size={20} />
                {link.name}
              </Link>
            ))}
            <hr className="my-2 border-slate-100" />
            {user ? (
              <button
                onClick={() => {
                  logout();
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center gap-3 p-3 rounded-xl text-red-600 hover:bg-red-50"
              >
                <LogOut size={20} />
                Logout
              </button>
            ) : (
              <div className="grid grid-cols-2 gap-3 mt-2">
                <Link 
                  to="/login" 
                  className="btn-secondary text-center py-2.5 rounded-xl border border-slate-200"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Log in
                </Link>
                <Link 
                  to="/register" 
                  className="btn-primary text-center py-2.5 rounded-xl"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;
