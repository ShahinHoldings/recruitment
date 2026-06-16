import { Metadata } from 'next';
import TermsClient from './TermsClient';

export const metadata: Metadata = {
  title: 'Terms of Service – recruitment.bd',
  description: 'Terms of Service for recruitment.bd — Bangladesh\'s leading job portal.',
};

export default function TermsPage() {
  return <TermsClient />;
}
