import Link from 'next/link';
import { Briefcase } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#F8F9FA] dark:bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-2xl bg-[#006A4E]/10 flex items-center justify-center mx-auto mb-6">
          <Briefcase className="w-10 h-10 text-[#006A4E]" />
        </div>
        <h1 className="text-7xl font-extrabold text-gray-900 dark:text-white mb-2">404</h1>
        <h2 className="text-xl font-bold text-gray-700 dark:text-gray-300 mb-3">Page Not Found</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">
          The page you are looking for does not exist or has been moved. Check the URL or head back to the homepage.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/" className="inline-flex items-center justify-center px-6 py-3 bg-[#006A4E] hover:bg-[#005040] text-white font-semibold rounded-xl transition-colors">
            Go Home
          </Link>
          <Link href="/jobs" className="inline-flex items-center justify-center px-6 py-3 border-2 border-[#006A4E] text-[#006A4E] hover:bg-[#006A4E] hover:text-white font-semibold rounded-xl transition-colors">
            Browse Jobs
          </Link>
        </div>
      </div>
    </div>
  );
}
