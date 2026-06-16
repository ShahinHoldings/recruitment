'use client';

import { useState, useEffect } from 'react';
import { useLanguage } from '@/lib/LanguageContext';

interface DeadlineTimerProps {
  deadline: string;
}

export default function DeadlineTimer({ deadline }: DeadlineTimerProps) {
  const { t } = useLanguage();
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: false });

  useEffect(() => {
    const calc = () => {
      const now = new Date();
      const end = new Date(deadline + 'T23:59:59');
      const diff = end.getTime() - now.getTime();
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, expired: true });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
        expired: false,
      });
    };
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, [deadline]);

  if (timeLeft.expired) {
    return (
      <div className="flex items-center gap-2">
        <span className="bg-red-100 text-red-700 text-sm font-semibold px-3 py-1 rounded-full">
          {t('Application Closed', 'আবেদন বন্ধ')}
        </span>
      </div>
    );
  }

  const Unit = ({ value, label }: { value: number; label: string }) => (
    <div className="flex flex-col items-center">
      <div className="bg-brand-green text-white font-bold text-lg w-12 h-12 rounded-lg flex items-center justify-center leading-none">
        {String(value).padStart(2, '0')}
      </div>
      <span className="text-xs text-gray-500 mt-1 font-medium">{label}</span>
    </div>
  );

  return (
    <div className="flex items-center gap-2">
      <Unit value={timeLeft.days} label={t('Days', 'দিন')} />
      <span className="text-brand-green font-bold text-xl mb-4">:</span>
      <Unit value={timeLeft.hours} label={t('Hrs', 'ঘণ্টা')} />
      <span className="text-brand-green font-bold text-xl mb-4">:</span>
      <Unit value={timeLeft.minutes} label={t('Min', 'মিনিট')} />
      <span className="text-brand-green font-bold text-xl mb-4">:</span>
      <Unit value={timeLeft.seconds} label={t('Sec', 'সেকেন্ড')} />
    </div>
  );
}
