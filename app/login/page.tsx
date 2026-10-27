'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/LanguageContext';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Eye, EyeOff, LogIn, Phone, Mail, AlertCircle, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { lang, t } = useLanguage();
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    setOauthLoading(true);
    setError('');
    const { error: err } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/dashboard` },
    });
    if (err) { setError(t('Could not sign in with Google. Please try again.', 'গুগল দিয়ে লগইন করা যায়নি। আবার চেষ্টা করুন।')); setOauthLoading(false); }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError(t('Please enter email and password.', 'ইমেইল ও পাসওয়ার্ড দিন।')); return; }
    setLoading(true);
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) { setLoading(false); setError(t('Invalid email or password.', 'ইমেইল বা পাসওয়ার্ড ভুল।')); return; }
    const { data: adminRow } = await supabase.from('admin_users').select('role').eq('user_id', data.user.id).maybeSingle();
    setLoading(false);
    router.push(adminRow ? '/admin' : '/dashboard');
  };

  const handleSendOtp = async () => {
    setError('');
    if (!phone) { setError(t('Please enter your mobile number.', 'মোবাইল নম্বর দিন।')); return; }
    setLoading(true);
    const fullPhone = `+880${phone.replace(/^0/, '')}`;
    const { error: err } = await supabase.auth.signInWithOtp({ phone: fullPhone });
    setLoading(false);
    if (err) { setError(t('Could not send OTP. Please try again.', 'ওটিপি পাঠানো যায়নি। আবার চেষ্টা করুন।')); return; }
    setOtpSent(true);
  };

  const handleVerifyOtp = async () => {
    setError('');
    if (!otp) { setError(t('Please enter the OTP.', 'ওটিপি লিখুন।')); return; }
    setLoading(true);
    const fullPhone = `+880${phone.replace(/^0/, '')}`;
    const { error: err } = await supabase.auth.verifyOtp({ phone: fullPhone, token: otp, type: 'sms' });
    setLoading(false);
    if (err) { setError(t('Invalid or expired OTP. Please try again.', 'ওটিপি ভুল বা মেয়াদোত্তীর্ণ। আবার চেষ্টা করুন।')); return; }
    router.push('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 flex items-center justify-center px-4 py-8 sm:py-12">
        <div className="w-full max-w-md">
          {/* Logo */}
          <div className="text-center mb-6 sm:mb-8">
            <Link href="/" className="inline-flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#006A4E] to-[#004D38] flex items-center justify-center shadow-lg shadow-[#006A4E]/20">
                <span className="text-white font-bold text-sm">RBD</span>
              </div>
              <div>
                <span className="text-[#006A4E] font-bold text-xl">recruitment</span>
                <span className="text-[#F42A41] font-bold text-xl">.bd</span>
              </div>
            </Link>
            <h1 className={`text-xl sm:text-2xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Welcome Back', 'স্বাগতম')}
            </h1>
            <p className={`text-gray-500 text-sm mt-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
              {t('Sign in to your account', 'আপনার অ্যাকাউন্টে লগইন করুন')}
            </p>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-7 shadow-sm">
            {error && (
              <div className="flex items-start gap-2 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-3 mb-4">
                <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
                <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
              </div>
            )}

            <Tabs defaultValue="email" onValueChange={() => setError('')}>
              <TabsList className="w-full mb-5 bg-gray-100 dark:bg-gray-800 rounded-xl p-1">
                <TabsTrigger value="email" className="flex-1 gap-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:shadow-sm text-xs sm:text-sm">
                  <Mail className="w-3.5 h-3.5" />
                  {t('Email', 'ইমেইল')}
                </TabsTrigger>
                <TabsTrigger value="otp" className="flex-1 gap-2 rounded-lg data-[state=active]:bg-white dark:data-[state=active]:bg-gray-900 data-[state=active]:shadow-sm text-xs sm:text-sm">
                  <Phone className="w-3.5 h-3.5" />
                  {t('OTP (Mobile)', 'ওটিপি')}
                </TabsTrigger>
              </TabsList>

              {/* Email/Password Tab */}
              <TabsContent value="email">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label className={`text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Email Address', 'ইমেইল ঠিকানা')}</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" className="rounded-xl focus-visible:ring-[#006A4E] h-11" required />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className={`text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Password', 'পাসওয়ার্ড')}</Label>
                      <Link href="/forgot-password" className={`text-xs text-[#006A4E] hover:underline ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        {t('Forgot password?', 'পাসওয়ার্ড ভুলে গেছেন?')}
                      </Link>
                    </div>
                    <div className="relative">
                      <Input type={showPassword ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="pr-10 rounded-xl focus-visible:ring-[#006A4E] h-11" required />
                      <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 h-11 rounded-xl font-semibold shadow-lg shadow-[#006A4E]/20">
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
                    <span className={lang === 'bn' ? 'font-bengali' : ''}>{t('Login', 'লগইন')}</span>
                  </Button>

                  {/* OAuth divider */}
                  <div className="relative my-5">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-gray-200 dark:border-gray-700" /></div>
                    <div className="relative flex justify-center text-xs"><span className="bg-white dark:bg-gray-900 px-3 text-gray-400">{t('or continue with', 'বা চালিয়ে যান')}</span></div>
                  </div>

                  <Button type="button" variant="outline" disabled={oauthLoading} onClick={handleGoogleLogin}
                    className="w-full gap-3 h-11 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 font-medium rounded-xl">
                    {oauthLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : (
                      <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
                    )}
                    <span>{t('Sign in with Google', 'Google দিয়ে লগইন')}</span>
                  </Button>
                </form>
              </TabsContent>

              {/* OTP Tab */}
              <TabsContent value="otp" className="space-y-4">
                <div className="space-y-2">
                  <Label className={`text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>{t('Mobile Number', 'মোবাইল নম্বর')}</Label>
                  <div className="flex gap-2">
                    <span className="flex items-center px-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-600 h-11">+880</span>
                    <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01XXXXXXXXX" className="flex-1 rounded-xl focus-visible:ring-[#006A4E] h-11" disabled={otpSent} />
                  </div>
                </div>
                {!otpSent ? (
                  <Button onClick={handleSendOtp} disabled={loading} className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 h-11 rounded-xl">
                    {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span className={lang === 'bn' ? 'font-bengali' : ''}>{t('Send OTP', 'ওটিপি পাঠান')}</span>
                  </Button>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label className={lang === 'bn' ? 'font-bengali' : ''}>{t('Enter OTP', 'ওটিপি লিখুন')}</Label>
                      <Input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="6-digit OTP" maxLength={6} className="focus-visible:ring-[#006A4E] text-center text-lg tracking-widest rounded-xl h-12" />
                    </div>
                    <Button onClick={handleVerifyOtp} disabled={loading} className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 h-11 rounded-xl">
                      {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span className={lang === 'bn' ? 'font-bengali' : ''}>{t('Verify & Login', 'যাচাই করুন')}</span>
                    </Button>
                    <button onClick={() => { setOtpSent(false); setOtp(''); }} className="w-full text-xs text-gray-500 hover:text-[#006A4D] py-2">
                      {t('Resend OTP', 'ওটিপি আবার পাঠান')}
                    </button>
                  </>
                )}
              </TabsContent>
            </Tabs>

            <div className="mt-5 text-center">
              <p className={`text-sm text-gray-500 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t("Don't have an account?", 'অ্যাকাউন্ট নেই?')}{' '}
                <Link href="/register" className="text-[#006A4E] font-semibold hover:underline">{t('Register free', 'বিনামূল্যে নিবন্ধন করুন')}</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
