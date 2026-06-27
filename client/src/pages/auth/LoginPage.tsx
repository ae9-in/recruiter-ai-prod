import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Lock, Mail, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const loginFormSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  mfaCode: z.string().optional(),
});

type LoginFields = z.infer<typeof loginFormSchema>;

export const LoginPage: React.FC = () => {
  const { login, verifyMfa, mfaRequiredUserId, isLoading } = useAuth();
  const [showMfaInput, setShowMfaInput] = useState(false);
  
  const {
    register,
    handleSubmit,
    formState: { errors },
    getValues,
  } = useForm<LoginFields>({
    resolver: zodResolver(loginFormSchema),
  });

  const onSubmit = async (data: LoginFields) => {
    if (showMfaInput) {
      // Complete MFA login
      await login({
        email: data.email,
        password: data.password,
        mfaCode: data.mfaCode,
      });
    } else {
      // First step credentials check
      const res = await login({
        email: data.email,
        password: data.password,
      });
      if (res?.mfaRequired) {
        setShowMfaInput(true);
      }
    }
  };

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-void hero-mesh dot-grid relative px-4">
      {/* login Card */}
      <div className="w-full max-w-md bg-[#111827] border border-[#2A3347] rounded-xl p-8 shadow-2xl glassmorphism z-10 relative">
        {/* Brand Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#6366F1] to-[#8B5CF6] flex items-center justify-center shadow-[0_0_20px_rgba(99,102,241,0.45)] mb-3">
            <span className="text-white font-black text-xl">R</span>
          </div>
          <h2 className="text-lg font-bold text-white tracking-widest leading-none">RECRUIT AI</h2>
          <span className="text-xs text-slate-400 font-semibold tracking-wider mt-1.5 uppercase">
            Hiring Management Command Center
          </span>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {!showMfaInput ? (
            <>
              {/* Credentials Fields */}
              <div className="relative">
                <Input
                  {...register('email')}
                  type="email"
                  label="Business Email"
                  placeholder="name@company.com"
                  error={errors.email?.message}
                  className="pl-10"
                />
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-[38px]" />
              </div>

              <div className="relative">
                <Input
                  {...register('password')}
                  type="password"
                  label="Security Password"
                  placeholder="••••••••••••"
                  error={errors.password?.message}
                  className="pl-10"
                />
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-[38px]" />
              </div>

              <div className="flex justify-end">
                <Link
                  to="/forgot-password"
                  className="text-xs text-[#6366F1] hover:text-[#5558E3] font-semibold transition-all"
                >
                  Forgot password?
                </Link>
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-4">
              <div className="bg-[#6366F1]/10 border border-[#6366F1]/30 rounded-lg p-4 flex gap-3 text-[#6366F1]">
                <ShieldAlert className="w-5 h-5 shrink-0" />
                <span className="text-xs font-semibold leading-relaxed">
                  Two-Factor Authentication is enabled on this profile. Please enter the 6-digit verification code from your authenticator app.
                </span>
              </div>
              <Input
                {...register('mfaCode')}
                type="text"
                label="MFA Authenticator Code"
                placeholder="000 000"
                maxLength={6}
                error={errors.mfaCode?.message}
                className="text-center text-lg font-mono tracking-widest font-bold"
              />
            </div>
          )}

          <Button type="submit" loading={isLoading} className="w-full mt-2">
            {showMfaInput ? 'Verify & Authenticate' : 'Access Dashboard'}
          </Button>
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
