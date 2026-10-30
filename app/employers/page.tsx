import type { Metadata } from 'next';
import EmployersClient from './EmployersClient';

export const metadata: Metadata = {
  title: 'Know the Employers — Top Companies in Bangladesh | recruitment.bd',
  description:
    "Discover Bangladesh's top employers — BRAC, Grameen Bank, bKash, Bangladesh Bank, Robi Axiata and more. Learn about their work culture, size, and open positions.",
  alternates: { canonical: '/employers' },
  openGraph: {
    title: 'Know the Employers — Top Companies in Bangladesh',
    description:
      "Discover Bangladesh's top employers and learn about their work culture, size, and open positions.",
    type: 'website',
  },
};

export default function EmployersPage() {
  return <EmployersClient />;
}
