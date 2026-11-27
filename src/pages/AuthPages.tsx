import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { Eye, EyeOff, Lock, ShieldCheck, Sparkles } from 'lucide-react';
import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { z } from 'zod';
import { useAuth } from '../contexts/AuthContext';
import { apiRequest } from '../services/apiClient';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name is required'),
    email: z.string().email('Enter a valid email address'),
    phone: z.string().min(7, 'Valid phone number is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    province: z.string().min(2, 'Province is required'),
    district: z.string().min(2, 'District is required'),
    tehsil: z.string().optional(),
    cityVillage: z.string().min(2, 'City or town is required'),
    preferredLanguage: z.enum(['en', 'ur']),
    role: z.enum(['WORKER', 'CUSTOMER', 'PROVIDER']),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  const redirectByRole = (role: string) => {
    if (role === 'ADMIN') navigate('/admin/dashboard');
    else if (role === 'CUSTOMER') navigate('/customer/dashboard');
    else if (role === 'PROVIDER') navigate('/opportunities');
    else navigate('/dashboard');
  };

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    setErrorMsg(null);
    try {
      const u = await login(values.email, values.password);
      redirectByRole(u.role);
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl border border-[#24152F]/12 bg-white p-7 sm:p-8 space-y-6 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> HUNARCONNECT ACCOUNT
          </span>
          <h1 className="font-display text-2xl font-extrabold text-[#24152F] mt-1">Sign In</h1>
          <p className="text-xs text-[#5A5363] mt-1">
            Access your skill profile, service requests, opportunity applications, or messages.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#211D27] mb-1">Email Address</label>
            <input
              type="email"
              {...register('email')}
              placeholder="name@example.com"
              className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            />
            {errors.email && <p className="text-xs text-[#FF705E] mt-1">{errors.email.message}</p>}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[#211D27]">Password</label>
              <Link to="/forgot-password" className="text-xs font-semibold text-[#352044] hover:text-[#FF705E]">
                Forgot password?
              </Link>
            </div>
            <div className="relative">
              <input
                type={showPass ? 'text' : 'password'}
                {...register('password')}
                className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 pr-10 text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label={showPass ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5A5363]"
              >
                {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.password && <p className="text-xs text-[#FF705E] mt-1">{errors.password.message}</p>}
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-[#FF705E]/40 bg-[#FF705E]/10 p-3 text-xs text-[#FF705E] font-medium">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#24152F] py-3 text-sm font-bold text-white hover:bg-[#352044] transition-colors min-h-[44px]"
          >
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-[#24152F]/10 text-center text-xs text-[#5A5363]">
          New to HunarConnect?{' '}
          <Link to="/register" className="font-bold text-[#FF705E] hover:underline">
            Create a free account
          </Link>
        </div>
      </div>
    </div>
  );
};

export const RegisterPage: React.FC = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [showPass, setShowPass] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const defaultRole =
    searchParams.get('role') === 'CUSTOMER'
      ? 'CUSTOMER'
      : searchParams.get('role') === 'PROVIDER'
      ? 'PROVIDER'
      : 'WORKER';

  const { data: locationsData } = useQuery({
    queryKey: ['locations'],
    queryFn: () => apiRequest<{ provinces: string[]; districts: any[] }>('/api/marketplace/locations'),
  });

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      role: defaultRole,
      preferredLanguage: 'en',
      province: 'Punjab',
      district: 'Lahore',
    },
  });

  const selectedProvince = watch('province');
  const districts = (locationsData?.districts || []).filter(
    (d) => !selectedProvince || d.province === selectedProvince,
  );

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    setErrorMsg(null);
    try {
      const created = await registerUser(values);
      if (created.role === 'WORKER') navigate('/onboarding');
      else if (created.role === 'CUSTOMER') navigate('/customer/dashboard');
      else navigate('/opportunities');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <div className="rounded-3xl border border-[#24152F]/12 bg-white p-6 sm:p-8 space-y-6 shadow-sm">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono-num uppercase tracking-[0.2em] text-[#FF705E] font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> JOIN THE NETWORK
          </span>
          <h1 className="font-display text-2xl font-extrabold text-[#24152F] mt-1">
            Create Your HunarConnect Account
          </h1>
          <p className="text-xs text-[#5A5363] mt-1">
            Designed for skilled individuals, households, local businesses, and training partners across Pakistan.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Account Role</label>
              <select {...register('role')} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
                <option value="WORKER">Skilled Worker / Artisan / Freelancer</option>
                <option value="CUSTOMER">Customer / Household / Local Employer</option>
                <option value="PROVIDER">NGO / Training / Opportunity Provider</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Full Name</label>
              <input {...register('fullName')} placeholder="Your full name" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
              {errors.fullName && <p className="text-xs text-[#FF705E] mt-1">{errors.fullName.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Phone Number</label>
              <input {...register('phone')} placeholder="+92-3XX-XXXXXXX" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
              {errors.phone && <p className="text-xs text-[#FF705E] mt-1">{errors.phone.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Email Address</label>
              <input type="email" {...register('email')} placeholder="you@example.com" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
              {errors.email && <p className="text-xs text-[#FF705E] mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Preferred Language</label>
              <select {...register('preferredLanguage')} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
                <option value="en">English</option>
                <option value="ur">اردو (Urdu)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Province / Region</label>
              <select {...register('province')} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
                {(locationsData?.provinces || ['Punjab', 'Sindh', 'Khyber Pakhtunkhwa', 'Balochistan', 'Islamabad Capital Territory', 'Gilgit-Baltistan', 'Azad Kashmir']).map((p) => (
                  <option key={p} value={p}>{p}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">District</label>
              <select {...register('district')} className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm">
                {districts.length > 0 ? (
                  districts.map((d) => <option key={d.name} value={d.name}>{d.name}</option>)
                ) : (
                  <option value="Lahore">Lahore</option>
                )}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-[#211D27] mb-1">City / Town / Area</label>
              <input {...register('cityVillage')} placeholder="Your city, town, or neighborhood" className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm" />
              {errors.cityVillage && <p className="text-xs text-[#FF705E] mt-1">{errors.cityVillage.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Password (min 8 chars)</label>
              <div className="relative">
                <input
                  type={showPass ? 'text' : 'password'}
                  {...register('password')}
                  className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 pr-10 text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-[#5A5363]"
                >
                  {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-[#FF705E] mt-1">{errors.password.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#211D27] mb-1">Confirm Password</label>
              <input
                type={showPass ? 'text' : 'password'}
                {...register('confirmPassword')}
                className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              />
              {errors.confirmPassword && <p className="text-xs text-[#FF705E] mt-1">{errors.confirmPassword.message}</p>}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl border border-[#FF705E]/40 bg-[#FF705E]/10 p-3 text-xs text-[#FF705E]">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-[#FF705E] py-3.5 text-sm font-bold text-white hover:bg-[#ff5a45] transition-colors min-h-[46px]"
          >
            {isSubmitting ? 'Creating Account...' : 'Register & Continue'}
          </button>
        </form>

        <div className="text-center text-xs text-[#5A5363]">
          Already registered?{' '}
          <Link to="/login" className="font-bold text-[#24152F] underline">
            Sign in here
          </Link>
        </div>
      </div>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<{ message: string; devResetToken?: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest<{ message: string; devResetToken?: string }>('/api/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    });
    setResult(res);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl border border-[#24152F]/12 bg-white p-7 space-y-4 shadow-sm">
        <h1 className="font-display text-xl font-bold text-[#24152F]">Reset Password</h1>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your registered email"
            className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
          />
          <button type="submit" className="w-full rounded-xl bg-[#24152F] py-3 text-sm font-bold text-white hover:bg-[#352044]">
            Request Reset Link
          </button>
        </form>
        {result && (
          <div className="rounded-xl border border-[#A9DCC9] bg-[#A9DCC9]/15 p-3.5 text-xs space-y-2">
            <p>{result.message}</p>
            {result.devResetToken && (
              <Link to={`/reset-password?token=${result.devResetToken}`} className="block font-bold text-[#24152F] underline">
                Local Dev Reset Link →
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await apiRequest<{ message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify({ token, newPassword }),
    });
    setMsg(res.message);
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl border border-[#24152F]/12 bg-white p-7 space-y-4 shadow-sm">
        <h1 className="font-display text-xl font-bold text-[#24152F]">Set New Password</h1>
        <form onSubmit={handleSubmit} className="space-y-3">
          <input required value={token} onChange={(e) => setToken(e.target.value)} placeholder="Reset token" className="w-full rounded-xl border border-[#24152F]/15 px-3.5 py-2.5 text-sm" />
          <input required type="password" minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="New password (min 8 chars)" className="w-full rounded-xl border border-[#24152F]/15 px-3.5 py-2.5 text-sm" />
          <button type="submit" className="w-full rounded-xl bg-[#24152F] py-3 text-sm font-bold text-white">Update Password</button>
        </form>
        {msg && <p className="text-xs text-[#352044] font-semibold">{msg}</p>}
      </div>
    </div>
  );
};

export const AdminSetupPage: React.FC = () => {
  const { setSessionFromToken } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('HunarConnect Administrator');
  const [password, setPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { data: statusData } = useQuery({
    queryKey: ['admin-status'],
    queryFn: () =>
      apiRequest<{ hasAdminAccount: boolean; passcodeConfigured: boolean; requiresFirstRunClaim: boolean }>(
        '/api/auth/admin-status',
      ),
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    try {
      const res = await apiRequest<{ token: string; user: any }>('/api/auth/admin-bootstrap', {
        method: 'POST',
        body: JSON.stringify({ fullName, email, password }),
      });
      setSessionFromToken(res.token, res.user);
      navigate('/admin/dashboard');
    } catch (err) {
      setErrorMsg((err as Error).message);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="rounded-3xl border border-[#24152F]/12 bg-white p-7 sm:p-8 space-y-5 shadow-sm">
        <div className="flex items-center gap-2 text-[#24152F]">
          <ShieldCheck className="w-5 h-5 text-[#FF705E]" />
          <h1 className="font-display text-xl font-bold">Administrator Access</h1>
        </div>
        {statusData?.hasAdminAccount && !statusData.passcodeConfigured ? (
          <div className="space-y-3 text-sm text-[#5A5363]">
            <p>An administrator account has already been claimed on this instance.</p>
            <Link to="/login" className="inline-block rounded-xl bg-[#24152F] px-5 py-2.5 text-xs font-bold text-white">
              Go to Sign In
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3">
            <p className="text-xs text-[#5A5363]">
              {statusData?.passcodeConfigured
                ? 'Enter your administrator email and server ADMIN_PASSCODE to sign in.'
                : 'First-run setup: claim the initial administrator account for this local instance. Once claimed, this setup route locks automatically.'}
            </p>
            {!statusData?.passcodeConfigured && (
              <input
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Administrator Name"
                className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
              />
            )}
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@hunarconnect.pk"
              className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] px-3.5 py-2.5 text-sm"
            />
            <div className="relative">
              <Lock className="w-4 h-4 text-[#5A5363] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={statusData?.passcodeConfigured ? 'Server ADMIN_PASSCODE' : 'Choose Admin Password (min 8 chars)'}
                className="w-full rounded-xl border border-[#24152F]/15 bg-[#FAF8F5] pl-10 pr-3.5 py-2.5 text-sm"
              />
            </div>
            {errorMsg && <p className="text-xs text-[#FF705E]">{errorMsg}</p>}
            <button type="submit" className="w-full rounded-xl bg-[#24152F] py-3 text-sm font-bold text-white hover:bg-[#352044]">
              {statusData?.passcodeConfigured ? 'Verify & Sign In' : 'Claim Administrator Account'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
