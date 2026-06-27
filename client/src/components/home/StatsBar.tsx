import React from 'react';
import CountUp from 'react-countup';
import { useInView } from 'react-intersection-observer';

export const StatsBar: React.FC = () => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  const stats = [
    { value: 48000, suffix: '+', label: 'Interviews Conducted', decimals: 0 },
    { value: 94, suffix: '%', label: 'Completion Rate', decimals: 0 },
    { value: 3.2, suffix: ' min', label: 'Avg. Time to Evaluate', decimals: 1 },
    { value: 2400, suffix: '+', label: 'Companies Trust Us', decimals: 0 },
  ];

  return (
    <section ref={ref} className="relative bg-[#0D1117] border-b border-[#1E2D40] py-12 select-none">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 divide-y lg:divide-y-0 lg:divide-x divide-[#1E2D40]">
          {stats.map((stat, idx) => (
            <div
              key={idx}
              className={`flex flex-col items-center justify-center text-center p-4 lg:p-0 ${
                idx >= 2 ? 'pt-8 lg:pt-0' : ''
              }`}
            >
              {/* Animated value countup */}
              <div className="text-3xl lg:text-4.5xl font-sans font-black text-white leading-none tracking-tight">
                {inView ? (
                  <CountUp
                    end={stat.value}
                    decimals={stat.decimals}
                    duration={2.2}
                    separator=","
                  />
                ) : (
                  <span>0</span>
                )}
                <span className="text-[#6366F1]">{stat.suffix}</span>
              </div>
              <span className="text-xs font-semibold text-slate-400 mt-2 uppercase tracking-widest font-sans">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default StatsBar;
