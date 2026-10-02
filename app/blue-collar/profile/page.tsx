'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Check, Loader2, Plus, ShieldCheck, Trash2, Wrench } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { supabase } from '@/lib/supabase';

const categoryOptions = [
  'Security Guard',
  'Cleaner / Housekeeping',
  'Plumber',
  'Electrician',
  'Driver',
  'Machine Operator',
  'Garments / RMG',
  'Factory / Industrial',
  'Construction',
  'Warehouse / Delivery',
  'Restaurant / Hospitality',
  'Sales / Shop Assistant',
];

const availabilityOptions = ['Available now', 'Available within 7 days', 'Available within 30 days', 'Currently employed'];

type FormState = {
  full_name: string;
  phone: string;
  district: string;
  current_address: string;
  blue_collar_categories: string[];
  blue_collar_skills: string[];
  blue_collar_experience_years: string;
  blue_collar_experience_summary: string;
  blue_collar_previous_company: string;
  blue_collar_preferred_location: string;
  blue_collar_availability: string;
  blue_collar_visibility: 'hidden' | 'employers_only' | 'public';
};

const emptyForm: FormState = {
  full_name: '',
  phone: '',
  district: '',
  current_address: '',
  blue_collar_categories: [],
  blue_collar_skills: [],
  blue_collar_experience_years: '0',
  blue_collar_experience_summary: '',
  blue_collar_previous_company: '',
  blue_collar_preferred_location: '',
  blue_collar_availability: 'Available now',
  blue_collar_visibility: 'hidden',
};

export default function BlueCollarProfilePage() {
  const router = useRouter();
  const [form, setForm] = useState<FormState>(emptyForm);
  const [skillInput, setSkillInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfile = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      const { data, error: profileError } = await supabase
        .from('profiles')
        .select('full_name, phone, district, current_address, blue_collar_categories, blue_collar_skills, blue_collar_experience_years, blue_collar_experience_summary, blue_collar_previous_company, blue_collar_preferred_location, blue_collar_availability, blue_collar_visibility')
        .eq('id', user.id)
        .maybeSingle();

      if (profileError) {
        setError('We could not load your profile. Please try again.');
      } else if (data) {
        setForm({
          full_name: data.full_name || '',
          phone: data.phone || '',
          district: data.district || '',
          current_address: data.current_address || '',
          blue_collar_categories: data.blue_collar_categories || [],
          blue_collar_skills: data.blue_collar_skills || [],
          blue_collar_experience_years: String(data.blue_collar_experience_years ?? 0),
          blue_collar_experience_summary: data.blue_collar_experience_summary || '',
          blue_collar_previous_company: data.blue_collar_previous_company || '',
          blue_collar_preferred_location: data.blue_collar_preferred_location || '',
          blue_collar_availability: data.blue_collar_availability || 'Available now',
          blue_collar_visibility: data.blue_collar_visibility || 'hidden',
        });
      }
      setLoading(false);
    };
    loadProfile();
  }, [router]);

  const toggleCategory = (category: string) => {
    setForm(current => ({
      ...current,
      blue_collar_categories: current.blue_collar_categories.includes(category)
        ? current.blue_collar_categories.filter(item => item !== category)
        : [...current.blue_collar_categories, category],
    }));
  };

  const addSkill = () => {
    const skill = skillInput.trim();
    if (!skill || form.blue_collar_skills.some(item => item.toLowerCase() === skill.toLowerCase())) return;
    setForm(current => ({ ...current, blue_collar_skills: [...current.blue_collar_skills, skill] }));
    setSkillInput('');
  };

  const saveProfile = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    if (!form.full_name.trim() || !form.phone.trim() || !form.district.trim()) {
      setError('Please add your name, phone number, and district.');
      return;
    }
    if (form.blue_collar_categories.length === 0 || form.blue_collar_skills.length === 0) {
      setError('Please choose at least one work area and add at least one skill.');
      return;
    }

    setSaving(true);
    const { error: saveError } = await supabase.from('profiles').update({
      full_name: form.full_name.trim(),
      phone: form.phone.trim(),
      district: form.district.trim(),
      current_address: form.current_address.trim(),
      blue_collar_profile: true,
      blue_collar_categories: form.blue_collar_categories,
      blue_collar_skills: form.blue_collar_skills,
      blue_collar_experience_years: Math.max(0, Math.min(60, Number(form.blue_collar_experience_years) || 0)),
      blue_collar_experience_summary: form.blue_collar_experience_summary.trim(),
      blue_collar_previous_company: form.blue_collar_previous_company.trim(),
      blue_collar_preferred_location: form.blue_collar_preferred_location.trim(),
      blue_collar_availability: form.blue_collar_availability,
      blue_collar_visibility: form.blue_collar_visibility,
    }).eq('id', (await supabase.auth.getUser()).data.user?.id || '');
    setSaving(false);

    if (saveError) {
      setError('We could not save your profile. Please try again.');
      return;
    }
    setMessage('Your blue-collar profile is saved.');
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-[#006A4E]" /></div>;
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <Link href="/dashboard" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-[#006A4E] mb-6">
          <ArrowLeft className="w-4 h-4" /> Back to dashboard
        </Link>

        <div className="mb-8">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-2xl bg-[#006A4E] text-white flex items-center justify-center"><Wrench className="w-6 h-6" /></div>
            <div>
              <p className="text-sm font-semibold text-[#006A4E]">Simple worker profile</p>
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Find work without building a CV</h1>
            </div>
          </div>
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl">Tell employers what you can do, where you have worked, and where you want to work. You do not need to complete a long education or CV form.</p>
        </div>

        <form onSubmit={saveProfile} className="space-y-6">
          <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-7">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Basic information</h2>
            <p className="text-sm text-gray-500 mb-5">This helps employers identify and contact you.</p>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="space-y-1.5"><span className="text-sm font-medium text-gray-700 dark:text-gray-300">Full name *</span><Input value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} placeholder="Your full name" /></label>
              <label className="space-y-1.5"><span className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone number *</span><Input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="01XXXXXXXXX" /></label>
              <label className="space-y-1.5"><span className="text-sm font-medium text-gray-700 dark:text-gray-300">District *</span><Input value={form.district} onChange={e => setForm({ ...form, district: e.target.value })} placeholder="Dhaka, Chattogram, Rajshahi..." /></label>
              <label className="space-y-1.5"><span className="text-sm font-medium text-gray-700 dark:text-gray-300">Preferred work location</span><Input value={form.blue_collar_preferred_location} onChange={e => setForm({ ...form, blue_collar_preferred_location: e.target.value })} placeholder="Where you want to work" /></label>
            </div>
            <label className="block space-y-1.5 mt-4"><span className="text-sm font-medium text-gray-700 dark:text-gray-300">Current address</span><Textarea value={form.current_address} onChange={e => setForm({ ...form, current_address: e.target.value })} placeholder="Area, upazila, district" rows={3} /></label>
          </section>

          <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-7">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-1">What work can you do?</h2>
            <p className="text-sm text-gray-500 mb-5">Choose all work areas that match your experience.</p>
            <div className="flex flex-wrap gap-2">
              {categoryOptions.map(category => {
                const selected = form.blue_collar_categories.includes(category);
                return <button type="button" key={category} onClick={() => toggleCategory(category)} className={`px-3 py-2 rounded-xl border text-sm transition-colors ${selected ? 'bg-[#006A4E] text-white border-[#006A4E]' : 'bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:border-[#006A4E]'}`}><span className="inline-flex items-center gap-1.5">{selected && <Check className="w-3.5 h-3.5" />}{category}</span></button>;
              })}
            </div>
            <div className="mt-5">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Your skills *</span>
              <div className="flex gap-2 mt-1.5"><Input value={skillInput} onChange={e => setSkillInput(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }} placeholder="e.g. CCTV monitoring, welding, wiring" /><Button type="button" onClick={addSkill} variant="outline" className="shrink-0 gap-1"><Plus className="w-4 h-4" /> Add</Button></div>
              <div className="flex flex-wrap gap-2 mt-3">{form.blue_collar_skills.map(skill => <span key={skill} className="inline-flex items-center gap-1.5 rounded-full bg-[#006A4E]/10 text-[#006A4E] px-3 py-1.5 text-sm">{skill}<button type="button" onClick={() => setForm(current => ({ ...current, blue_collar_skills: current.blue_collar_skills.filter(item => item !== skill) }))} aria-label={`Remove ${skill}`}><Trash2 className="w-3.5 h-3.5" /></button></span>)}</div>
            </div>
          </section>

          <section className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-7">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-5">Experience and availability</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <label className="space-y-1.5"><span className="text-sm font-medium text-gray-700 dark:text-gray-300">Years of experience</span><Input type="number" min="0" max="60" value={form.blue_collar_experience_years} onChange={e => setForm({ ...form, blue_collar_experience_years: e.target.value })} /></label>
              <label className="space-y-1.5"><span className="text-sm font-medium text-gray-700 dark:text-gray-300">Most recent company</span><Input value={form.blue_collar_previous_company} onChange={e => setForm({ ...form, blue_collar_previous_company: e.target.value })} placeholder="Company or workplace name" /></label>
            </div>
            <label className="block space-y-1.5 mt-4"><span className="text-sm font-medium text-gray-700 dark:text-gray-300">Short experience description</span><Textarea value={form.blue_collar_experience_summary} onChange={e => setForm({ ...form, blue_collar_experience_summary: e.target.value })} placeholder="Briefly describe the work you have done" rows={4} /></label>
            <label className="block space-y-1.5 mt-4"><span className="text-sm font-medium text-gray-700 dark:text-gray-300">Availability</span><select value={form.blue_collar_availability} onChange={e => setForm({ ...form, blue_collar_availability: e.target.value })} className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground">{availabilityOptions.map(option => <option key={option}>{option}</option>)}</select></label>
          </section>

          <section className="bg-[#006A4E]/5 rounded-2xl border border-[#006A4E]/20 p-5 sm:p-7">
            <div className="flex gap-3"><ShieldCheck className="w-5 h-5 text-[#006A4E] mt-0.5 shrink-0" /><div><h2 className="font-bold text-gray-900 dark:text-white">Who can see your profile?</h2><p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Employers can see your practical work details only. Sensitive identity details are never shown in the employer directory.</p></div></div>
            <div className="grid sm:grid-cols-3 gap-3 mt-5">
              {[['hidden', 'Hidden', 'Only you can see it.'], ['employers_only', 'Employers only', 'Recommended for finding work.'], ['public', 'Public', 'Anyone with the profile link can see it.']].map(([value, label, description]) => <label key={value} className={`cursor-pointer rounded-xl border p-3 ${form.blue_collar_visibility === value ? 'border-[#006A4E] bg-white dark:bg-gray-900 ring-1 ring-[#006A4E]' : 'border-gray-200 dark:border-gray-700 bg-white/60 dark:bg-gray-900/60'}`}><input type="radio" name="visibility" value={value} checked={form.blue_collar_visibility === value} onChange={() => setForm({ ...form, blue_collar_visibility: value as FormState['blue_collar_visibility'] })} className="sr-only" /><span className="font-semibold text-sm text-gray-900 dark:text-white">{label}</span><span className="block text-xs text-gray-500 mt-1">{description}</span></label>)}
            </div>
          </section>

          {error && <p className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm">{error}</p>}
          {message && <p className="rounded-xl bg-green-50 border border-green-200 text-green-700 px-4 py-3 text-sm">{message}</p>}
          <div className="flex flex-wrap gap-3"><Button type="submit" disabled={saving} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 px-6">{saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save profile</Button><Link href="/dashboard"><Button type="button" variant="outline">Cancel</Button></Link></div>
        </form>
      </main>
      <Footer />
    </div>
  );
}
