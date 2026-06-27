import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ProctorOverlayProps {
  isVisible: boolean;
  message: string;
  count: number;
}

export const ProctorOverlay: React.FC<ProctorOverlayProps> = ({ isVisible, message, count }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#0A0D14]/90 backdrop-blur-md flex items-center justify-center z-50 p-6"
        >
          <motion.div
            initial={{ scale: 0.9, y: 10 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 10 }}
            className="max-w-md w-full bg-[#111827] border border-rose-500/30 rounded-xl p-8 text-center shadow-[0_0_50px_rgba(239,68,68,0.15)]"
          >
            <div className="w-16 h-16 rounded-full bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-500 mx-auto mb-6">
              <ShieldAlert className="w-8 h-8 animate-pulse" />
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2 uppercase tracking-wide">Proctoring Violation</h3>
            
            <div className="bg-[#1C2333] border border-[#2A3347] rounded-lg px-4 py-3 text-slate-300 font-semibold inline-block mb-5">
              Warning <span className="text-rose-500 font-black">{count}</span> / 3
            </div>

            <p className="text-sm text-slate-400 leading-relaxed mb-6">
              {message}
            </p>

            <div className="text-xs font-semibold text-rose-400 uppercase tracking-widest leading-none bg-rose-950/20 py-2 border border-rose-900/35 rounded-lg animate-pulse">
              Stay in the exam frame to avoid automatic failure.
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default ProctorOverlay;
