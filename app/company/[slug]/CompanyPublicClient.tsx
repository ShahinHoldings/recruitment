'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Heart, MapPin, Globe, Share2, CheckCircle, Clock, Linkedin, Facebook } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';

interface Company {
  id: string;
  name: string;
  slug: string;
  logo_url: string | null;
  tagline: string | null;
  description: string | null;
  industry: string | null;
  type: string | null;
  size: string | null;
  founded_year: number | null;
  location_district: string | null;
  location_division: string | null;
  website: string | null;
  linkedin_url: string | null;
  facebook_url: string | null;
  is_verified: boolean;
  culture_tags: string[] | null;
}

interface Job {
  id: string;
  slug: string;
  title_en: string;
  location: string;
  deadline: string | null;
  status: string;
}

export default function CompanyPublicPage() {
  const params = useParams();
  const slug = params.slug as string;
  const [company, setCompany] = useState<Company | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [followerCount, setFollowerCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    loadData();
  }, [slug]);

  const loadData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      setUserId(user?.id || null);

      const { data: companyData, error: companyError } = await supabase
        .from('companies')
        .select('*')
        .eq('slug', slug)
        .maybeSingle();

      if (companyError || !companyData) { setNotFound(true); return; }
      setCompany(companyData as Company);

      const [{ data: jobsData }, { count: fCount }, { data: followData }] = await Promise.all([
        supabase.from('jobs')
          .select('id, slug, title_en, location, deadline, status')
          .eq('employer_company_id', companyData.id)
          .eq('status', 'published')
          .order('posted_date', { ascending: false }),
        supabase.from('company_followers')
          .select('id', { count: 'exact', head: true })
          .eq('company_id', companyData.id),
        user
          ? supabase.from('company_followers').select('id').eq('company_id', companyData.id).eq('user_id', user.id).maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      setJobs((jobsData || []) as Job[]);
      setFollowerCount(fCount || 0);
      setIsFollowing(!!followData);
    } catch (err) {
      console.error('Error loading company:', err);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async () => {
    if (!userId || !company) return;
    if (isFollowing) {
      const { error } = await supabase.from('company_followers').delete().eq('company_id', company.id).eq('user_id', userId);
      if (!error) { setIsFollowing(false); setFollowerCount(p => Math.max(p - 1, 0)); }
    } else {
      const { error } = await supabase.from('company_followers').insert([{ company_id: company.id, user_id: userId }]);
      if (!error) { setIsFollowing(true); setFollowerCount(p => p + 1); }
    }
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-[#F42A41] border-t-transparent rounded-full animate-spin" />
        </div>
        <Footer />
      </>
    );
  }

  if (notFound || !company) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen bg-[#F8F9FA] dark:bg-gray-950 flex items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">Company Not Found</h1>
            <p className="text-gray-500 mb-6">This company profile does not exist or has been removed.</p>
            <Link href="/"><Button className="bg-[#006A4E] hover:bg-[#005040] text-white border-0">Back to Home</Button></Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const initials = company.name.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase();
  const location = [company.location_district, company.location_division].filter(Boolean).join(', ');

  return (
    <>
      <Navbar />
      <div className="min-h-screen bg-[#F8F9FA] dark:bg-gray-950">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">

          {/* Hero */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-8 mb-6 shadow-sm">
            <div className="flex flex-col sm:flex-row gap-6 items-start">
              <div className="w-24 h-24 rounded-2xl overflow-hidden bg-[#F42A41] flex items-center justify-center text-white text-3xl font-bold shrink-0">
                {company.logo_url ? <img src={company.logo_url} alt={company.name} className="w-full h-full object-cover" /> : initials}
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">{company.name}</h1>
                      {company.is_verified && (
                        <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">
                          <CheckCircle className="w-3 h-3" /> Verified
                        </span>
                      )}
                    </div>
                    {company.tagline && <p className="text-gray-500 mt-1">{company.tagline}</p>}
                    <p className="text-sm text-gray-400 mt-1">{followerCount} {followerCount === 1 ? 'follower' : 'followers'}</p>
                  </div>
                  <Button
                    onClick={handleFollowToggle}
                    variant={isFollowing ? 'default' : 'outline'}
                    className={`gap-2 ${isFollowing ? 'bg-[#006A4E] hover:bg-[#005040] text-white border-0' : 'border-[#F42A41] text-[#F42A41] hover:bg-red-50'}`}
                  >
                    <Heart className="w-4 h-4" fill={isFollowing ? 'currentColor' : 'none'} />
                    {isFollowing ? 'Following' : 'Follow'}
                  </Button>
                </div>

                {/* Info row */}
                <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm text-gray-600 dark:text-gray-400">
                  {company.industry && <span>{company.industry}</span>}
                  {company.type && <span className="capitalize">{company.type}</span>}
                  {company.size && <span>{company.size} employees</span>}
                  {company.founded_year && <span>Est. {company.founded_year}</span>}
                  {location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{location}</span>}
                  {company.website && (
                    <a href={company.website} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-[#006A4E] hover:underline">
                      <Globe className="w-3.5 h-3.5" /> Website
                    </a>
                  )}
                </div>

                {/* Social share */}
                <div className="flex gap-2 mt-4">
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs"
                    onClick={() => window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(window.location.href)}`, '_blank', 'noopener,noreferrer')}>
                    <Share2 className="w-3.5 h-3.5" /> LinkedIn
                  </Button>
                  <Button variant="outline" size="sm" className="gap-1.5 text-xs"
                    onClick={() => window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(window.location.href)}`, '_blank', 'noopener,noreferrer')}>
                    <Share2 className="w-3.5 h-3.5" /> Facebook
                  </Button>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: About + Culture */}
            <div className="lg:col-span-2 space-y-6">
              {company.description && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">About</h2>
                  <p className="text-gray-600 dark:text-gray-400 leading-relaxed text-sm">{company.description}</p>
                </div>
              )}

              {company.culture_tags && company.culture_tags.length > 0 && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Culture & Benefits</h2>
                  <div className="flex flex-wrap gap-2">
                    {company.culture_tags.map((tag, i) => (
                      <span key={i} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#006A4E]/10 text-[#006A4E] text-sm font-medium">
                        <CheckCircle className="w-3.5 h-3.5" /> {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: Open Jobs */}
            <div className="space-y-4">
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  Open Positions ({jobs.length})
                </h2>
                {jobs.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-4">No open positions right now.</p>
                ) : (
                  <div className="space-y-3">
                    {jobs.map(job => {
                      const daysLeft = job.deadline
                        ? Math.ceil((new Date(job.deadline).getTime() - Date.now()) / 86400000)
                        : null;
                      return (
                        <Link key={job.id} href={`/jobs/${job.slug}`}>
                          <div className="p-3 rounded-xl border border-gray-100 dark:border-gray-700 hover:border-[#006A4E] hover:bg-[#006A4E]/5 transition-colors cursor-pointer">
                            <p className="font-semibold text-sm text-gray-900 dark:text-white">{job.title_en}</p>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-xs text-gray-500 flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                              {daysLeft !== null && daysLeft >= 0 && (
                                <span className="text-xs text-gray-400 flex items-center gap-1"><Clock className="w-3 h-3" />{daysLeft}d left</span>
                              )}
                            </div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
