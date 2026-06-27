import React, { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { UserPlus, Calendar, Cpu, Award } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

gsap.registerPlugin(ScrollTrigger);

export const HowItWorksSection: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [activeStep, setActiveStep] = useState(0);

  const steps = [
    {
      number: '01',
      title: 'Add Candidate & Assign Job',
      description:
        'Input candidates manually or drop resumes to auto-parse skills, then assign them to targeted job opening tracks.',
      icon: <UserPlus className="w-5 h-5 text-[#6366F1]" />,
    },
    {
      number: '02',
      title: 'Schedule & Send Invitation',
      description:
        'Set calendar windows and expiration constraints. Recruit AI generates secure HS256 tokens and emails the room link.',
      icon: <Calendar className="w-5 h-5 text-purple-400" />,
    },
    {
      number: '03',
      title: 'AI Conducts the Interview',
      description:
        'Candidates enter a secure proctored portal. The AI reads questions aloud, records video responses, and asks follow-ups.',
      icon: <Cpu className="w-5 h-5 text-[#06B6D4]" />,
    },
    {
      number: '04',
      title: 'Review Report & Shortlist',
      description:
        'Inspect structured dialog transcripts, evaluate scores across 5 metrics on radar charts, and log decisions in seconds.',
      icon: <Award className="w-5 h-5 text-emerald-400" />,
    },
  ];

  useEffect(() => {
    // ScrollTrigger pin settings
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: sectionRef.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.5,
        pin: innerRef.current,
        onUpdate: (self) => {
          // Map scroll progress (0 to 1) to step index (0 to 3)
          const step = Math.min(3, Math.floor(self.progress * 4));
          setActiveStep(step);
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef} id="how-it-works" className="relative min-h-[400vh] bg-[#070A10]">
      {/* Locked Section viewport */}
      <div ref={innerRef} className="h-screen w-full flex items-center overflow-hidden py-16 relative">
        <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Panel: Progress stepper indicator + text details */}
          <div className="lg:col-span-5 flex gap-8 items-start relative z-10">
            {/* Vertical timeline connector */}
            <div className="relative w-1 flex flex-col items-center h-64 shrink-0 bg-slate-800 rounded-full overflow-hidden">
              {/* Dynamic filling bar based on activeIndex progress */}
              <div
                className="absolute top-0 w-full bg-[#6366F1] transition-all duration-300 shadow-[0_0_8px_#6366F1]"
                style={{ height: `${(activeStep / 3) * 100}%` }}
              />
              <div className="absolute inset-0 flex flex-col justify-between items-center py-1">
                {steps.map((_, idx) => (
                  <div
                    key={idx}
                    className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 z-10 flex items-center justify-center ${
                      activeStep >= idx ? 'bg-[#6366F1] border-[#6366F1]' : 'bg-[#070A10] border-slate-700'
                    }`}
                  >
                    {activeStep === idx && (
                      <span className="animate-ping absolute inline-flex h-3 w-3 rounded-full bg-[#6366F1] opacity-75" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Stepper info blocks */}
            <div className="flex-1 flex flex-col gap-6">
              <span className="text-[10px] font-mono tracking-widest text-[#6366F1] uppercase font-bold">
                Stepped Workflow
              </span>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.3 }}
                  className="flex flex-col gap-3"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-lg bg-slate-900 border border-[#1E2D40] flex items-center justify-center">
                      {steps[activeStep].icon}
                    </div>
                    <span className="text-sm font-mono text-slate-500 font-bold">STEP {steps[activeStep].number}</span>
                  </div>
                  <h3 className="text-2xl font-sans font-black text-white tracking-wide mt-1">
                    {steps[activeStep].title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed font-light">
                    {steps[activeStep].description}
                  </p>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>

          {/* Right Panel: Interactive Step Demos (Visual Card animations) */}
          <div className="lg:col-span-7 flex items-center justify-center relative">
            <div className="w-full max-w-lg aspect-video bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-6 shadow-2xl overflow-hidden glassmorphism flex flex-col justify-center">
              <AnimatePresence mode="wait">
                {activeStep === 0 && (
                  <motion.div
                    key="step-0"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col gap-4"
                  >
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Candidate Registry</span>
                    <div className="flex flex-col gap-2.5">
                      <div className="border border-[#1E2D40] rounded-lg px-4 py-2.5 text-xs text-white bg-[#070A10]/50 flex justify-between items-center">
                        <span className="font-semibold">Name: Priya Sharma</span>
                        <span className="text-[10px] text-slate-500">Decrypted</span>
                      </div>
                      <div className="border border-[#1E2D40] rounded-lg px-4 py-2.5 text-xs text-white bg-[#070A10]/50 flex justify-between items-center">
                        <span className="font-semibold">Email: priya@gmail.com</span>
                        <span className="text-[10px] text-slate-500">Decrypted</span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeStep === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col gap-4 text-center items-center"
                  >
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Secure Email Invites</span>
                    <div className="w-12 h-12 rounded-full bg-purple-500/10 border border-purple-500/30 flex items-center justify-center text-purple-400">
                      <Calendar className="w-6 h-6 animate-pulse" />
                    </div>
                    <span className="text-xs text-white font-semibold">Generating invitation access token...</span>
                  </motion.div>
                )}

                {activeStep === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col gap-4"
                  >
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Candidate Portal</span>
                    <div className="border border-[#1E2D40] bg-[#070A10]/60 rounded-xl p-4 flex gap-4 items-center">
                      <div className="w-14 h-14 bg-slate-900 border border-[#1E2D40] rounded-lg flex items-center justify-center">
                        <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="h-1.5 w-16 bg-[#6366F1] rounded mb-2 animate-pulse" />
                        <div className="h-2 w-3/4 bg-slate-800 rounded" />
                      </div>
                    </div>
                  </motion.div>
                )}

                {activeStep === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col gap-4"
                  >
                    <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">AI Evaluation Scorecard</span>
                    <div className="flex justify-between items-center border border-emerald-500/25 bg-emerald-500/5 rounded-xl p-4">
                      <div>
                        <h4 className="text-xs font-bold text-white">Overall Score</h4>
                        <span className="text-xs text-slate-400">Priya Sharma • Senior Backend</span>
                      </div>
                      <span className="text-xl font-black text-emerald-400">87 / 100</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HowItWorksSection;
