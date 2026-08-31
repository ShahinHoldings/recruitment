'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, AlertCircle, MailX } from 'lucide-react';

export default function UnsubscribePage() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'not_found'>('loading');
  const [email, setEmail] = useState('');
  const [unsubscribing, setUnsubscribing] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const emailParam = params.get('email');
    if (emailParam) {
      setEmail(emailParam);
      setStatus('success');
    } else {
      setStatus('not_found');
    }
  }, []);

  const handleUnsubscribe = async () => {
    setUnsubscribing(true);
    const { error } = await supabase
      .from('email_subscribers')
      .update({ subscribed: false })
      .eq('email', email);
    setUnsubscribing(false);

    if (error) {
      setStatus('error');
    } else {
      setStatus('success');
    }
  };

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <Loader2 className="w-8 h-8 border-2 border-[#006A4E] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-950 dark:to-gray-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white dark:bg-gray-900 rounded-3xl shadow-xl p-8 sm:p-10 text-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/30 flex items-center justify-center mx-auto mb-5">
            <MailX className="w-8 h-8 text-red-500" />
          </div>

          {status === 'not_found' && (
            <>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Unsubscribe</h1>
              <p className="text-gray-500 text-sm mb-6">
                No email address was provided. Click the unsubscribe link in your email to unsubscribe.
              </p>
            </>
          )}

          {status === 'success' && !unsubscribing && (
            <>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Unsubscribe</h1>
              <p className="text-gray-500 text-sm mb-6">
                Are you sure you want to unsubscribe <strong className="text-gray-700 dark:text-gray-300">{email}</strong> from recruitment.bd emails?
              </p>
              <Button
                onClick={handleUnsubscribe}
                disabled={unsubscribing}
                className="w-full bg-red-500 hover:bg-red-600 text-white border-0 h-12 gap-2 text-base font-semibold"
              >
                <MailX className="w-5 h-5" /> Yes, Unsubscribe
              </Button>
            </>
          )}

          {status === 'success' && unsubscribing && (
            <>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Processing...</h1>
              <div className="flex justify-center">
                <Loader2 className="w-8 h-8 border-2 border-red-500 border-t-transparent rounded-full animate-spin" />
              </div>
            </>
          )}

          {status === 'error' && (
            <>
              <AlertCircle className="w-10 h-10 mx-auto mb-3 text-red-500" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Something went wrong</h1>
              <p className="text-gray-500 text-sm mb-6">
                We could not process your unsubscribe request. Please try again later.
              </p>
            </>
          )}

          {/* After successful unsubscribe, show confirmation */}
          {status === 'success' && !unsubscribing && (
            <div id="unsubscribed-confirm" className="hidden">
              <CheckCircle className="w-10 h-10 mx-auto mb-3 text-green-500" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Unsubscribed</h1>
              <p className="text-gray-500 text-sm mb-6">
                You have been successfully unsubscribed from recruitment.bd emails.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
