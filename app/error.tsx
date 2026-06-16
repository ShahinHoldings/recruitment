'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-[#F42A41]/10 flex items-center justify-center mx-auto mb-6">
          <AlertTriangle className="w-10 h-10 text-[#F42A41]" />
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 dark:text-white mb-2">Something Went Wrong</h1>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          An unexpected error occurred. Please try again or go back to the homepage.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={reset} className="inline-flex items-center justify-center px-6 py-3 bg-[#006A4E] hover:bg-[#005040] text-white font-semibold rounded-xl transition-colors">
            Try Again
          </button>
          <Link href="/" className="inline-flex items-center justify-center px-6 py-3 border-2 border-[#006A4E] text-[#006A4E] hover:bg-[#006A4E] hover:text-white font-semibold rounded-xl transition-colors">
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
