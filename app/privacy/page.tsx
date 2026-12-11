import { Metadata } from 'next';
import PrivacyClient from './PrivacyClient';

export const metadata: Metadata = {
  alternates: { canonical: '/privacy' },
  title: 'Privacy Policy',
  description: 'Privacy Policy for recruitment.bd — how we collect, use, and protect your data.',
};

export default function PrivacyPage() {
  return <PrivacyClient />;
}
