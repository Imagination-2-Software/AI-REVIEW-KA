import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Eye, EyeOff, Lock, Mail, ArrowRight, ShieldCheck, KeyRound, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useHotel } from '../../context/HotelContext';
import { Button } from '../../components/common/Button';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean(),
});

type LoginFormData = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export const AdminLoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login, demoCredentials, isSupabaseAuth } = useAuth();
  const { profile } = useHotel();

  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: isSupabaseAuth ? '' : demoCredentials.email,
      password: isSupabaseAuth ? '' : demoCredentials.pass,
      rememberMe: true,
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    setErrorMessage('');
    setIsLoading(true);
    try {
      const res = await login(data.email, data.password, data.rememberMe);
      if (res.success) {
        navigate('/admin/dashboard');
      } else {
        setErrorMessage(res.error || 'Authentication failed');
      }
    } catch {
      setErrorMessage('An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFillDemo = () => {
    setValue('email', demoCredentials.email);
    setValue('password', demoCredentials.pass);
    setErrorMessage('');
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex flex-col justify-center items-center p-4 selection:bg-blue-600 selection:text-white">
      <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 border border-[#E5EAF1] shadow-xl">
        {/* Brand Header */}
        <div className="text-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-white p-2 flex items-center justify-center mx-auto shadow-md mb-3 border border-[#E5EAF1] overflow-hidden">
            <img
              src="/Kashi Anupam Hotel Luxury Logo.png"
              alt={profile.name}
              className="w-full h-full object-contain"
            />
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#172033] tracking-tight">
            {profile.name}
          </h2>
          <p className="text-xs text-[#64748B] mt-1 font-medium">
            Hotel Administration Portal
          </p>
        </div>

        {/* Demo Credentials Helper Pill (shown only in local demo mode) */}
        {!isSupabaseAuth && (
          <div className="mb-5 p-3 rounded-2xl bg-blue-50/80 border border-blue-200/80 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="font-bold text-[#142D4E] flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-[#2563EB]" />
                Demo Credentials
              </span>
              <button
                type="button"
                onClick={handleFillDemo}
                className="text-[11px] font-bold text-blue-700 hover:text-blue-900 underline transition"
              >
                Autofill Demo
              </button>
            </div>
            <p className="text-[11px] text-slate-600 font-mono">
              Email: <span className="text-slate-800 font-semibold">{demoCredentials.email}</span>
              <br />
              Pass: <span className="text-slate-800 font-semibold">{demoCredentials.pass}</span>
            </p>
          </div>
        )}

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
            {errorMessage}
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-[#172033] block mb-1">
              Admin Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="w-4 h-4" />
              </div>
              <input
                type="email"
                {...register('email')}
                placeholder="admin@kashianupam.com"
                className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-[#E5EAF1] text-xs text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
            </div>
            {errors.email && (
              <p className="text-[11px] text-rose-500 font-medium mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="text-xs font-bold text-[#172033] block mb-1">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="w-4 h-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                {...register('password')}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E5EAF1] text-xs text-[#172033] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/20 focus:border-[#2563EB]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-[11px] text-rose-500 font-medium mt-1">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-[#64748B]">
              <input
                type="checkbox"
                {...register('rememberMe')}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              <span>Remember me</span>
            </label>
            <span className="text-[#2563EB] text-[11px] font-medium cursor-not-allowed opacity-70">
              Forgot password?
            </span>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isLoading}
            className="w-full bg-[#142D4E] hover:bg-[#0F223D] font-bold shadow-md mt-2"
            rightIcon={<ArrowRight className="w-4 h-4 ml-1" />}
          >
            Sign In to Dashboard
          </Button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#E5EAF1] text-center">
          <Link
            to="/"
            className="text-xs text-[#64748B] hover:text-[#172033] font-semibold transition"
          >
            ← Back to Guest Landing Page
          </Link>
        </div>
      </div>
    </div>
  );
};
