'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CVPreview from '@/components/cv/CVPreview';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Loader2, Download, ArrowLeft } from 'lucide-react';
import type { CVData } from '@/components/cv/types';
import Link from 'next/link';

export default function CVPreviewPage() {
  const [data, setData] = useState<CVData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { window.location.href = '/login'; return; }

      const [{ data: prof }, { data: edu }, { data: exp }, { data: skills }, { data: langs }, { data: certs }, { data: refs }] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('cv_education').select('*').eq('user_id', user.id).order('sort_order'),
        supabase.from('cv_work_experience').select('*').eq('user_id', user.id).order('sort_order'),
        supabase.from('cv_skills').select('*').eq('user_id', user.id).order('sort_order'),
        supabase.from('cv_languages').select('*').eq('user_id', user.id).order('sort_order'),
        supabase.from('cv_certifications').select('*').eq('user_id', user.id).order('sort_order'),
        supabase.from('cv_references').select('*').eq('user_id', user.id).order('sort_order'),
      ]);

      setData({
        profile: prof as CVData['profile'],
        email: user.email || '',
        education: edu || [],
        experience: exp || [],
        skills: skills || [],
        languages: langs || [],
        certifications: certs || [],
        references: refs || [],
      });
      setLoading(false);
    };
    load();
  }, []);

  const handlePrint = () => window.print();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#006A4E]" />
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <>
      {/* Screen toolbar — hidden when printing */}
      <div className="no-print sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm px-4 py-3 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link href="/dashboard">
            <Button variant="ghost" size="sm" className="gap-2 text-gray-600">
              <ArrowLeft className="w-4 h-4" /> Back to Dashboard
            </Button>
          </Link>
          <div className="h-5 w-px bg-gray-200" />
          <span className="text-sm font-semibold text-gray-700">CV Preview</span>
        </div>
        <Button onClick={handlePrint} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
          <Download className="w-4 h-4" />
          Download PDF
        </Button>
      </div>

      {/* CV document */}
      <div className="no-print bg-gray-100 py-8 min-h-screen">
        <div className="max-w-[794px] mx-auto shadow-2xl rounded-sm overflow-hidden">
          {data && <CVPreview data={data} />}
        </div>
      </div>

      {/* Print-only: no wrapper */}
      <div className="print-only">
        {data && <CVPreview data={data} />}
      </div>
    </>
  );
}
