import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Quote } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const TestimonialsSection: React.FC = () => {
  const testimonials = [
    {
      name: 'Rahul Mehta',
      role: 'Head of Talent Acquisition',
      company: 'Infosys Digital',
      avatar: 'RM',
      avatarBg: 'bg-[#6366F1]',
      text: 'We cut our candidate screening time from 3 weeks to 48 hours. The AI doesn’t miss a beat — it asks exactly what our senior engineers would ask, and the evaluations are extremely accurate.',
      stat: '3 weeks → 48 hrs',
      statLabel: 'Screening Duration',
    },
    {
      name: 'Ananya Krishnan',
      role: 'VP Engineering',
      company: 'FinStack',
      avatar: 'AK',
      avatarBg: 'bg-[#8B5CF6]',
      text: 'The automated proctoring features alone justify the cost. We had zero candidate cheating in the last quarter. The logs give us full cover for every hiring decision.',
      stat: '0',
      statLabel: 'Proctoring Collusions',
    },
    {
      name: 'Vikram Sood',
      role: 'HR Director',
      company: 'Capgemini India',
      avatar: 'VS',
      avatarBg: 'bg-[#06B6D4]',
      text: 'Recruiter workload dropped 60%. The comparison grid is brilliant — put 4 candidates side by side with AI scores and you make better decisions in 10 minutes than in 2 hours.',
      stat: '60%',
      statLabel: 'Workload Saved',
    },
  ];

  const [activeIdx, setActiveIdx] = useState(0);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  // Auto advance carousel every 5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      handleNext();
    }, 5000);
    return () => clearInterval(interval);
  }, [activeIdx]);

  const handleNext = () => {
    setActiveIdx((prev) => (prev + 1) % testimonials.length);
  };

  const handlePrev = () => {
    setActiveIdx((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5; // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: x * 10, y: -y * 10 }); // scale rotation angle
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <section id="testimonials" className="relative bg-[#070A10] py-24 border-b border-[#1E2D40]/60 select-none overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col items-center">
        {/* Section Header */}
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <span className="text-[10px] font-mono tracking-widest text-[#6366F1] uppercase font-bold">
            Executive Reviews
          </span>
          <h2 className="text-3xl md:text-4.5xl font-sans font-black text-white tracking-tight mt-3">
            Trusted by Leaders in Talent
          </h2>
        </div>

        {/* 3D perspective stack wrapper */}
        <div className="relative w-full max-w-2xl h-80 flex items-center justify-center">
          {testimonials.map((item, idx) => {
            const isSelf = idx === activeIdx;
            const isLeft = idx === (activeIdx - 1 + testimonials.length) % testimonials.length;
            const isRight = idx === (activeIdx + 1) % testimonials.length;

            if (!isSelf && !isLeft && !isRight) return null;

            return (
              <div
                key={idx}
                ref={isSelf ? cardRef : undefined}
                onMouseMove={isSelf ? handleMouseMove : undefined}
                onMouseLeave={isSelf ? handleMouseLeave : undefined}
                style={{
                  transform: isSelf
                    ? `perspective(1000px) rotateY(${tilt.x}deg) rotateX(${tilt.y}deg) scale(1)`
                    : isLeft
                    ? 'translateX(-35%) scale(0.85) rotateY(15deg)'
                    : 'translateX(35%) scale(0.85) rotateY(-15deg)',
                  zIndex: isSelf ? 20 : 10,
                  opacity: isSelf ? 1 : 0.45,
                  transition: 'transform 0.4s ease-out, opacity 0.4s ease-out',
                }}
                className={`absolute w-full max-w-lg bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-6.5 md:p-8 flex flex-col justify-between shadow-2xl glassmorphism cursor-pointer ${
                  isSelf ? 'hover:border-[#6366F1]/30' : 'pointer-events-none'
                }`}
              >
                {/* Decorative quote mark */}
                <Quote className="w-12 h-12 text-[#6366F1]/10 absolute top-4 left-4" />

                <div className="relative z-10">
                  <p className="text-xs md:text-sm text-slate-200 leading-relaxed font-medium">
                    "{item.text}"
                  </p>
                </div>

                <hr className="border-[#1E2D40]/60 my-5" />

                {/* Footer with avatar and metric stat */}
                <div className="flex justify-between items-center relative z-10">
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-full ${item.avatarBg} text-white flex items-center justify-center text-xs font-bold uppercase`}>
                      {item.avatar}
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs font-bold text-white leading-none">{item.name}</span>
                      <span className="text-[9px] text-slate-500 font-semibold mt-1">
                        {item.role} • {item.company}
                      </span>
                    </div>
                  </div>

                  <div className="bg-[#1C2333]/50 border border-[#1E2D40] rounded-lg px-3 py-1.5 text-right shrink-0">
                    <span className="text-xs font-black text-[#6366F1] font-mono leading-none block">
                      {item.stat}
                    </span>
                    <span className="text-[8px] text-slate-500 font-semibold uppercase tracking-wider block mt-0.5">
                      {item.statLabel}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Navigation controllers & Indicators */}
        <div className="flex items-center gap-6 mt-8">
          <button
            onClick={handlePrev}
            className="w-9 h-9 rounded-full border border-[#1E2D40] bg-[#0D1117] flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-500 transition-all outline-none"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Dots tracker indicator */}
          <div className="flex gap-2">
            {testimonials.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setActiveIdx(idx)}
                className={`h-2 rounded-full transition-all duration-300 ${
                  activeIdx === idx ? 'w-6 bg-[#6366F1]' : 'w-2 bg-slate-800'
                }`}
              />
            ))}
          </div>

          <button
            onClick={handleNext}
            className="w-9 h-9 rounded-full border border-[#1E2D40] bg-[#0D1117] flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-500 transition-all outline-none"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
