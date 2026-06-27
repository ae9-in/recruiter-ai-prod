import React, { useEffect, useState } from 'react';
import { useInView } from 'react-intersection-observer';
import { motion } from 'framer-motion';

export const EvaluationSection: React.FC = () => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.15,
  });

  const [drawProgress, setDrawProgress] = useState(0);

  useEffect(() => {
    if (inView) {
      // Animate progress coordinates from center to target scores
      const duration = 1200;
      const startTime = performance.now();

      const anim = (time: number) => {
        const elapsed = time - startTime;
        const progress = Math.min(1, elapsed / duration);
        // Easing: easeOutCubic
        const eased = 1 - Math.pow(1 - progress, 3);
        setDrawProgress(eased);

        if (progress < 1) {
          requestAnimationFrame(anim);
        }
      };
      requestAnimationFrame(anim);
    }
  }, [inView]);

  // Scores targets (0-100)
  const scores = {
    technical: 91,
    communication: 78,
    confidence: 85,
    relevance: 88,
    aptitude: 76,
  };

  // Coordinates mapping on a 100x100 SVG grid, center at (50, 50)
  const getCoordinates = (angle: number, score: number) => {
    // scale coordinates based on drawProgress animation percentage
    const currentScore = score * drawProgress;
    const radius = (currentScore / 100) * 40; // Max radius is 40
    const x = 50 + radius * Math.cos(angle - Math.PI / 2);
    const y = 50 + radius * Math.sin(angle - Math.PI / 2);
    return `${x},${y}`;
  };

  const angles = [
    0, // Tech (Top)
    (2 * Math.PI) / 5, // Comm
    (4 * Math.PI) / 5, // Conf
    (6 * Math.PI) / 5, // Rel
    (8 * Math.PI) / 5, // Apt
  ];

  // Polygon points
  const pointsString = [
    getCoordinates(angles[0], scores.technical),
    getCoordinates(angles[1], scores.communication),
    getCoordinates(angles[2], scores.confidence),
    getCoordinates(angles[3], scores.relevance),
    getCoordinates(angles[4], scores.aptitude),
  ].join(' ');

  return (
    <section ref={ref} id="evaluation" className="relative bg-[#070A10] py-24 border-b border-[#1E2D40]/60 select-none">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <span className="text-[10px] font-mono tracking-widest text-[#6366F1] uppercase font-bold">
            Automated Grading
          </span>
          <h2 className="text-3xl md:text-4.5xl font-sans font-black text-white tracking-tight mt-3">
            Multi-Dimensional Analysis
          </h2>
          <p className="text-sm text-slate-400 mt-4 leading-relaxed font-light">
            Recruit AI aggregates transcripts to generate transparent, auditable scorecard evaluations.
          </p>
        </div>

        {/* Evaluation Card Layout */}
        <div className="w-full max-w-5xl mx-auto bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-6 md:p-10 shadow-2xl glassmorphism grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* LEFT: Custom SVG Radar pentagon (5 columns) */}
          <div className="lg:col-span-5 flex flex-col items-center justify-center relative min-h-[300px] border border-[#1E2D40]/40 rounded-xl p-6 bg-[#070A10]/40">
            <span className="text-[9px] font-mono text-[#6366F1] tracking-widest uppercase absolute top-4">
              AI Skill Footprint
            </span>
            <div className="w-64 h-64 relative flex items-center justify-center mt-4">
              <svg width="100%" height="100%" viewBox="0 0 100 100" className="transform rotate-0">
                {/* 20%, 40%, 60%, 80%, 100% Concentric pentagon lines */}
                {[0.2, 0.4, 0.6, 0.8, 1.0].map((scale) => {
                  const points = angles
                    .map((a) => {
                      const radius = scale * 40;
                      const x = 50 + radius * Math.cos(a - Math.PI / 2);
                      const y = 50 + radius * Math.sin(a - Math.PI / 2);
                      return `${x},${y}`;
                    })
                    .join(' ');
                  return (
                    <polygon
                      key={scale}
                      points={points}
                      fill="none"
                      stroke="#1E2D40"
                      strokeWidth="0.5"
                    />
                  );
                })}

                {/* Radar axis lines */}
                {angles.map((a, i) => {
                  const x = 50 + 40 * Math.cos(a - Math.PI / 2);
                  const y = 50 + 40 * Math.sin(a - Math.PI / 2);
                  return (
                    <line
                      key={i}
                      x1="50"
                      y1="50"
                      x2={x}
                      y2={y}
                      stroke="#1E2D40"
                      strokeWidth="0.5"
                    />
                  );
                })}

                {/* score polygon shape overlay */}
                {drawProgress > 0 && (
                  <polygon
                    points={pointsString}
                    fill="rgba(99, 102, 241, 0.18)"
                    stroke="#6366F1"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
              </svg>

              {/* Axis Labels (HTML absolutely positioned above SVG) */}
              <div className="absolute top-1 text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Tech</div>
              <div className="absolute right-0 top-1/3 text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Comm</div>
              <div className="absolute right-6 bottom-4 text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Conf</div>
              <div className="absolute left-6 bottom-4 text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Rel</div>
              <div className="absolute left-0 top-1/3 text-[9px] font-bold text-slate-400 uppercase font-mono tracking-wider">Apt</div>
            </div>
          </div>

          {/* RIGHT: AI Report details (7 columns) */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            {/* Header info */}
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 border-b border-[#1E2D40]/60 pb-5">
              <div>
                <h3 className="text-xl font-bold text-white leading-none">Priya Sharma</h3>
                <span className="text-xs text-slate-400 font-semibold block mt-1.5">
                  Applicant: Senior Backend Systems Engineer
                </span>
              </div>

              {/* Score ring */}
              <div className="flex items-center gap-3">
                <div className="relative w-14 h-14">
                  <svg width="100%" height="100%" className="transform -rotate-90">
                    <circle cx="28" cy="28" r="24" fill="transparent" stroke="#1E2D40" strokeWidth="4" />
                    <circle
                      cx="28"
                      cy="28"
                      r="24"
                      fill="transparent"
                      stroke="#10B981"
                      strokeWidth="4"
                      strokeDasharray={2 * Math.PI * 24}
                      strokeDashoffset={2 * Math.PI * 24 - (2 * Math.PI * 24 * (87 * drawProgress)) / 100}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white">
                    {Math.round(87 * drawProgress)}
                  </div>
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Aggregate score</span>
                  <span className="text-xs font-extrabold text-emerald-400 tracking-wide mt-0.5">87 / 100</span>
                </div>
              </div>
            </div>

            {/* Metrics progression bars */}
            <div className="flex flex-col gap-3">
              {[
                { name: 'Technical depth', val: scores.technical, color: 'bg-[#6366F1]' },
                { name: 'Communication', val: scores.communication, color: 'bg-[#8B5CF6]' },
                { name: 'Confidence', val: scores.confidence, color: 'bg-[#06B6D4]' },
                { name: 'Relevance', val: scores.relevance, color: 'bg-emerald-500' },
                { name: 'Aptitude', val: scores.aptitude, color: 'bg-amber-500' },
              ].map((m) => (
                <div key={m.name} className="flex justify-between items-center gap-4 text-xs font-semibold text-slate-300">
                  <span className="w-28 shrink-0">{m.name}</span>
                  <div className="flex-1 bg-slate-800/40 border border-[#1E2D40]/30 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${m.color} rounded-full transition-all duration-700`}
                      style={{ width: `${m.val * drawProgress}%` }}
                    />
                  </div>
                  <span className="w-8 text-right font-mono font-bold">{Math.round(m.val * drawProgress)}</span>
                </div>
              ))}
            </div>

            {/* AI Summary note block */}
            <div className="border-l-2 border-[#6366F1] pl-4 py-1.5 bg-[#6366F1]/5 rounded-r-lg">
              <span className="text-[9px] font-mono text-[#6366F1] font-black uppercase tracking-widest block mb-1">
                AI Synthesis Summary
              </span>
              <p className="text-xs text-slate-300 leading-relaxed italic">
                "Priya demonstrates exceptional distributed systems knowledge, specifically scaling caching layers. Recommend for core technical tracks. Spot checks for brief articulation recommended."
              </p>
            </div>

            {/* Bottom details */}
            <div className="flex justify-between items-center text-[10px] font-mono text-[#3D4F63] border-t border-[#1E2D40]/30 pt-4">
              <span>Evaluated by GPT-4o engine</span>
              <span>Compile time: 3.1s</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default EvaluationSection;
