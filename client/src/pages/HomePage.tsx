import React, { useState } from 'react';
import { useSmoothScroll } from '../hooks/useSmoothScroll';
import { PageLoader } from '../components/home/PageLoader';
import { ScrollProgressBar } from '../components/ui/ScrollProgressBar';
import { CustomCursor } from '../components/ui/CustomCursor';
import Navbar from '../components/home/Navbar';
import HeroSection from '../components/home/HeroSection';
import LogoTicker from '../components/home/LogoTicker';
import StatsBar from '../components/home/StatsBar';
import FeaturesSection from '../components/home/FeaturesSection';
import HowItWorksSection from '../components/home/HowItWorksSection';
import AIInterviewDemo from '../components/home/AIInterviewDemo';
import EvaluationSection from '../components/home/EvaluationSection';
import TestimonialsSection from '../components/home/TestimonialsSection';
import PricingSection from '../components/home/PricingSection';
import FAQSection from '../components/home/FAQSection';
import CTASection from '../components/home/CTASection';
import Footer from '../components/home/Footer';

export const HomePage: React.FC = () => {
  // Initialize smooth scroll via Lenis + GSAP ScrollTrigger
  useSmoothScroll();

  const [loadingComplete, setLoadingComplete] = useState(false);

  return (
    <>
      {/* Cinematic Branded Page Loader */}
      <PageLoader onComplete={() => setLoadingComplete(true)} />

      {loadingComplete && (
        <div className="relative min-h-screen bg-[#070A10] text-[#F0F4FF] overflow-x-hidden selection:bg-[#6366F1]/30 selection:text-white">
          {/* Scroll progress indicators & Custom Cursor filters */}
          <ScrollProgressBar />
          <CustomCursor />

          {/* Site Navigation */}
          <Navbar />

          {/* Structural Layout Components */}
          <main>
            <HeroSection />
            <LogoTicker />
            <StatsBar />
            <FeaturesSection />
            <HowItWorksSection />
            <AIInterviewDemo />
            <EvaluationSection />
            <TestimonialsSection />
            <PricingSection />
            <FAQSection />
            <CTASection />
          </main>

          {/* Site Footer */}
          <Footer />
        </div>
      )}
    </>
  );
};

export default HomePage;
