'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Mail, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

export default function SubscribePage() {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [accountType, setAccountType] = useState<'jobseeker' | 'employer'>('jobseeker');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;

    setSubmitting(true);
    setResult(null);

    try {
      const functionUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL || (supabase as any).supabaseUrl}/functions/v1/subscribe`;
      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || (supabase as any).supabaseKey,
        },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim() || undefined,
          account_type: accountType,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Request failed (${response.status})`);
      }

      const data = await response.json();
      setResult({ success: true, message: data.message || 'Successfully subscribed!' });
      setEmail('');
      setName('');
    } catch (err) {
      setResult({ success: false, message: (err as Error).message });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#006A4E] to-[#004D38] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-2xl p-8 sm:p-10">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-[#006A4E] flex items-center justify-center mx-auto mb-4 shadow-lg shadow-[#006A4E]/30">
              <Mail className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
              Subscribe to <span className="text-[#006A4E]">recruitment.bd</span>
            </h1>
            <p className="text-gray-500 text-sm mt-2">
              Get the latest job circulars and career news delivered to your inbox
            </p>
          </div>

          {result ? (
            <div className="space-y-4">
              <div className={`p-5 rounded-xl text-center ${
                result.success
                  ? 'bg-green-50 dark:bg-green-950/30 text-green-700 border border-green-200'
                  : 'bg-red-50 dark:bg-red-950/30 text-red-700 border border-red-200'
              }`}>
                {result.success ? (
                  <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-500" />
                ) : (
                  <AlertCircle className="w-10 h-10 mx-auto mb-3 text-red-500" />
                )}
                <p className="font-medium">{result.message}</p>
              </div>
              {result.success && (
                <Button
                  onClick={() => setResult(null)}
                  variant="outline"
                  className="w-full"
                >
                  Subscribe another email
                </Button>
              )}
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Email Address</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="focus-visible:ring-[#006A4E] h-12"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Name (optional)</label>
                <Input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="Your name"
                  className="focus-visible:ring-[#006A4E] h-12"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">I am a...</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setAccountType('jobseeker')}
                    className={`flex-1 p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                      accountType === 'jobseeker'
                        ? 'border-[#006A4E] bg-[#006A4E]/5 text-[#006A4E]'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    Job Seeker
                  </button>
                  <button
                    type="button"
                    onClick={() => setAccountType('employer')}
                    className={`flex-1 p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                      accountType === 'employer'
                        ? 'border-[#006A4E] bg-[#006A4E]/5 text-[#006A4E]'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    Employer
                  </button>
                </div>
              </div>
              <Button
                type="submit"
                disabled={submitting || !email.trim()}
                className="w-full bg-[#006A4E] hover:bg-[#005040] text-white border-0 h-12 gap-2 text-base font-semibold"
              >
                {submitting ? (
                  <><Loader2 className="w-5 h-5 animate-spin" /> Subscribing...</>
                ) : (
                  <><Mail className="w-5 h-5" /> Subscribe</>
                )}
              </Button>
              <p className="text-xs text-gray-400 text-center">
                We respect your privacy. Unsubscribe at any time.
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
