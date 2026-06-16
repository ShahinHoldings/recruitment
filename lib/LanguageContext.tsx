'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

type Language = 'en' | 'bn';

interface LanguageContextType {
  lang: Language;
  toggleLang: () => void;
  t: (en: string, bn: string) => string;
}

const LanguageContext = createContext<LanguageContextType>({
  lang: 'en',
  toggleLang: () => {},
  t: (en) => en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLang] = useState<Language>('en');

  useEffect(() => {
    const stored = localStorage.getItem('lang');
    if (stored === 'bn' || stored === 'en') setLang(stored);
  }, []);

  const toggleLang = () => setLang(prev => {
    const next = prev === 'en' ? 'bn' : 'en';
    localStorage.setItem('lang', next);
    return next;
  });

  const t = (en: string, bn: string) => lang === 'en' ? en : bn;

  return (
    <LanguageContext.Provider value={{ lang, toggleLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
