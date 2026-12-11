import { Metadata } from 'next';
import ContactClient from './ContactClient';

export const metadata: Metadata = {
  alternates: { canonical: '/contact' },
  title: 'Contact Us',
  description: 'Get in touch with recruitment.bd for any questions, feedback, or support. Email us at care@recruitment.bd or call +880 1400-001007. যোগাযোগ করুন।',
  keywords: 'contact recruitment.bd, job portal support, BD jobs contact, Bangladesh job help, career portal support',
  openGraph: {
    title: 'Contact recruitment.bd – We\'re Here to Help',
    description: 'Reach out to us for job portal support, account help, or general inquiries. Email: care@recruitment.bd',
  },
};

export default function ContactPage() {
  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact recruitment.bd',
    description: 'Contact page for recruitment.bd job portal',
    mainEntity: {
      '@type': 'Organization',
      name: 'recruitment.bd',
      email: 'care@recruitment.bd',
      telephone: '+880 1400-001007',
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Dhaka',
        addressCountry: 'BD',
      },
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }} />
      <ContactClient />
    </>
  );
}
