'use client';

import { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { AlertCircle, CheckCircle, Loader2, Mail, KeyRound, Eye, EyeOff, ArrowLeft } from 'lucide-react';

type Step = 'email' | 'otp' | 'password' | 'done';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) { setError('Please enter your email address.'); return; }
    setLoading(true);
    const { error: err } = await supabase.auth.signInWithOtp({ email, options: { shouldCreateUser: false } });
    setLoading(false);
    if (err) { setError('If that email is registered, an OTP has been sent.'); return; }
    setStep('otp');
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!otp || otp.length < 6) { setError('Please enter the 6-digit OTP.'); return; }
    setLoading(true);
    const { error: err } = await supabase.auth.verifyOtp({ email, token: otp, type: 'email' });
    setLoading(false);
    if (err) { setError('Invalid or expired OTP. Please try again.'); return; }
    setStep('password');
  };

  const handleSetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password.length < 8) { setError('Password must be at least 8 characters.'); return; }
    if (password !== confirm) { setError('Passwords do not match.'); return; }
    setLoading(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (err) { setError('Could not update your password. Please try again.'); return; }
    setStep('done');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-14 h-14 rounded-2xl bg-[#006A4E]/10 flex items-center justify-center mx-auto mb-4">
              <KeyRound className="w-7 h-7 text-[#006A4E]" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Forgot Password</h1>
            <p className="text-gray-500 mt-1 text-sm">
              {step === 'email' && "We'll send an OTP to your email"}
              {step === 'otp' && `Enter the 6-digit OTP sent to ${email}`}
              {step === 'password' && 'Set your new password'}
              {step === 'done' && 'Password updated successfully!'}
            </p>
          </div>

          {step === 'done' ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 text-center shadow-sm">
              <CheckCircle className="w-14 h-14 text-[#006A4E] mx-auto mb-4" />
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Password Updated!</h2>
              <p className="text-gray-500 mb-6 text-sm">Your password has been changed. You can now log in.</p>
              <Link href="/login">
                <Button className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0">Go to Login</Button>
              </Link>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
              {/* Step indicator */}
              <div className="flex items-center gap-2 mb-6">
                {(['email', 'otp', 'password'] as Step[]).map((s, i) => (
                  <div key={s} className="flex items-center gap-2 flex-1">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                      step === s ? 'bg-[#006A4E] text-white' : ['otp', 'password'].indexOf(step) > i ? 'bg-[#006A4E] text-white' : 'bg-gray-200 text-gray-500'
                    }`}>{i + 1}</div>
                    {i < 2 && <div className={`flex-1 h-0.5 ${['otp', 'password'].indexOf(step) > i ? 'bg-[#006A4E]' : 'bg-gray-200'}`} />}
                  </div>
                ))}
              </div>

              {error && (
                <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3 mb-4">
                  <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              )}

              {step === 'email' && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Email Address</Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <Input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" className="pl-9 focus-visible:ring-[#006A4E]" required />
                    </div>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Send OTP
                  </Button>
                </form>
              )}

              {step === 'otp' && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="space-y-2">
                    <Label>6-Digit OTP</Label>
                    <Input
                      value={otp}
                      onChange={e => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                      placeholder="000000"
                      maxLength={6}
                      className="text-center text-2xl font-bold tracking-widest focus-visible:ring-[#006A4E]"
                    />
                    <p className="text-xs text-gray-500 text-center">Check your inbox and spam folder</p>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Verify OTP
                  </Button>
                  <button type="button" onClick={() => { setStep('email'); setOtp(''); setError(''); }} className="w-full text-xs text-gray-500 hover:text-[#006A4E] flex items-center justify-center gap-1">
                    <ArrowLeft className="w-3 h-3" /> Resend OTP
                  </button>
                </form>
              )}

              {step === 'password' && (
                <form onSubmit={handleSetPassword} className="space-y-4">
                  <div className="space-y-2">
                    <Label>New Password</Label>
                    <div className="relative">
                      <Input type={showPass ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} placeholder="Min 8 characters" className="pr-10 focus-visible:ring-[#006A4E]" />
                      <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                        {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label>Confirm New Password</Label>
                    <Input type="password" value={confirm} onChange={e => setConfirm(e.target.value)} placeholder="Repeat password" className="focus-visible:ring-[#006A4E]" />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    Update Password
                  </Button>
                </form>
              )}

              <p className="text-center text-sm text-gray-500 mt-6">
                Remember your password?{' '}
                <Link href="/login" className="text-[#006A4E] font-semibold hover:underline">Login</Link>
              </p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
