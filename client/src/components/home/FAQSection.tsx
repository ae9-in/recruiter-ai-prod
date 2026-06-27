import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const FAQSection: React.FC = () => {
  const [openIdx, setOpenIdx] = useState<number | null>(null);

  const faqs = [
    {
      q: 'How does the AI know what questions to ask?',
      a: 'You construct interview templates linked with job openings. Recruit AI dynamically selects role-specific questions from standard question banks or your custom lists to ensure evaluations are consistent yet fraud-resistant.',
    },
    {
      q: 'Can candidates take the interview on mobile devices?',
      a: 'Yes, the interview room is built with mobile responsiveness. The webcam, speaker prompts, voice recording, and basic anti-cheat tracking functions operate seamlessly on modern iOS & Android browsers.',
    },
    {
      q: 'How is candidate PII and recording data protected?',
      a: 'We encrypt all data in transit (TLS 1.3) and at rest (AES-256). Candidate webcam captures and voice files are stored in private AWS S3 buckets using scoped pre-signed URLs with a strict 1-hour access expiration.',
    },
    {
      q: 'What happens if a candidate disconnects mid-interview?',
      a: 'Our interview engine is stateful. Candidates can rejoin using their token. Recorded video files are uploaded in 30-second chunks, meaning only the current question chunk is lost during a sudden network failure.',
    },
    {
      q: 'How accurate is the automated scoring?',
      a: 'In verification testing, automated AI scores correlated with expert human recruiter scoring sheets at a 0.91 Pearson coefficient. The AI acts as a consistent primary filter to streamline screening queues.',
    },
  ];

  const toggleFAQ = (idx: number) => {
    setOpenIdx(openIdx === idx ? null : idx);
  };

  return (
    <section id="faq" className="relative bg-[#070A10] py-24 border-b border-[#1E2D40]/60 select-none overflow-hidden">
      {/* Background large watermark */}
      <div className="absolute right-0 bottom-0 text-[180px] font-sans font-black text-slate-800/5 leading-none translate-x-12 translate-y-12 select-none pointer-events-none">
        ?
      </div>

      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 relative z-10">
        {/* Left column (5 columns) */}
        <div className="lg:col-span-5 flex flex-col justify-center items-start text-left gap-4 relative">
          <span className="text-[10px] font-mono tracking-widest text-[#6366F1] uppercase font-bold">
            Frequently Asked
          </span>
          <h2 className="text-3xl md:text-4xl font-sans font-black text-white tracking-tight leading-tight">
            Honest answers to legal & security questions.
          </h2>
          <p className="text-xs text-slate-400 leading-relaxed font-light">
            If you need detailed compliance worksheets or have custom infrastructure security questions, reach out to <a href="mailto:support@recruitai.com" className="text-[#6366F1] underline">support@recruitai.com</a>.
          </p>
        </div>

        {/* Right column (7 columns) - Accordion */}
        <div className="lg:col-span-7 flex flex-col divide-y divide-[#1E2D40]">
          {faqs.map((faq, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div key={idx} className="py-5 first:pt-0 last:pb-0">
                <button
                  onClick={() => toggleFAQ(idx)}
                  className="w-full flex items-center justify-between text-left outline-none gap-4 group"
                >
                  <span className={`text-sm font-semibold transition-colors duration-250 ${
                    isOpen ? 'text-white' : 'text-slate-300 group-hover:text-white'
                  }`}>
                    {faq.q}
                  </span>
                  <div
                    className={`w-7 h-7 rounded-full bg-[#0D1117] border border-[#1E2D40] flex items-center justify-center text-slate-400 group-hover:text-white transition-all transform shrink-0 ${
                      isOpen ? 'rotate-45 border-[#6366F1]' : ''
                    }`}
                  >
                    <Plus className="w-4 h-4" />
                  </div>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.25, ease: 'easeInOut' }}
                      className="overflow-hidden"
                    >
                      <div className="pt-4.5 pb-2 text-xs text-slate-400 leading-relaxed max-w-2xl font-light border-l-2 border-[#6366F1] pl-4 mt-1">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default FAQSection;
