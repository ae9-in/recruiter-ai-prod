import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

export const Navbar: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [logoText, setLogoText] = useState('');

  // 1. Scroll listener for glass effect trigger
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 80) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 2. Logo typewriter animation on mount
  useEffect(() => {
    const target = 'Recruit';
    let idx = 0;
    const timer = setInterval(() => {
      if (idx < target.length) {
        setLogoText(target.substring(0, idx + 1));
        idx++;
      } else {
        clearInterval(timer);
      }
    }, 80);
    return () => clearInterval(timer);
  }, []);

  const navLinks = [
    { name: 'Features', href: '#features' },
    { name: 'How It Works', href: '#how-it-works' },
    { name: 'Demo', href: '#demo' },
    { name: 'Evaluation', href: '#evaluation' },
    { name: 'Pricing', href: '#pricing' },
    { name: 'Testimonials', href: '#testimonials' },
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    const targetEl = document.querySelector(href);
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          scrolled
            ? 'bg-[#070A10]/80 backdrop-blur-md border-b border-[#1E2D40]/60 py-3.5'
            : 'bg-transparent py-5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          {/* Logo brand */}
          <Link to="/" className="flex items-center gap-1.5 outline-none select-none">
            <div className="w-7.5 h-7.5 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-[0_0_15px_rgba(99,102,241,0.25)]">
              <span className="text-white font-black text-xs">R</span>
            </div>
            <div className="flex items-center font-sans tracking-wide">
              <span className="font-bold text-white text-base">{logoText}</span>
              <motion.span
                initial={{ scale: 0.8, opacity: 0 }}
                animate={logoText === 'Recruit' ? { scale: 1, opacity: 1 } : {}}
                transition={{ type: 'spring', stiffness: 200 }}
                className="font-black text-[#6366F1] text-base ml-0.5 animate-pulse"
              >
                AI
              </motion.span>
            </div>
          </Link>

          {/* Desktop Nav menu */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.name}
                href={link.href}
                onClick={(e) => handleLinkClick(e, link.href)}
                className="text-xs font-semibold text-slate-400 hover:text-white transition-colors duration-200 relative py-1 group"
              >
                {link.name}
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-[#6366F1] scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-250 shadow-[0_0_8px_#6366F1]" />
              </a>
            ))}
          </nav>

          {/* CTA controls */}
          <div className="hidden lg:flex items-center gap-4">
            <Link to={isAuthenticated ? '/recruiter' : '/login'}>
              <button className="text-xs font-semibold text-slate-300 hover:text-white px-4 py-2 transition-all">
                Sign In
              </button>
            </Link>
            <Link to="/login">
              <button className="text-xs font-semibold bg-[#6366F1] text-white px-5 py-2.5 rounded-lg transition-all hover:scale-[1.03] hover:shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                Get Started Free
              </button>
            </Link>
          </div>

          {/* Mobile hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden text-slate-400 hover:text-white p-1"
          >
            <Menu className="w-5.5 h-5.5" />
          </button>
        </div>
      </header>

      {/* Mobile Menu Panel */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#070A10]/95 backdrop-blur-lg flex flex-col p-6"
          >
            <div className="flex items-center justify-between border-b border-[#1E2D40] pb-4 mb-8">
              <span className="font-sans font-bold text-white tracking-widest text-base">RECRUIT AI</span>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="text-slate-400 hover:text-white p-1 outline-none"
              >
                <X className="w-6.5 h-6.5" />
              </button>
            </div>

            <nav className="flex flex-col gap-6 text-center mb-10">
              {navLinks.map((link, idx) => (
                <motion.a
                  key={link.name}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: idx * 0.08 }}
                  href={link.href}
                  onClick={(e) => handleLinkClick(e, link.href)}
                  className="text-base font-bold text-slate-300 hover:text-white uppercase tracking-wider py-1.5"
                >
                  {link.name}
                </motion.a>
              ))}
            </nav>

            <div className="flex flex-col gap-4 mt-auto">
              <Link to="/login" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                <button className="w-full border border-[#1E2D40] text-slate-300 font-bold py-3.5 rounded-xl hover:bg-slate-800/20">
                  Sign In
                </button>
              </Link>
              <Link to="/login" className="w-full" onClick={() => setMobileMenuOpen(false)}>
                <button className="w-full bg-[#6366F1] text-white font-bold py-3.5 rounded-xl hover:bg-[#5558E3]">
                  Get Started Free
                </button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
