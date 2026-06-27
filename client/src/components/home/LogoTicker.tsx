import React from 'react';

export const LogoTicker: React.FC = () => {
  const logos = [
    'Infosys',
    'Wipro',
    'HCL Tech',
    'Accenture',
    'TCS',
    'Capgemini',
    'Deloitte',
    'EY Global',
    'KPMG',
    'PwC',
  ];

  // Repeat logos array to ensure seamless infinite transition loop
  const repeatedLogos = [...logos, ...logos, ...logos, ...logos];

  return (
    <section className="relative bg-[#0D1117] border-t border-b border-[#1E2D40] py-8 overflow-hidden select-none">
      {/* Side fades gradient masks */}
      <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#0D1117] to-transparent z-10 pointer-events-none" />
      <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#0D1117] to-transparent z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 mb-4 flex items-center justify-center">
        <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase font-bold">
          Trusted by talent acquisition teams at
        </span>
      </div>

      {/* Infinite scrolling marquee wrapper */}
      <div className="flex overflow-hidden w-full relative">
        <div className="flex gap-20 animate-ticker-scroll hover:play-state-paused py-2 shrink-0">
          {repeatedLogos.map((logo, idx) => (
            <span
              key={idx}
              className="text-sm font-semibold tracking-widest text-[#3D4F63] hover:text-[#6366F1] transition-colors duration-300 font-sans uppercase"
            >
              {logo}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
};

export default LogoTicker;
