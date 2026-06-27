import React from 'react';
import { ArrowRight, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CTASection: React.FC = () => {
  return (
    <section className="relative bg-[#0D1117] py-28 overflow-hidden select-none border-b border-[#1E2D40]/60">
      {/* Centered glow spot */}
      <div className="absolute inset-0 bg-radial-cta-glow pointer-events-none" />

      {/* Slowly rotating concentric rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full border border-[#6366F1]/5 animate-spin-slow pointer-events-none z-0" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] rounded-full border border-[#8B5CF6]/5 animate-spin-reverse-slow pointer-events-none z-0" />

      {/* Drifting background CSS particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full bg-[#6366F1]/20 animate-particle-drift"
            style={{
              left: `${Math.random() * 100}%`,
              bottom: `-20px`,
              animationDelay: `${Math.random() * 8}s`,
              animationDuration: `${12 + Math.random() * 12}s`,
            }}
          />
        ))}
      </div>

      <div className="max-w-4xl mx-auto px-6 text-center relative z-10 flex flex-col items-center gap-6">
        <span className="text-[10px] font-mono tracking-widest text-[#06B6D4] uppercase font-bold">
          Get Started
        </span>
        <h2 className="text-3xl md:text-5xl font-sans font-black text-white tracking-tight">
          Ready to Hire Smarter?
        </h2>
        <p className="text-sm text-slate-400 max-w-lg leading-relaxed font-light">
          Create interview templates, parse resumes, and conduct mock assessments in minutes. No credit card required.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4.5 mt-4">
          <Link to="/login">
            <button className="h-12 px-7 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-xs font-semibold uppercase tracking-wider flex items-center gap-2 shadow-[0_4px_25px_rgba(99,102,241,0.3)] transition-all hover:scale-[1.03] active:scale-[0.98]">
              Start Free Trial
              <ArrowRight className="w-4 h-4" />
            </button>
          </Link>

          <Link to="/login">
            <button className="h-12 px-6 rounded-xl border border-[#1E2D40] text-slate-300 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 transition-all hover:bg-slate-800/10 hover:text-white">
              <MessageSquare className="w-4 h-4" /> Contact Sales
            </button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
