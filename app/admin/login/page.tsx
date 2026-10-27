'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AdminProvider, useAdmin } from '@/lib/adminAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Shield, Eye, EyeOff, AlertCircle } from 'lucide-react';
import Link from 'next/link';

function LoginForm() {
  const { signIn, loading, admin } = useAdmin();
  const router = useRouter();
  const [email, setEmail] = useState('admin@recruitment.bd');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (admin) {
    router.push('/admin');
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const { error } = await signIn(email, password);
    if (error) { setError(error); setSubmitting(false); }
    else router.push('/admin');
  };

  return (
    <div className="min-h-screen bg-[#0F1923] flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-[#006A4E] flex items-center justify-center mx-auto mb-4">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
          <p className="text-gray-400 mt-1">
            <span className="text-[#006A4E] font-bold">recruitment</span>
            <span className="text-[#F42A41] font-bold">.bd</span>
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
          {error && (
            <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/20 rounded-xl p-3 mb-4">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <p className="text-sm text-red-300">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label className="text-gray-300">Email Address</Label>
              <Input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="bg-white/10 border-white/20 text-white placeholder:text-gray-500 focus-visible:ring-[#006A4E]"
                required
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-300">Password</Label>
              <div className="relative">
                <Input
                  type={showPw ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="bg-white/10 border-white/20 text-white placeholder:text-gray-500 pr-10 focus-visible:ring-[#006A4E]"
                  required
                />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <Button
              type="submit"
              disabled={submitting || loading}
              className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 py-6 font-semibold"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Signing in...
                </span>
              ) : 'Sign In to Admin Panel'}
            </Button>
          </form>

          <div className="mt-6 pt-4 border-t border-white/10 text-center space-y-2">
            <p className="text-xs text-gray-500">Super-admin credentials:</p>
            <p className="text-xs text-gray-400 font-mono">superadmin@recruitment.bd / SuperAdmin123!</p>
            <p className="text-xs text-gray-500 pt-1">Admin credentials:</p>
            <p className="text-xs text-gray-400 font-mono">admin@recruitment.bd / Admin123!</p>
          </div>
        </div>

        <p className="text-center mt-4">
          <Link href="/" className="text-sm text-gray-500 hover:text-gray-300 transition-colors">
            ← Back to recruitment.bd
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <AdminProvider>
      <LoginForm />
    </AdminProvider>
  );
}
