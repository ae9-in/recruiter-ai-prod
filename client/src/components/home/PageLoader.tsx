import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface PageLoaderProps {
  onComplete: () => void;
}

export const PageLoader: React.FC<PageLoaderProps> = ({ onComplete }) => {
  const [text, setText] = useState('');
  const [isVisible, setIsVisible] = useState(true);
  const targetText = 'Recruit AI';

  useEffect(() => {
    // Check if the loader has already run this session
    const hasVisited = sessionStorage.getItem('recruit-ai-visited');
    if (hasVisited) {
      onComplete();
      setIsVisible(false);
      return;
    }

    // 1. Typewriter Animation (50ms per char)
    let curIndex = 0;
    const interval = setInterval(() => {
      if (curIndex < targetText.length) {
        setText(targetText.substring(0, curIndex + 1));
        curIndex++;
      } else {
        clearInterval(interval);
      }
    }, 60);

    // 2. Scan sweep & fade sequences
    const hideTimeout = setTimeout(() => {
      setIsVisible(false);
      sessionStorage.setItem('recruit-ai-visited', 'true');
      // Wait for exit transition to complete before triggering completion
      setTimeout(onComplete, 400);
    }, 1500);

    return () => {
      clearInterval(interval);
      clearTimeout(hideTimeout);
    };
  }, [onComplete]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="fixed inset-0 bg-[#070A10] z-[9999] flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Branded Loading Typewriter */}
          <div className="relative">
            <h1 className="text-xl md:text-2xl font-mono font-bold tracking-widest text-[#6366F1] select-none">
              {text}
              <span className="animate-pulse">_</span>
            </h1>
          </div>

          {/* Sweep scan laser line */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: '100%' }}
            transition={{ delay: 0.6, duration: 0.8, ease: 'easeInOut' }}
            className="absolute top-1/2 left-0 right-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#6366F1] to-transparent shadow-[0_0_12px_rgba(99,102,241,0.6)]"
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PageLoader;
