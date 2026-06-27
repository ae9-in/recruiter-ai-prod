import React from 'react';
import { Linkedin, Twitter, Github, Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="relative bg-[#070A10] border-t border-[#1E2D40] py-16 overflow-hidden select-none">
      {/* Huge background watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[14vw] font-sans font-black text-slate-800/2 leading-none pointer-events-none select-none z-0">
        RECRUIT AI
      </div>

      <div className="max-w-7xl mx-auto px-6 relative z-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Company info (4 columns) */}
        <div className="lg:col-span-4 flex flex-col items-start gap-4">
          <div className="flex items-center gap-1.5 select-none">
            <div className="w-6.5 h-6.5 rounded-lg bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center text-white font-black text-xs">
              R
            </div>
            <span className="font-sans font-bold text-white tracking-widest text-sm">RECRUIT AI</span>
          </div>
          <p className="text-slate-500 text-xs leading-relaxed max-w-xs font-light">
            Automating candidate interviews and scorecard comparisons with state-of-the-art AI.
          </p>
          {/* Social icons */}
          <div className="flex items-center gap-3.5 mt-2">
            <a href="#" className="w-8 h-8 rounded-lg border border-[#1E2D40] flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-500 transition-colors">
              <Linkedin className="w-4 h-4" />
            </a>
            <a href="#" className="w-8 h-8 rounded-lg border border-[#1E2D40] flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-500 transition-colors">
              <Twitter className="w-4 h-4" />
            </a>
            <a href="#" className="w-8 h-8 rounded-lg border border-[#1E2D40] flex items-center justify-center text-slate-400 hover:text-white hover:border-slate-500 transition-colors">
              <Github className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Product links (2 columns) */}
        <div className="lg:col-span-2 flex flex-col items-start text-left gap-3.5">
          <h4 className="text-[10px] font-mono tracking-widest text-white uppercase font-bold">Product</h4>
          {['Features', 'How It Works', 'Pricing', 'Demo', 'Security'].map((link) => (
            <a key={link} href="#" className="text-xs text-slate-500 hover:text-slate-300 transition-colors font-semibold">
              {link}
            </a>
          ))}
        </div>

        {/* Company links (2 columns) */}
        <div className="lg:col-span-2 flex flex-col items-start text-left gap-3.5">
          <h4 className="text-[10px] font-mono tracking-widest text-white uppercase font-bold">Company</h4>
          {['About Us', 'Careers', 'Developer Blog', 'Press Room', 'Contact Us'].map((link) => (
            <a key={link} href="#" className="text-xs text-slate-500 hover:text-slate-300 transition-colors font-semibold">
              {link}
            </a>
          ))}
        </div>

        {/* Legal links (4 columns) */}
        <div className="lg:col-span-4 flex flex-col items-start text-left gap-3.5">
          <h4 className="text-[10px] font-mono tracking-widest text-white uppercase font-bold">Legal & Compliance</h4>
          {['Privacy Policy', 'Terms of Service', 'Cookie Declaration', 'GDPR Compliance', 'SOC 2 Security Logins'].map((link) => (
            <a key={link} href="#" className="text-xs text-slate-500 hover:text-slate-300 transition-colors font-semibold">
              {link}
            </a>
          ))}
        </div>
      </div>

      <hr className="border-[#1E2D40]/60 max-w-7xl mx-auto px-6 my-10 relative z-10" />

      {/* Bottom bar */}
      <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col md:flex-row justify-between items-center gap-4 text-[10px] font-mono text-[#3D4F63]">
        <span>© 2025 Recruit AI. All rights reserved.</span>
        <div className="flex items-center gap-1">
          <span>Built in India</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-current" />
          <span>• Powered by AI</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
