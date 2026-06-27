import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Mail, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useToast } from '../../hooks/useToast';

const schema = z.object({
  email: z.string().email('Please enter a valid email address'),
});

type Fields = z.infer<typeof schema>;

export const ForgotPasswordPage: React.FC = () => {
  const { showToast } = useToast();
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Fields>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: Fields) => {
    setLoading(true);
    // Simulate sending recovery email
    setTimeout(() => {
      setLoading(false);
      setSuccess(true);
      showToast('A recovery link has been dispatched to your inbox.', 'success');
    }, 1500);
  };

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-void hero-mesh dot-grid relative px-4">
      <div className="w-full max-w-md bg-[#111827] border border-[#2A3347] rounded-xl p-8 shadow-2xl glassmorphism z-10 relative">
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.45)] mb-3">
            <span className="text-white font-black text-xl">R</span>
          </div>
          <h2 className="text-lg font-bold text-white tracking-widest leading-none">RECOVERY CENTER</h2>
          <span className="text-xs text-slate-400 font-semibold tracking-wider mt-1.5 uppercase">
            Reset Recruiter Credentials
          </span>
        </div>

        {!success ? (
          <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
            <p className="text-xs text-slate-400 leading-relaxed text-center mb-2">
              Enter your registered corporate email address below. We'll transmit a secure reset token with a 15-minute expiration deadline.
            </p>

            <div className="relative">
              <Input
                {...register('email')}
                type="email"
                label="Registered Business Email"
                placeholder="name@company.com"
                error={errors.email?.message}
                className="pl-10"
              />
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-[38px]" />
            </div>

            <Button type="submit" loading={loading} className="w-full mt-2">
              Transmit Reset Code
            </Button>
          </form>
        ) : (
          <div className="text-center py-4 flex flex-col gap-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto">
              <svg className="w-6 h-6 animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 19v-8.93a2 2 0 01.89-1.664l8-4a2 2 0 011.83 0l8 4a2 2 0 01.89 1.664V19A2 2 0 0118 21H6a2 2 0 01-2-2z" />
              </svg>
            </div>
            <h4 className="text-sm font-bold text-white">Dispatched Successfully</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              If a profile is registered under that address, a reset code will arrive shortly. Please check your spam folder if it doesn't appear.
            </p>
          </div>
        )}

        <hr className="border-[#2A3347]/50 my-6" />

        <Link
          to="/login"
          className="flex items-center justify-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-all"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Login Panel
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
