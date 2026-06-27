import React, { useState, useEffect } from 'react';
import { TypeAnimation } from 'react-type-animation';
import { Mic, ArrowRight, Play, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AIInterviewDemo: React.FC = () => {
  const demoQuestions = [
    'Tell me about a time you led a team through a difficult technical challenge.',
    'How do you approach debugging a production issue with no logs?',
    'Walk me through your experience with building distributed cache layers.',
    'Describe a situation where you had to learn something quickly under pressure.',
    'How do you handle disagreements with senior engineers on technical decisions?',
  ];

  const [questionIdx, setQuestionIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(true);
  const [timerSeconds, setTimerSeconds] = useState(165); // 02:45
  const [waveformHeights, setWaveformHeights] = useState<number[]>([30, 50, 70, 40, 60, 30, 20]);

  // 1. Cycle to the next question
  const handleNextQuestion = () => {
    setIsSpeaking(true);
    setQuestionIdx((prev) => (prev + 1) % demoQuestions.length);
    // Reset timer to a random duration
    setTimerSeconds(Math.floor(Math.random() * 90) + 120); // 2:00 to 3:30
  };

  // 2. TTS Waveform animation heights logic
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSpeaking) {
      interval = setInterval(() => {
        setWaveformHeights(
          Array.from({ length: 7 }, () => Math.floor(Math.random() * 80) + 20)
        );
      }, 120);
    } else {
      setWaveformHeights([20, 20, 20, 20, 20, 20, 20]);
    }
    return () => clearInterval(interval);
  }, [isSpeaking]);

  // Handle TTS speaking timeout simulation
  useEffect(() => {
    if (isSpeaking) {
      const timer = setTimeout(() => {
        setIsSpeaking(false);
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isSpeaking, questionIdx]);

  // 3. Countdown timer logic
  useEffect(() => {
    const timer = setInterval(() => {
      setTimerSeconds((prev) => (prev > 0 ? prev - 1 : 180));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <section id="demo" className="relative bg-[#070A10] py-24 border-b border-[#1E2D40]/60 select-none">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center relative z-10">
        {/* Left Side: Mock Interview Window (7 columns) */}
        <div className="lg:col-span-7 flex flex-col items-center">
          {/* Live indicator badge */}
          <div className="flex items-center gap-2 mb-4 px-3 py-1 bg-indigo-500/10 border border-indigo-500/35 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-indigo-400 animate-pulse" />
            <span className="text-[9px] font-mono tracking-widest text-[#6366F1] font-black uppercase">
              Live Demo — Interactive
            </span>
          </div>

          {/* Browser Container */}
          <div className="w-full bg-[#0D1117] border border-[#1E2D40] rounded-2xl shadow-[0_0_60px_rgba(99,102,241,0.12)] overflow-hidden flex flex-col">
            {/* Browser Header Bar */}
            <div className="px-4 py-3 bg-[#070A10] border-b border-[#1E2D40] flex items-center justify-between">
              {/* macOS style buttons */}
              <div className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
              </div>
              <span className="text-[10px] font-mono text-slate-500 font-semibold tracking-wider uppercase">
                RECRUIT AI PORTAL
              </span>
              <span className="text-slate-600 text-xs">⏱ {formatTimer(timerSeconds)}</span>
            </div>

            {/* Main Content Splitting */}
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 border-b border-[#1E2D40]/60">
              {/* AI Avatar */}
              <div className="bg-[#070A10]/60 border border-[#1E2D40]/80 rounded-xl p-5 flex flex-col items-center justify-center gap-3 min-h-[160px] text-center">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-white font-black text-sm border border-[#2A3347]">
                  AI
                </div>
                <span className="text-[10px] font-mono tracking-wider uppercase text-slate-500 font-bold">Interviewer AI</span>
                {/* Voice waveform */}
                <div className="flex gap-1 h-8 items-end justify-center">
                  {waveformHeights.map((h, idx) => (
                    <div
                      key={idx}
                      className="w-1 rounded-full bg-gradient-to-t from-[#6366F1] to-[#06B6D4] transition-all duration-150"
                      style={{ height: `${h}%` }}
                    />
                  ))}
                </div>
              </div>

              {/* Webcam Preview Feed */}
              <div className="bg-[#070A10]/60 border border-[#1E2D40]/80 rounded-xl flex items-center justify-center relative min-h-[160px] overflow-hidden group">
                <div className="absolute inset-0 bg-[#070A10]/40 flex flex-col items-center justify-center text-slate-500 text-center gap-1">
                  <Play className="w-6 h-6 opacity-30 animate-pulse text-indigo-400" />
                  <span className="text-[9px] font-mono tracking-widest uppercase opacity-60">Webcam Active</span>
                </div>
              </div>
            </div>

            {/* Dynamic Question Prompt Area */}
            <div className="p-6 bg-[#070A10]/30 min-h-[100px] flex items-center">
              <div className="w-full">
                <span className="text-[8px] font-mono text-indigo-400 tracking-widest uppercase block mb-1.5 font-bold">Question Prompt</span>
                <div className="text-xs md:text-sm font-semibold text-slate-200 leading-relaxed min-h-[48px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={questionIdx}
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <TypeAnimation
                        sequence={[demoQuestions[questionIdx]]}
                        speed={75}
                        cursor={false}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* Interaction buttons */}
            <div className="px-6 py-4 bg-[#070A10] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-500">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-600"></span>
                </span>
                <span className="tracking-wide">{isSpeaking ? 'AI Speaking' : 'Mic Capturing...'}</span>
              </div>
              <button
                onClick={handleNextQuestion}
                className="bg-[#6366F1] hover:bg-[#5558E3] text-white font-bold text-[11px] uppercase tracking-wider px-4.5 py-2.5 rounded-lg flex items-center gap-1.5 transition-all shadow-[0_4px_15px_rgba(99,102,241,0.25)]"
              >
                Next Question
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side: Copy/Text descriptions (5 columns) */}
        <div className="lg:col-span-5 flex flex-col gap-6 text-left">
          <span className="text-[10px] font-mono tracking-widest text-[#06B6D4] uppercase font-bold">
            Interactive Showcase
          </span>
          <h2 className="text-2xl md:text-3.5xl font-sans font-black text-white tracking-tight leading-tight">
            Experience the interview room.
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed font-light">
            Recruit AI doesn't just record answers. It understands technical depth, evaluates speech patterns, and determines if candidates need context-aware follow-up probes.
          </p>

          <div className="flex flex-col gap-3.5 mt-2">
            {[
              'Autonomous Voice & Video capture',
              'Real-time automated Whisper transcription',
              'Context-aware technical follow-ups',
              'Proctoring blur & tab tracking triggers',
            ].map((bullet) => (
              <div key={bullet} className="flex items-center gap-3 text-xs font-semibold text-slate-200">
                <CheckCircle2 className="w-4.5 h-4.5 text-[#06B6D4] shrink-0" />
                <span>{bullet}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AIInterviewDemo;
