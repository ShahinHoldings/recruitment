'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLanguage } from '@/lib/LanguageContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Mail, Phone, MapPin, Clock, Send, CheckCircle,
  MessageSquare, Users, Briefcase, HelpCircle,
} from 'lucide-react';

const contactReasons = [
  { icon: MessageSquare, label_en: 'General Inquiry', label_bn: 'সাধারণ জিজ্ঞাসা' },
  { icon: Users, label_en: 'Account Support', label_bn: 'অ্যাকাউন্ট সহায়তা' },
  { icon: Briefcase, label_en: 'Job Posting Help', label_bn: 'চাকরি পোস্টিং সাহায্য' },
  { icon: HelpCircle, label_en: 'Technical Support', label_bn: 'টেকনিক্যাল সাপোর্ট' },
];

export default function ContactClient() {
  const { lang, t } = useLanguage();
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    // Simulate form submission
    await new Promise(resolve => setTimeout(resolve, 1000));

    setLoading(false);
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />

      {/* Hero */}
      <div className="bg-gradient-to-br from-[#006A4E] to-[#003830] text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/10 flex items-center justify-center mx-auto mb-6">
            <Mail className="w-8 h-8 text-white" />
          </div>
          <h1 className={`text-4xl font-extrabold mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t('Contact Us', 'যোগাযোগ করুন')}
          </h1>
          <p className={`text-green-100 text-lg max-w-2xl mx-auto leading-relaxed ${lang === 'bn' ? 'font-bengali' : ''}`}>
            {t(
              "We're here to help! Reach out to us for any questions, feedback, or support.",
              'আমরা সাহায্য করতে এখানে আছি! যেকোনো প্রশ্ন, মতামত বা সহায়তার জন্য আমাদের সাথে যোগাযোগ করুন।'
            )}
          </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Info Sidebar */}
          <aside className="space-y-6">
            {/* Contact Cards */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
              <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-5 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('Get in Touch', 'যোগাযোগ করুন')}
              </h2>

              <div className="space-y-5">
                <a
                  href="mailto:care@recruitment.bd"
                  className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-[#006A4E]/5 to-transparent hover:from-[#006A4E]/10 transition-colors group"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#006A4E] flex items-center justify-center shrink-0">
                    <Mail className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className={`font-semibold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {t('Email Us', 'ইমেইল করুন')}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-[#006A4E] transition-colors">
                      care@recruitment.bd
                    </p>
                  </div>
                </a>

                <a
                  href="tel:+8801400001007"
                  className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-[#006A4E]/5 to-transparent hover:from-[#006A4E]/10 transition-colors group"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#006A4E] flex items-center justify-center shrink-0">
                    <Phone className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className={`font-semibold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {t('Call Us', 'কল করুন')}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-[#006A4E] transition-colors">
                      +880 1400-001007
                    </p>
                  </div>
                </a>

                <a
                  href="https://maps.google.com/?q=Dhaka,Bangladesh"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-4 p-4 rounded-xl bg-gradient-to-r from-[#006A4E]/5 to-transparent hover:from-[#006A4E]/10 transition-colors group"
                >
                  <div className="w-11 h-11 rounded-xl bg-[#006A4E] flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className={`font-semibold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {t('Visit Us', 'আমাদের দেখুন')}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400 group-hover:text-[#006A4E] transition-colors">
                      Dhaka, Bangladesh
                    </p>
                  </div>
                </a>
              </div>
            </div>

            {/* Hours */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-orange-100 dark:bg-orange-900/30 flex items-center justify-center">
                  <Clock className="w-5 h-5 text-orange-600" />
                </div>
                <h3 className={`font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Business Hours', 'কার্যকর সময়')}
                </h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('Saturday - Thursday', 'শনিবার - বৃহস্পতিবার')}</span>
                  <span className="font-medium text-gray-900 dark:text-white">9:00 AM - 6:00 PM</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600 dark:text-gray-400">{t('Friday', 'শুক্রবার')}</span>
                  <span className="font-medium text-[#F42A41]">{t('Closed', 'বন্ধ')}</span>
                </div>
              </div>
            </div>

            {/* Common Topics */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
              <h3 className={`font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                {t('How can we help?', 'কিভাবে সাহায্য করতে পারি?')}
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {contactReasons.map((reason, i) => {
                  const Icon = reason.icon;
                  return (
                    <button
                      key={i}
                      onClick={() => setForm(f => ({ ...f, subject: lang === 'en' ? reason.label_en : reason.label_bn }))}
                      className="flex flex-col items-center gap-2 p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-[#006A4E] hover:bg-[#006A4E]/5 transition-colors text-center"
                    >
                      <Icon className="w-5 h-5 text-[#006A4E]" />
                      <span className={`text-xs font-medium text-gray-700 dark:text-gray-300 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        {lang === 'en' ? reason.label_en : reason.label_bn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Contact Form */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8 shadow-sm">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 rounded-full bg-[#006A4E]/10 flex items-center justify-center mx-auto mb-6">
                    <CheckCircle className="w-10 h-10 text-[#006A4E]" />
                  </div>
                  <h2 className={`text-2xl font-bold text-gray-900 dark:text-white mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {t('Message Sent Successfully!', 'বার্তা সফলভাবে পাঠানো হয়েছে!')}
                  </h2>
                  <p className={`text-gray-600 dark:text-gray-400 mb-6 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                    {t(
                      "Thank you for reaching out. We'll get back to you within 24-48 hours.",
                      'যোগাযোগ করার জন্য ধন্যবাদ। আমরা ২৪-৪৮ ঘন্টার মধ্যে আপনার সাথে যোগাযোগ করব।'
                    )}
                  </p>
                  <Button
                    onClick={() => { setSubmitted(false); setForm({ name: '', email: '', phone: '', subject: '', message: '' }); }}
                    variant="outline"
                    className="border-[#006A4E] text-[#006A4E] hover:bg-[#006A4E]/5"
                  >
                    {t('Send Another Message', 'আরেকটি বার্তা পাঠান')}
                  </Button>
                </div>
              ) : (
                <>
                  <div className="mb-6">
                    <h2 className={`text-2xl font-bold text-gray-900 dark:text-white mb-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {t('Send us a Message', 'আমাদের একটি বার্তা পাঠান')}
                    </h2>
                    <p className={`text-gray-600 dark:text-gray-400 text-sm ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {t('Fill out the form below and we will respond as soon as possible.', 'নিচের ফর্মটি পূরণ করুন এবং আমরা যত তাড়াতাড়ি সম্ভব উত্তর দেব।')}
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="name" className={lang === 'bn' ? 'font-bengali' : ''}>
                          {t('Your Name', 'আপনার নাম')} <span className="text-[#F42A41]">*</span>
                        </Label>
                        <Input
                          id="name"
                          value={form.name}
                          onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                          placeholder={t('Enter your full name', 'আপনার পুরো নাম লিখুন')}
                          required
                          className="focus-visible:ring-[#006A4E]"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className={lang === 'bn' ? 'font-bengali' : ''}>
                          {t('Email Address', 'ইমেইল ঠিকানা')} <span className="text-[#F42A41]">*</span>
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          value={form.email}
                          onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                          placeholder={t('your.email@example.com', 'your.email@example.com')}
                          required
                          className="focus-visible:ring-[#006A4E]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label htmlFor="phone" className={lang === 'bn' ? 'font-bengali' : ''}>
                          {t('Phone Number', 'ফোন নম্বর')}
                        </Label>
                        <div className="flex">
                          <span className="flex items-center px-3 bg-gray-100 dark:bg-gray-800 border border-r-0 border-gray-200 dark:border-gray-700 rounded-l-lg text-sm text-gray-600">
                            +880
                          </span>
                          <Input
                            id="phone"
                            value={form.phone}
                            onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                            placeholder="1XXXXXXXXX"
                            className="rounded-l-none focus-visible:ring-[#006A4E]"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="subject" className={lang === 'bn' ? 'font-bengali' : ''}>
                          {t('Subject', 'বিষয়')} <span className="text-[#F42A41]">*</span>
                        </Label>
                        <Input
                          id="subject"
                          value={form.subject}
                          onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                          placeholder={t('What is this about?', 'এটি কিসের সম্পর্কে?')}
                          required
                          className="focus-visible:ring-[#006A4E]"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="message" className={lang === 'bn' ? 'font-bengali' : ''}>
                        {t('Your Message', 'আপনার বার্তা')} <span className="text-[#F42A41]">*</span>
                      </Label>
                      <Textarea
                        id="message"
                        value={form.message}
                        onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                        placeholder={t('Tell us how we can help you...', 'আমরা কিভাবে আপনাকে সাহায্য করতে পারি তা জানান...')}
                        rows={6}
                        required
                        className="focus-visible:ring-[#006A4E] resize-none"
                      />
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full sm:w-auto bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 px-8 py-3"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          {t('Sending...', 'পাঠানো হচ্ছে...')}
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          {t('Send Message', 'বার্তা পাঠান')}
                        </>
                      )}
                    </Button>
                  </form>

                  <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                    <p className={`text-sm text-gray-500 dark:text-gray-400 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                      {t(
                        'By submitting this form, you agree to our Privacy Policy and Terms of Service.',
                        'এই ফর্ম জমা দেওয়ার মাধ্যমে, আপনি আমাদের গোপনীয়তা নীতি এবং সেবার শর্তাবলীতে সম্মত হচ্ছেন।'
                      )}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
