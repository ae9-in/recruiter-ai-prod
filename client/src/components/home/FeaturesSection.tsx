import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, FileSpreadsheet, Key, Sliders, Database, FileText, Blocks, Zap, Cpu } from 'lucide-react';

export const FeaturesSection: React.FC = () => {
  return (
    <section id="features" className="relative bg-[#070A10] py-24 overflow-hidden select-none border-b border-[#1E2D40]/60">
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Section Header */}
        <div className="text-center mb-16 max-w-2xl mx-auto">
          <span className="text-[10px] font-mono tracking-widest text-[#6366F1] uppercase font-bold">
            Platform Capabilities
          </span>
          <h2 className="text-3xl md:text-4.5xl font-sans font-black text-white tracking-tight mt-3">
            Everything hiring needs. Nothing it doesn't.
          </h2>
          <p className="text-sm text-slate-400 mt-4 leading-relaxed font-light">
            From first invite to final decision — Recruit AI handles the entire screening pipeline autonomously.
          </p>
        </div>

        {/* Bento Grid (Asymmetric Columns) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* CARD 1: AI Conducts Interviews (Large - 60% / 7 cols) */}
          <div className="lg:col-span-7 bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-8 hover:border-[#6366F1]/30 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_30px_rgba(99,102,241,0.04)] group relative overflow-hidden">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#6366F1]/10 border border-[#6366F1]/20 flex items-center justify-center text-[#6366F1] mb-5">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white tracking-wide">AI Conducts Every Interview</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed max-w-md">
                Ask questions by voice, capture video responses, and trigger follow-up questions contextually — without a human in the room.
              </p>
            </div>

            {/* Visual element: Interview room mockup */}
            <div className="mt-8 border border-[#1E2D40]/80 rounded-xl bg-[#070A10] p-4.5 flex gap-4 h-40 overflow-hidden relative shadow-inner">
              <div className="w-1/2 rounded-lg bg-[#0D1117] border border-[#1E2D40]/50 flex flex-col items-center justify-center p-3 relative">
                {/* Simulated webcam */}
                <div className="w-8 h-8 rounded-full bg-slate-900 border border-[#1E2D40] flex items-center justify-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
                </div>
                <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest mt-2">Feed Online</span>
              </div>
              <div className="flex-1 flex flex-col justify-between">
                <div className="text-[9px] font-mono text-indigo-400 font-bold">Interviewer AI speaking</div>
                <div className="flex gap-1 items-end h-10 my-2">
                  {[1, 2, 3, 4, 5, 6, 7].map((b) => (
                    <div
                      key={b}
                      className="w-1 bg-[#6366F1] rounded-full group-hover:animate-wave-bar origin-bottom"
                      style={{
                        height: `${Math.random() * 80 + 20}%`,
                        animationDelay: `${b * 0.1}s`,
                      }}
                    />
                  ))}
                </div>
                <div className="text-[10px] text-white font-semibold truncate">"Walk me through your experience..."</div>
              </div>
            </div>
          </div>

          {/* CARD 2: Resume Parser (Small - 40% / 5 cols) */}
          <div className="lg:col-span-5 bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-8 hover:border-[#6366F1]/30 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_30px_rgba(99,102,241,0.04)] group relative overflow-hidden">
            <div>
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mb-5">
                <FileText className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-white tracking-wide">Resume Intelligence</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Upload raw PDF CVs and get structured skills inventory lists, career experience graphs, and fit rankings instantly.
              </p>
            </div>

            {/* Visual element: scanning paper */}
            <div className="mt-8 border border-dashed border-[#1E2D40] rounded-xl p-6 bg-[#070A10]/50 relative overflow-hidden h-36 flex flex-col justify-center">
              <div className="absolute left-0 right-0 top-0 h-[1.5px] bg-[#10B981] shadow-[0_0_10px_#10B981] group-hover:animate-scan-line" />
              <div className="flex flex-col gap-2">
                <div className="h-2 w-3/4 bg-slate-800 rounded" />
                <div className="h-2 w-1/2 bg-slate-800 rounded" />
                <div className="h-2 w-5/6 bg-slate-800 rounded" />
              </div>
            </div>
          </div>

          {/* CARD 3: Question Bank (Small - 33% / 4 cols) */}
          <div className="lg:col-span-4 bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-8 hover:border-[#6366F1]/30 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_30px_rgba(99,102,241,0.04)] group relative overflow-hidden">
            <div>
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 mb-5">
                <Database className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white tracking-wide">Curated Questions</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Tap into thousands of questions across categories, or import your own question lists.
              </p>
            </div>
            {/* Categories float badges */}
            <div className="mt-8 flex flex-wrap gap-2">
              {['Technical', 'Aptitude', 'HR General', 'Situational'].map((cat, i) => (
                <span
                  key={cat}
                  style={{ animationDelay: `${i * 0.15}s` }}
                  className="px-3 py-1.5 rounded-lg border border-[#1E2D40] bg-[#070A10]/50 text-[10px] text-slate-400 font-semibold uppercase tracking-wider group-hover:border-[#6366F1]/35 group-hover:text-white transition-all animate-float"
                >
                  {cat}
                </span>
              ))}
            </div>
          </div>

          {/* CARD 4: Radar Scoring (Small - 33% / 4 cols) */}
          <div className="lg:col-span-4 bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-8 hover:border-[#6366F1]/30 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_30px_rgba(99,102,241,0.04)] group relative overflow-hidden">
            <div>
              <div className="w-10 h-10 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-500 mb-5">
                <Sliders className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white tracking-wide">5-Axis AI Evaluation</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Aggregates candidate performance metrics: technical depth, communication, and confidence.
              </p>
            </div>
            {/* Mini SVG Radar drawing */}
            <div className="mt-6 flex justify-center h-28 items-center">
              <svg width="90" height="90" viewBox="0 0 100 100" className="opacity-80">
                <polygon points="50,10 90,40 75,90 25,90 10,40" fill="none" stroke="#1E2D40" strokeWidth="1" />
                <polygon points="50,25 80,48 68,80 32,80 20,48" fill="none" stroke="#1E2D40" strokeWidth="1" />
                <polygon points="50,20 85,42 62,85 28,75 18,35" fill="rgba(99, 102, 241, 0.15)" stroke="#6366F1" strokeWidth="1.5" className="group-hover:scale-105 transform origin-center transition-transform duration-500" />
              </svg>
            </div>
          </div>

          {/* CARD 5: Enterprise Security (Small - 33% / 4 cols) */}
          <div className="lg:col-span-4 bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-8 hover:border-[#6366F1]/30 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_30px_rgba(99,102,241,0.04)] group relative overflow-hidden">
            <div>
              <div className="w-10 h-10 rounded-lg bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-500 mb-5">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white tracking-wide">Enterprise Security</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                OWASP top 10 compliance, AES-256 data encryption at rest, and full proctoring logs.
              </p>
            </div>
            <div className="mt-8 flex items-center justify-center">
              <div className="relative w-12 h-12 flex items-center justify-center">
                <Key className="w-5 h-5 text-slate-400 group-hover:text-white transition-colors" />
                <div className="absolute inset-0 border border-slate-700/60 rounded-full border-dashed group-hover:rotate-185 transition-transform duration-700" />
              </div>
            </div>
          </div>

          {/* CARD 6: One-Click Reports (Medium - 50% / 6 cols) */}
          <div className="lg:col-span-6 bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-8 hover:border-[#6366F1]/30 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_30px_rgba(99,102,241,0.04)] group relative overflow-hidden">
            <div>
              <div className="w-10 h-10 rounded-lg bg-[#06B6D4]/10 border border-[#06B6D4]/25 flex items-center justify-center text-[#06B6D4] mb-5">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white tracking-wide">One-Click Exports</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Download fully styled Excel reports and candidate summary sheets in a single action for offline review.
              </p>
            </div>
            <div className="mt-8 flex gap-4">
              <div className="flex items-center gap-2 bg-[#070A10]/50 border border-[#1E2D40] p-3 rounded-lg text-xs font-semibold text-slate-300">
                <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Excel Sheet
              </div>
              <div className="flex items-center gap-2 bg-[#070A10]/50 border border-[#1E2D40] p-3 rounded-lg text-xs font-semibold text-slate-300">
                <FileText className="w-4 h-4 text-rose-500" /> PDF Summary
              </div>
            </div>
          </div>

          {/* CARD 7: Integrations (Medium - 50% / 6 cols) */}
          <div className="lg:col-span-6 bg-[#0D1117] border border-[#1E2D40] rounded-2xl p-8 hover:border-[#6366F1]/30 transition-all duration-300 flex flex-col justify-between hover:shadow-[0_0_30px_rgba(99,102,241,0.04)] group relative overflow-hidden">
            <div>
              <div className="w-10 h-10 rounded-lg bg-indigo-500/10 border border-indigo-500/25 flex items-center justify-center text-indigo-400 mb-5">
                <Blocks className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white tracking-wide">Developer Integrations</h3>
              <p className="text-xs text-slate-400 mt-2 leading-relaxed">
                Connect seamlessly with Slack channels, Zapier automations, and direct REST APIs.
              </p>
            </div>
            {/* Badges */}
            <div className="mt-8 flex gap-3">
              {['REST API', 'Slack', 'Zapier', 'Webhooks'].map((el) => (
                <div
                  key={el}
                  className="px-3.5 py-2 bg-[#070A10]/50 border border-[#1E2D40] rounded-lg text-[10px] font-bold text-slate-300 uppercase tracking-widest"
                >
                  {el}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FeaturesSection;
