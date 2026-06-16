'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { X, Cookie } from 'lucide-react';

export default function CookieConsent() {
  const [visible, setVisible] = useState(false);
  const { lang, t } = useLanguage();

  useEffect(() => {
    const consent = localStorage.getItem('cookie_consent');
    if (!consent) setVisible(true);
  }, []);

  const accept = (type: 'all' | 'essential') => {
    localStorage.setItem('cookie_consent', type);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 sm:p-6">
      <div className="max-w-4xl mx-auto bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-2xl shadow-2xl shadow-gray-900/10 p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-[#006A4E]/10 flex items-center justify-center shrink-0">
          <Cookie className="w-5 h-5 text-[#006A4E]" />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold text-gray-900 dark:text-white mb-0.5 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('We use cookies', 'আমরা কুকি ব্যবহার করি')}
          </p>
          <p className={`text-xs text-gray-500 dark:text-gray-400 leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t(
              'We use cookies to improve your experience, personalize content, and analyze traffic. By clicking "Accept All" you agree to our cookie policy.',
              'আমরা আপনার অভিজ্ঞতা উন্নত করতে, কন্টেন্ট ব্যক্তিগতকরণ করতে এবং ট্র্যাফিক বিশ্লেষণ করতে কুকি ব্যবহার করি।'
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto">
          <button
            onClick={() => accept('essential')}
            className={`flex-1 sm:flex-none px-4 py-2 text-xs font-semibold rounded-xl border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}
          >
            {t('Essential Only', 'শুধু প্রয়োজনীয়')}
          </button>
          <button
            onClick={() => accept('all')}
            className={`flex-1 sm:flex-none px-4 py-2 text-xs font-semibold rounded-xl bg-[#006A4E] text-white hover:bg-[#005040] transition-colors ${lang === 'bn' ? 'font-bengali' : ''}`}
          >
            {t('Accept All', 'সব গ্রহণ করুন')}
          </button>
          <button
            onClick={() => accept('essential')}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
