import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export const PricingSection: React.FC = () => {
  const [isAnnual, setIsAnnual] = useState(false);

  const tiers = [
    {
      name: 'Starter Track',
      priceMonthly: 79,
      priceAnnual: 59,
      description: 'Ideal for early-stage startups validation processes.',
      features: [
        '5 Candidates per month',
        '2 Interview rounds limit',
        'Basic GPT-4o-mini scoring',
        'Standard Email invitations',
        'Standard PDF exports',
      ],
      cta: 'Start Free Trial',
      featured: false,
    },
    {
      name: 'Professional Team',
      priceMonthly: 199,
      priceAnnual: 149,
      description: 'Scale evaluations with proctoring & comparative matrices.',
      features: [
        'Unlimited Candidate sessions',
        'Unlimited Interview rounds',
        'Premium GPT-4o dimension analysis',
        'SMS + Email invitation channels',
        'Advanced comparative grids',
        'Anti-cheat proctoring blur overlay',
        'Priority Slack customer support',
      ],
      cta: 'Upgrade to Pro',
      featured: true,
    },
    {
      name: 'Enterprise Scale',
      priceMonthly: 499,
      priceAnnual: 379,
      description: 'Dedicated SLAs, custom models, and audit integrations.',
      features: [
        'Everything in Professional package',
        'Custom system system prompt templates',
        'Append-only Audit log reports export',
        'SAML/SSO Single-Sign-On configuration',
        '99.9% uptime Service Level Agreement',
        'REST API & developer webhook keys',
      ],
      cta: 'Contact Enterprise',
      featured: false,
    },
  ];

  return (
    <section id="pricing" className="relative bg-[#070A10] py-24 border-b border-[#1E2D40]/60 select-none">
      <div className="max-w-7xl mx-auto px-6 relative z-10 flex flex-col items-center">
        {/* Section Header */}
        <div className="text-center mb-10 max-w-2xl mx-auto">
          <span className="text-[10px] font-mono tracking-widest text-[#6366F1] uppercase font-bold">
            Transparent Pricing
          </span>
          <h2 className="text-3xl md:text-4.5xl font-sans font-black text-white tracking-tight mt-3">
            Simple Plans. Tailored Scale.
          </h2>
        </div>

        {/* Monthly / Annual billing toggle */}
        <div className="flex items-center gap-4.5 bg-[#0D1117] border border-[#1E2D40] p-1 rounded-full mb-16 relative">
          <button
            onClick={() => setIsAnnual(false)}
            className={`px-5 py-2 text-xs font-semibold rounded-full transition-all outline-none ${
              !isAnnual ? 'bg-[#1C2333] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setIsAnnual(true)}
            className={`px-5 py-2 text-xs font-semibold rounded-full transition-all outline-none ${
              isAnnual ? 'bg-[#1C2333] text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Annual Billing
          </button>

          {/* Discount badge */}
          {isAnnual && (
            <motion.span
              initial={{ scale: 0, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              className="absolute -top-6 -right-6 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 rounded-full uppercase"
            >
              Save 20%
            </motion.span>
          )}
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-stretch w-full max-w-5xl">
          {tiers.map((tier, idx) => {
            const currentPrice = isAnnual ? tier.priceAnnual : tier.priceMonthly;

            return (
              <div
                key={idx}
                className={`relative flex flex-col justify-between rounded-2xl p-6.5 md:p-8 bg-[#0D1117] border transition-all duration-300 ${
                  tier.featured
                    ? 'border-[#6366F1] shadow-[0_0_30px_rgba(99,102,241,0.08)] lg:scale-[1.03] lg:z-10'
                    : 'border-[#1E2D40] hover:border-slate-700'
                }`}
              >
                {/* Popular pill tag */}
                {tier.featured && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-[#6366F1] text-white text-[9px] font-mono font-bold tracking-widest px-3 py-1 rounded-full uppercase">
                    Most Popular
                  </span>
                )}

                <div>
                  <span className="text-[10px] font-mono text-[#6366F1] tracking-widest uppercase font-bold">
                    {tier.name}
                  </span>
                  <div className="flex items-baseline mt-4 mb-2">
                    <span className="text-4xl md:text-5xl font-sans font-black text-white tracking-tight">
                      ${currentPrice}
                    </span>
                    <span className="text-slate-500 text-xs font-semibold ml-2 uppercase font-mono">
                      / month
                    </span>
                  </div>
                  <p className="text-slate-500 text-[11px] font-medium leading-relaxed mb-6 font-mono">
                    {isAnnual ? 'Billed annually' : 'Billed monthly'}
                  </p>
                  <p className="text-slate-400 text-xs leading-relaxed mb-6">
                    {tier.description}
                  </p>

                  <hr className="border-[#1E2D40]/60 my-6" />

                  {/* Feature lists */}
                  <ul className="flex flex-col gap-4 text-left">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-3 text-xs text-slate-300">
                        <Check className="w-4 h-4 text-[#6366F1] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-4">
                  <Link to="/login">
                    <button
                      className={`w-full py-3.5 rounded-xl text-xs font-semibold uppercase tracking-widest transition-all hover:scale-[1.02] active:scale-[0.98] ${
                        tier.featured
                          ? 'bg-[#6366F1] text-white hover:bg-[#5558E3] shadow-[0_4px_20px_rgba(99,102,241,0.25)]'
                          : 'border border-[#1E2D40] text-slate-300 hover:text-white hover:bg-slate-800/10'
                      }`}
                    >
                      {tier.cta}
                    </button>
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
