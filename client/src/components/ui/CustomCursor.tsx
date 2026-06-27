import React, { useState, useEffect, useRef } from 'react';

export const CustomCursor: React.FC = () => {
  const [position, setPosition] = useState({ x: -100, y: -100 });
  const [trail, setTrail] = useState({ x: -100, y: -100 });
  const [hovered, setHovered] = useState(false);
  const [isMobile, setIsMobile] = useState(true);

  useEffect(() => {
    // 1. Mobile touch devices check
    const checkTouch = () => {
      setIsMobile(window.matchMedia('(pointer: coarse)').matches);
    };
    checkTouch();

    if (window.matchMedia('(pointer: coarse)').matches) return;

    // 2. Cursor listeners
    const handleMove = (e: MouseEvent) => {
      setPosition({ x: e.clientX, y: e.clientY });
    };

    window.addEventListener('mousemove', handleMove);

    // 3. Hover elements checkers
    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (
        target &&
        (target.tagName === 'A' ||
          target.tagName === 'BUTTON' ||
          target.closest('a') ||
          target.closest('button') ||
          target.getAttribute('role') === 'button')
      ) {
        setHovered(true);
      } else {
        setHovered(false);
      }
    };

    window.addEventListener('mouseover', handleMouseOver);

    // Add cursor-none CSS styling rules to document body
    document.body.classList.add('custom-cursor-active');

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseover', handleMouseOver);
      document.body.classList.remove('custom-cursor-active');
    };
  }, []);

  // 4. Cursor outer ring trail lerping
  useEffect(() => {
    if (isMobile) return;

    let animFrame: number;
    const lerp = () => {
      setTrail((prev) => {
        const dx = position.x - prev.x;
        const dy = position.y - prev.y;
        return {
          x: prev.x + dx * 0.15,
          y: prev.y + dy * 0.15,
        };
      });
      animFrame = requestAnimationFrame(lerp);
    };
    animFrame = requestAnimationFrame(lerp);

    return () => cancelAnimationFrame(animFrame);
  }, [position, isMobile]);

  if (isMobile) return null;

  return (
    <>
      {/* 1. Precise Inner Dot */}
      <div
        className="fixed w-1.5 h-1.5 bg-[#6366F1] rounded-full pointer-events-none z-[9999] -translate-x-1/2 -translate-y-1/2 transition-transform duration-100"
        style={{ left: `${position.x}px`, top: `${position.y}px` }}
      />

      {/* 2. Lerping Outer Glow Ring */}
      <div
        className={`fixed rounded-full pointer-events-none z-[9998] -translate-x-1/2 -translate-y-1/2 transition-all duration-300 ${
          hovered
            ? 'w-10 h-10 border border-[#6366F1] bg-[#6366F1]/5 scale-110 shadow-[0_0_15px_rgba(99,102,241,0.2)]'
            : 'w-7.5 h-7.5 border border-[#6366F1]/50'
        }`}
        style={{ left: `${trail.x}px`, top: `${trail.y}px` }}
      />
    </>
  );
};

export default CustomCursor;
