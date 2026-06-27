import React, { useState } from 'react';
import { clsx } from 'clsx';
import { Mic, MessageSquare, ChevronRight, Play } from 'lucide-react';

interface ResponseItem {
  _id: string;
  question: {
    _id: string;
    text: string;
    category: string;
    difficulty: string;
  };
  answerType: string;
  answerText: string | null;
  aiTranscript: string | null;
  followUpQuestion: string | null;
  followUpAnswerText: string | null;
}

interface TranscriptViewerProps {
  responses: ResponseItem[];
}

export const TranscriptViewer: React.FC<TranscriptViewerProps> = ({ responses }) => {
  const [activeIdx, setActiveIdx] = useState(0);

  if (responses.length === 0) {
    return (
      <div className="text-center py-8 text-xs text-slate-500 font-semibold uppercase tracking-wider">
        No interview transcripts recorded yet
      </div>
    );
  }

  const activeResponse = responses[activeIdx];

  return (
    <div className="flex flex-col md:flex-row gap-6 border border-[#2A3347] rounded-xl bg-[#111827] overflow-hidden min-h-[350px]">
      {/* Questions Sidebar List */}
      <div className="w-full md:w-1/3 border-r border-[#2A3347] divide-y divide-[#2A3347]/60 overflow-y-auto max-h-[450px]">
        {responses.map((item, idx) => (
          <button
            key={item._id}
            onClick={() => setActiveIdx(idx)}
            className={clsx(
              'w-full flex items-start gap-3 px-4.5 py-4 text-left transition-all outline-none',
              activeIdx === idx
                ? 'bg-[#1C2333] border-l-2 border-l-[#6366F1]'
                : 'hover:bg-[#1C2333]/30'
            )}
          >
            <div className="w-5 h-5 rounded-full bg-slate-800 border border-[#2A3347] flex items-center justify-center text-[10px] font-bold text-slate-300 shrink-0 mt-0.5">
              {idx + 1}
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="text-xs font-bold text-white truncate">Q: {item.question?.text}</h4>
              <span className="text-[10px] text-slate-400 capitalize font-medium">
                {item.question?.category} • {item.question?.difficulty}
              </span>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-500 shrink-0 self-center" />
          </button>
        ))}
      </div>

      {/* active Dialogue Panel */}
      <div className="flex-1 p-6 overflow-y-auto max-h-[450px] flex flex-col gap-6">
        {activeResponse && (
          <>
            {/* Primary Question */}
            <div className="flex gap-4">
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 shrink-0">
                <MessageSquare className="w-4.5 h-4.5" />
              </div>
              <div>
                <span className="text-[10px] text-indigo-400 font-bold uppercase tracking-widest leading-none">Interviewer AI</span>
                <p className="text-sm font-semibold text-slate-200 mt-1 leading-relaxed">
                  {activeResponse.question?.text}
                </p>
              </div>
            </div>

            {/* Candidate Answer */}
            <div className="flex gap-4 border-l border-slate-800/80 pl-4 py-1">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <Mic className="w-4.5 h-4.5" />
              </div>
              <div className="flex-1 min-w-0">
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest leading-none">Candidate Response</span>
                <p className="text-sm text-slate-300 mt-1.5 leading-relaxed bg-[#1C2333]/30 p-3.5 border border-[#2A3347]/50 rounded-lg italic">
                  "{activeResponse.aiTranscript || activeResponse.answerText || 'Audio response recorded.'}"
                </p>
              </div>
            </div>

            {/* Follow-up question dialogue block (if present) */}
            {activeResponse.followUpQuestion && (
              <>
                <hr className="border-[#2A3347]/45" />

                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                    <MessageSquare className="w-4.5 h-4.5" />
                  </div>
                  <div>
                    <span className="text-[10px] text-purple-400 font-bold uppercase tracking-widest leading-none">AI Follow-up Question</span>
                    <p className="text-sm font-semibold text-slate-200 mt-1 leading-relaxed">
                      {activeResponse.followUpQuestion}
                    </p>
                  </div>
                </div>

                <div className="flex gap-4 border-l border-slate-800/80 pl-4 py-1">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                    <Mic className="w-4.5 h-4.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest leading-none">Candidate Response</span>
                    <p className="text-sm text-slate-300 mt-1.5 leading-relaxed bg-[#1C2333]/30 p-3.5 border border-[#2A3347]/50 rounded-lg italic">
                      "{activeResponse.followUpAnswerText || 'No followup spoken response recorded.'}"
                    </p>
                  </div>
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TranscriptViewer;
