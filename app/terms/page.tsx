import { Metadata } from 'next';
import TermsClient from './TermsClient';

export const metadata: Metadata = {
  alternates: { canonical: '/terms' },
  title: 'Terms of Service',
  description: 'Terms of Service for recruitment.bd — Bangladesh\'s leading job portal.',
};

export default function TermsPage() {
  return <TermsClient />;
}
