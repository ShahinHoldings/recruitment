'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useLanguage } from '@/lib/LanguageContext';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  MapPin, Briefcase, GraduationCap, Globe, Github, Linkedin,
  ExternalLink, CheckCircle, Calendar, Star, Eye, EyeOff,
} from 'lucide-react';

interface Profile {
  id: string;
  full_name: string;
  headline: string;
  about_bio: string;
  avatar_url: string;
  profile_photo_url: string;
  district: string;
  education: string;
  preferred_category: string;
  preferred_job_type: string;
  open_to_work: boolean;
  profile_visibility: string;
  linkedin_url: string;
  github_url: string;
  portfolio_url: string;
  behance_url: string;
  twitter_url: string;
  facebook_url: string;
  username: string;
  career_objective: string;
}

interface Skill { skill_name: string; proficiency: string; sort_order: number; }
interface Experience {
  job_title: string; company_name: string; department: string;
  location: string; start_date: string; end_date: string;
  currently_working: boolean; responsibilities: string; sort_order: number;
}
interface Education {
  degree: string; institution: string; board_university: string;
  result: string; passing_year: string; duration: string; sort_order: number;
}

export default function PublicProfileClient({ username }: { username: string }) {
  const { lang, t } = useLanguage();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [experience, setExperience] = useState<Experience[]>([]);
  const [education, setEducation] = useState<Education[]>([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [restricted, setRestricted] = useState(false);

  useEffect(() => {
    const load = async () => {
      const { data: p, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (error || !p) { setNotFound(true); setLoading(false); return; }

      if (p.profile_visibility === 'hidden') {
        setRestricted(true); setLoading(false); return;
      }

      if (p.profile_visibility === 'employers') {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) { setRestricted(true); setLoading(false); return; }
        const { data: myProfile } = await supabase
          .from('profiles').select('account_type').eq('id', user.id).single();
        if (myProfile?.account_type !== 'employer') {
          setRestricted(true); setLoading(false); return;
        }
      }

      setProfile(p);

      const [skillsRes, expRes, eduRes] = await Promise.all([
        supabase.from('cv_skills').select('*').eq('user_id', p.id).order('sort_order'),
        supabase.from('cv_work_experience').select('*').eq('user_id', p.id).order('sort_order'),
        supabase.from('cv_education').select('*').eq('user_id', p.id).order('sort_order'),
      ]);

      if (skillsRes.data) setSkills(skillsRes.data);
      if (expRes.data) setExperience(expRes.data);
      if (eduRes.data) setEducation(eduRes.data);

      await supabase.from('profile_views').insert({ profile_id: p.id }).maybeSingle();

      setLoading(false);
    };
    load();
  }, [username]);

  const photo = profile?.profile_photo_url || profile?.avatar_url;

  const proficiencyColor = (p: string) => {
    if (p === 'Expert') return 'bg-[#006A4E] text-white';
    if (p === 'Advanced') return 'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300';
    if (p === 'Intermediate') return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300';
    return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
  };

  if (loading) return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-[#006A4E] border-t-transparent rounded-full animate-spin" />
      </div>
      <Footer />
    </div>
  );

  if (notFound) return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t('Profile not found', 'প্রোফাইল পাওয়া যায়নি')}</h1>
          <Link href="/" className="text-[#006A4E] hover:underline">{t('Go home', 'হোমে ফিরুন')}</Link>
        </div>
      </div>
      <Footer />
    </div>
  );

  if (restricted) return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center max-w-sm px-4">
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-gray-800 flex items-center justify-center mx-auto mb-4">
            <EyeOff className="w-8 h-8 text-gray-400" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{t('Profile is private', 'প্রোফাইল ব্যক্তিগত')}</h1>
          <p className="text-gray-500 text-sm mb-4">{t('This profile is only visible to verified employers.', 'এই প্রোফাইলটি শুধুমাত্র যাচাইকৃত নিয়োগকর্তাদের জন্য দৃশ্যমান।')}</p>
          <Link href="/" className="text-[#006A4E] hover:underline">{t('Go home', 'হোমে ফিরুন')}</Link>
        </div>
      </div>
      <Footer />
    </div>
  );

  if (!profile) return null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-10">
        {/* Header Card */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 sm:p-8 mb-6">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <div className="relative flex-shrink-0">
              {photo ? (
                <Image src={photo} alt={profile.full_name} width={96} height={96}
                  className="w-24 h-24 rounded-2xl object-cover border-2 border-gray-200 dark:border-gray-700" />
              ) : (
                <div className="w-24 h-24 rounded-2xl bg-[#006A4E]/10 flex items-center justify-center text-3xl font-bold text-[#006A4E]">
                  {profile.full_name?.[0]?.toUpperCase() || '?'}
                </div>
              )}
              {profile.open_to_work && (
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-[#006A4E] text-white text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" />{t('Open to Work', 'কাজে আগ্রহী')}
                </span>
              )}
            </div>
            <div className="flex-1 min-w-0 pt-1">
              <div className="flex items-start justify-between gap-2 mb-1">
                <h1 className={`text-2xl font-bold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {profile.full_name}
                </h1>
                <div className="flex items-center gap-1 text-xs text-gray-400 flex-shrink-0">
                  <Eye className="w-3.5 h-3.5" />
                  <span>{t('Public Profile', 'পাবলিক প্রোফাইল')}</span>
                </div>
              </div>
              {profile.headline && (
                <p className={`text-[#006A4E] font-semibold mb-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>{profile.headline}</p>
              )}
              <div className="flex flex-wrap gap-3 text-sm text-gray-500 dark:text-gray-400 mb-3">
                {profile.district && (
                  <span className="flex items-center gap-1"><MapPin className="w-4 h-4" />{profile.district}</span>
                )}
                {profile.preferred_category && (
                  <span className="flex items-center gap-1"><Briefcase className="w-4 h-4" />{profile.preferred_category}</span>
                )}
                {profile.education && (
                  <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4" />{profile.education}</span>
                )}
              </div>
              {/* Social links */}
              <div className="flex flex-wrap gap-2">
                {profile.linkedin_url && (
                  <a href={profile.linkedin_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-600 hover:text-blue-700 bg-blue-50 dark:bg-blue-900/20 px-2 py-1 rounded-lg">
                    <Linkedin className="w-3.5 h-3.5" />LinkedIn
                  </a>
                )}
                {profile.github_url && (
                  <a href={profile.github_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded-lg">
                    <Github className="w-3.5 h-3.5" />GitHub
                  </a>
                )}
                {profile.portfolio_url && (
                  <a href={profile.portfolio_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-[#006A4E] bg-[#006A4E]/10 px-2 py-1 rounded-lg">
                    <Globe className="w-3.5 h-3.5" />Portfolio
                  </a>
                )}
                {profile.behance_url && (
                  <a href={profile.behance_url} target="_blank" rel="noopener noreferrer"
                    className="flex items-center gap-1 text-xs text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20 px-2 py-1 rounded-lg">
                    <ExternalLink className="w-3.5 h-3.5" />Behance
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* About */}
            {profile.about_bio && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-3 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('About', 'পরিচয়')}
                </h2>
                <p className={`text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {profile.about_bio}
                </p>
              </div>
            )}

            {/* Experience */}
            {experience.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  <Briefcase className="w-5 h-5 text-[#006A4E]" />{t('Work Experience', 'কাজের অভিজ্ঞতা')}
                </h2>
                <div className="space-y-5">
                  {experience.map((exp, i) => (
                    <div key={i} className={i < experience.length - 1 ? 'pb-5 border-b border-gray-100 dark:border-gray-800' : ''}>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className={`font-semibold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>{exp.job_title}</h3>
                        <span className={`text-xs text-gray-400 flex-shrink-0 flex items-center gap-1 mt-0.5`}>
                          <Calendar className="w-3 h-3" />
                          {exp.start_date} – {exp.currently_working ? t('Present', 'বর্তমান') : exp.end_date}
                        </span>
                      </div>
                      <p className={`text-sm text-[#006A4E] font-medium mb-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                        {exp.company_name}{exp.department ? ` · ${exp.department}` : ''}{exp.location ? ` · ${exp.location}` : ''}
                      </p>
                      {exp.responsibilities && (
                        <p className={`text-sm text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-line ${lang === 'bn' ? 'font-bengali' : ''}`}>
                          {exp.responsibilities}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Education */}
            {education.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  <GraduationCap className="w-5 h-5 text-[#006A4E]" />{t('Education', 'শিক্ষা')}
                </h2>
                <div className="space-y-5">
                  {education.map((edu, i) => (
                    <div key={i} className={i < education.length - 1 ? 'pb-5 border-b border-gray-100 dark:border-gray-800' : ''}>
                      <div className="flex items-start justify-between gap-2 mb-1">
                        <h3 className={`font-semibold text-gray-900 dark:text-white ${lang === 'bn' ? 'font-bengali' : ''}`}>{edu.degree}</h3>
                        {edu.passing_year && (
                          <span className="text-xs text-gray-400 flex-shrink-0 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />{edu.passing_year}
                          </span>
                        )}
                      </div>
                      <p className={`text-sm text-[#006A4E] font-medium mb-1 ${lang === 'bn' ? 'font-bengali' : ''}`}>{edu.institution}</p>
                      <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                        {edu.board_university && <span>{edu.board_university}</span>}
                        {edu.result && (
                          <span className="flex items-center gap-0.5">
                            <Star className="w-3 h-3" />GPA/Result: {edu.result}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Skills */}
            {skills.length > 0 && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Skills', 'দক্ষতা')}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {skills.map((s, i) => (
                    <span key={i} className={`text-xs font-semibold px-2.5 py-1 rounded-full ${proficiencyColor(s.proficiency)}`}>
                      {s.skill_name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Career Preferences */}
            {(profile.preferred_job_type || profile.preferred_category) && (
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
                <h2 className={`text-lg font-bold text-gray-900 dark:text-white mb-4 ${lang === 'bn' ? 'font-bengali' : ''}`}>
                  {t('Career Preferences', 'ক্যারিয়ার পছন্দ')}
                </h2>
                <div className="space-y-3 text-sm">
                  {profile.preferred_category && (
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">{t('Category', 'ক্যাটাগরি')}</span>
                      <p className={`font-medium text-gray-800 dark:text-gray-200 ${lang === 'bn' ? 'font-bengali' : ''}`}>{profile.preferred_category}</p>
                    </div>
                  )}
                  {profile.preferred_job_type && (
                    <div>
                      <span className="text-gray-400 text-xs uppercase tracking-wide">{t('Job Type', 'চাকরির ধরন')}</span>
                      <p className={`font-medium text-gray-800 dark:text-gray-200 ${lang === 'bn' ? 'font-bengali' : ''}`}>{profile.preferred_job_type}</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
