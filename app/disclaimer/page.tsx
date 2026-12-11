import { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import DisclaimerClient from './DisclaimerClient';

export const metadata: Metadata = {
  alternates: { canonical: '/disclaimer' },
  title: 'Disclaimer',
  description: 'Disclaimer and liability information for recruitment.bd job portal. Read important information about job listings accuracy and user responsibilities.',
};

export default function DisclaimerPage() {
  return (
    <>
      <Navbar />
      <DisclaimerClient />
      <Footer />
    </>
  );
}
