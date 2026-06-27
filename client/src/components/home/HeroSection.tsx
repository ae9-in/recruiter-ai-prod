import React, { lazy, Suspense } from 'react';
import { motion } from 'framer-motion';
import CountUp from 'react-countup';
import { useMousePosition } from '../../hooks/useMousePosition';
import { ArrowRight, Play, Star, ChevronDown, Cpu, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

// Lazy load NeuralOrb ThreeJS canvas to optimize performance on initial loads
const NeuralOrb = lazy(() => import('../../canvas/NeuralOrb'));

export const HeroSection: React.FC = () => {
  const { normalized } = useMousePosition();

  // Split text words for animation
  const headlineWords = 'The Interview Intelligence Platform.'.split(' ');

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const wordVariants = {
    hidden: { opacity: 0, y: 40, rotateX: -30 },
    visible: {
      opacity: 1,
      y: 0,
      rotateX: 0,
      transition: {
        duration: 0.6,
        ease: [0.215, 0.61, 0.355, 1.0], // easeOutCubic
      },
    },
  };

  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden hero-bg pt-20">
      {/* Background radial spotlights & dot-grid texture */}
      <div className="absolute inset-0 bg-[#070A10]" />
      <div className="absolute inset-0 bg-radial-spotlights pointer-events-none" />
      <div className="dot-grid-overlay" />
      <div className="hero-fade-bottom" />

      <div className="w-full max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10 py-12">
        {/* Left Column (55% space) */}
        <div className="lg:col-span-7 flex flex-col items-start text-left gap-6">
          {/* Eyebrow badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2, duration: 0.4 }}
            className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-[#6366F1]/30 bg-[#6366F1]/5 group cursor-default"
          >
            <Sparkles className="w-3.5 h-3.5 text-[#6366F1] group-hover:rotate-45 transition-transform duration-300" />
            <span className="text-[10px] font-mono tracking-widest text-[#6366F1] uppercase font-bold">
              AI-Powered Hiring Platform
            </span>
          </motion.div>

          {/* Headline with split word animations */}
          <motion.h1
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            style={{ transformStyle: 'preserve-3d' }}
            className="text-4xl md:text-5xl lg:text-[54px] font-sans font-extrabold tracking-tight text-white leading-[1.1] md:leading-[1.05]"
          >
            {headlineWords.map((word, idx) => {
              const isIntelligence = word.toLowerCase().includes('intelligence');
              return (
                <span key={idx} className="inline-block mr-3 select-none">
                  {isIntelligence ? (
                    <motion.span
                      variants={wordVariants}
                      className="inline-block bg-gradient-to-r from-[#6366F1] via-[#8B5CF6] to-[#06B6D4] bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-flow font-black"
                    >
                      {word}
                    </motion.span>
                  ) : (
                    <motion.span variants={wordVariants} className="inline-block">
                      {word}
                    </motion.span>
                  )}
                </span>
              );
            })}
          </motion.h1>

          {/* Body description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="text-slate-400 text-sm md:text-base leading-relaxed max-w-xl font-light"
          >
            Stop spending weeks on initial screening. Let AI conduct, evaluate, and rank every candidate in minutes with real-time video interview rooms and structured evaluation scorecards.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7, duration: 0.6 }}
            className="flex flex-wrap items-center gap-5 mt-2"
          >
            {/* Primary button */}
            <Link to="/login">
              <button className="h-13 px-8 rounded-xl bg-gradient-to-r from-[#6366F1] to-[#8B5CF6] text-white text-sm font-semibold tracking-wide flex items-center gap-2 shadow-[0_8px_30px_rgba(99,102,241,0.35)] transition-all hover:scale-[1.04] active:scale-[0.98] group">
                Start Free Trial
                <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
              </button>
            </Link>

            {/* Secondary button */}
            <a href="#demo">
              <button className="h-13 px-6 text-sm font-semibold text-slate-400 hover:text-white transition-all flex items-center gap-2.5 relative group">
                <div className="w-7 h-7 rounded-full border border-slate-700/60 flex items-center justify-center group-hover:border-white transition-all group-hover:rotate-90">
                  <Play className="w-3 h-3 text-slate-400 group-hover:text-white fill-current" />
                </div>
                Watch 2-min Demo
                <span className="absolute bottom-0 left-8 right-0 h-[1.5px] bg-white scale-x-0 group-hover:scale-x-100 transition-transform origin-left duration-250" />
              </button>
            </a>
          </motion.div>

          {/* Social Proof ratings counter */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9, duration: 0.6 }}
            className="flex items-center gap-4 mt-6 border-t border-[#1E2D40]/30 pt-6 w-full max-w-md"
          >
            {/* Avatars */}
            <div className="flex -space-x-2.5">
              {['JK', 'AM', 'PR', 'SV', 'TL'].map((val, idx) => {
                const colors = ['bg-[#6366F1]', 'bg-[#8B5CF6]', 'bg-[#06B6D4]', 'bg-emerald-500', 'bg-amber-500'];
                return (
                  <div
                    key={idx}
                    className={`w-8 h-8 rounded-full ${colors[idx % colors.length]} border border-[#070A10] flex items-center justify-center text-[10px] font-bold text-white uppercase select-none`}
                  >
                    {val}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col text-xs">
              <div className="flex items-center gap-1.5 text-white font-semibold">
                <div className="flex text-amber-400">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>
                <span>4.9 Rating</span>
              </div>
              <div className="text-slate-400 font-medium flex items-center gap-1.5 mt-0.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                <span className="font-mono">
                  <CountUp end={2480} duration={2.5} separator="," />+ interviews conducted today
                </span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right Column (45% space) */}
        <div className="lg:col-span-5 h-[400px] lg:h-[600px] flex items-center justify-center relative">
          {/* Lazy loaded 3D Canvas Orb */}
          <div className="absolute inset-0 z-0">
            <Suspense fallback={null}>
              <NeuralOrb mouseNormalized={normalized} />
            </Suspense>
          </div>

          {/* Floating cards orbiting the center */}
          <div className="absolute top-1/4 right-0 md:-right-8 bg-[#0D1117]/85 border border-[#1E2D40] backdrop-blur-md rounded-xl p-3.5 shadow-[0_8px_32px_rgba(99,102,241,0.06)] float-card-1 select-none pointer-events-none">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Candidate Grade</span>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-lg font-extrabold text-white">94</span>
              <span className="text-[10px] text-slate-500 font-mono">/ 100</span>
              <div className="w-16 h-1.5 bg-slate-800 rounded-full overflow-hidden ml-2 border border-slate-700/30">
                <div className="h-full bg-emerald-400 rounded-full" style={{ width: '94%' }} />
              </div>
            </div>
          </div>

          <div className="absolute left-0 md:-left-8 top-1/2 bg-[#0D1117]/85 border border-[#1E2D40] backdrop-blur-md rounded-xl p-3.5 shadow-[0_8px_32px_rgba(99,102,241,0.06)] float-card-2 select-none pointer-events-none">
            <div className="flex items-center gap-2 text-xs font-bold text-white">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>✓ Shortlisted</span>
            </div>
          </div>

          <div className="absolute bottom-1/4 right-0 md:-right-8 bg-[#0D1117]/85 border border-[#1E2D40] backdrop-blur-md rounded-xl p-3.5 shadow-[0_8px_32px_rgba(99,102,241,0.06)] float-card-3 select-none pointer-events-none">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Round Status</span>
            <div className="flex items-center gap-1.5 mt-1.5">
              {[1, 2, 3].map((r) => (
                <div key={r} className="w-2 h-2 rounded-full bg-[#6366F1]" />
              ))}
              <span className="text-[10px] text-slate-300 font-semibold ml-1">Complete</span>
            </div>
          </div>
        </div>
      </div>

      {/* Chevron scroll indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 opacity-70 animate-bounce cursor-pointer z-20">
        <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase select-none">Scroll to discover</span>
        <ChevronDown className="w-4 h-4 text-slate-500" />
      </div>
    </section>
  );
};

export default HeroSection;
