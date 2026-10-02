'use client';

import { useEffect, useMemo, useState } from 'react';
import { Search, MapPin, Phone, Briefcase, Clock, Loader2, Users, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';

type WorkerProfile = {
  id: string;
  full_name: string | null;
  phone: string | null;
  district: string | null;
  current_address: string | null;
  profile_photo_url: string | null;
  blue_collar_categories: string[];
  blue_collar_skills: string[];
  blue_collar_experience_years: number;
  blue_collar_experience_summary: string | null;
  blue_collar_previous_company: string | null;
  blue_collar_preferred_location: string | null;
  blue_collar_availability: string | null;
};

const categories = ['All work areas', 'Security Guard', 'Cleaner / Housekeeping', 'Plumber', 'Electrician', 'Driver', 'Machine Operator', 'Garments / RMG', 'Factory / Industrial', 'Construction', 'Warehouse / Delivery', 'Restaurant / Hospitality', 'Sales / Shop Assistant'];

export default function BlueCollarDirectoryPage() {
  const [profiles, setProfiles] = useState<WorkerProfile[]>([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All work areas');
  const [location, setLocation] = useState('');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<WorkerProfile | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadProfiles = async () => {
      const { data, error: loadError } = await supabase
        .from('blue_collar_profiles_for_employers')
        .select('*')
        .order('updated_at', { ascending: false });
      if (loadError) setError('We could not load worker profiles right now.');
      setProfiles((data || []) as WorkerProfile[]);
      setLoading(false);
    };
    loadProfiles();
  }, []);

  const filteredProfiles = useMemo(() => {
    const query = search.trim().toLowerCase();
    const place = location.trim().toLowerCase();
    return profiles.filter(profile => {
      const searchable = [profile.full_name, profile.district, profile.current_address, profile.blue_collar_previous_company, profile.blue_collar_experience_summary, ...profile.blue_collar_categories, ...profile.blue_collar_skills].filter(Boolean).join(' ').toLowerCase();
      const matchesSearch = !query || searchable.includes(query);
      const matchesCategory = category === 'All work areas' || profile.blue_collar_categories.includes(category);
      const matchesLocation = !place || [profile.district, profile.current_address, profile.blue_collar_preferred_location].filter(Boolean).join(' ').toLowerCase().includes(place);
      return matchesSearch && matchesCategory && matchesLocation;
    });
  }, [profiles, search, category, location]);

  return (
    <div className="w-full">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
        <div><div className="flex items-center gap-2 text-[#F42A41] mb-2"><Users className="w-5 h-5" /><span className="text-sm font-semibold">Blue-collar talent</span></div><h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Find practical workers</h1><p className="text-sm text-gray-500 mt-1">Search workers by skills, experience, work area, and location.</p></div>
        <div className="rounded-xl bg-red-50 dark:bg-red-900/20 px-4 py-3 text-sm text-[#F42A41] font-medium">{filteredProfiles.length} available profile{filteredProfiles.length === 1 ? '' : 's'}</div>
      </div>

      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 mb-6 grid md:grid-cols-[1.3fr_1fr_1fr] gap-3">
        <div className="relative"><Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" /><Input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search skills or worker name" className="pl-9" /></div>
        <select value={category} onChange={e => setCategory(e.target.value)} className="h-10 rounded-md border border-input bg-background px-3 text-sm text-foreground">{categories.map(item => <option key={item}>{item}</option>)}</select>
        <div className="relative"><MapPin className="w-4 h-4 text-gray-400 absolute left-3 top-3" /><Input value={location} onChange={e => setLocation(e.target.value)} placeholder="District or preferred area" className="pl-9" /></div>
      </div>

      {error && <p className="rounded-xl bg-red-50 border border-red-200 text-red-700 px-4 py-3 text-sm mb-6">{error}</p>}
      {loading ? <div className="py-20 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-[#F42A41]" /></div> : filteredProfiles.length === 0 ? <div className="bg-white dark:bg-gray-900 rounded-2xl border border-dashed border-gray-300 dark:border-gray-700 py-16 text-center"><Users className="w-10 h-10 text-gray-300 mx-auto mb-3" /><h2 className="font-bold text-gray-900 dark:text-white">No matching worker profiles</h2><p className="text-sm text-gray-500 mt-1">Try a different skill, work area, or location.</p></div> : <div className="grid md:grid-cols-2 gap-4">{filteredProfiles.map(profile => <article key={profile.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:border-[#F42A41]/40 hover:shadow-md transition-all"><div className="flex items-start gap-3"><div className="w-12 h-12 rounded-xl bg-[#F42A41] text-white flex items-center justify-center font-bold shrink-0 overflow-hidden">{profile.profile_photo_url ? <img src={profile.profile_photo_url} alt="" className="w-full h-full object-cover" /> : (profile.full_name || 'W').split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase()}</div><div className="min-w-0"><h2 className="font-bold text-gray-900 dark:text-white truncate">{profile.full_name || 'Worker profile'}</h2><p className="text-sm text-gray-500 flex items-center gap-1 mt-1"><MapPin className="w-3.5 h-3.5" />{profile.district || 'Location not listed'}</p></div></div><div className="flex flex-wrap gap-1.5 mt-4">{profile.blue_collar_categories.slice(0, 3).map(item => <span key={item} className="rounded-full bg-red-50 text-[#F42A41] px-2.5 py-1 text-xs font-medium">{item}</span>)}</div><div className="flex items-center gap-4 text-xs text-gray-500 mt-4"><span className="inline-flex items-center gap-1"><Briefcase className="w-3.5 h-3.5" />{profile.blue_collar_experience_years} years</span><span className="inline-flex items-center gap-1"><Clock className="w-3.5 h-3.5" />{profile.blue_collar_availability || 'Open to work'}</span></div><div className="flex flex-wrap gap-1.5 mt-3">{profile.blue_collar_skills.slice(0, 5).map(skill => <span key={skill} className="text-xs text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 rounded-md px-2 py-1">{skill}</span>)}</div><Button onClick={() => setSelected(profile)} variant="outline" className="w-full mt-5 border-[#F42A41] text-[#F42A41] hover:bg-red-50">View worker details</Button></article>)}</div>}

      {selected && <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4" onClick={() => setSelected(null)}><div role="dialog" aria-modal="true" className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6" onClick={event => event.stopPropagation()}><div className="flex items-start justify-between gap-4"><div><p className="text-sm font-semibold text-[#F42A41]">Worker profile</p><h2 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{selected.full_name || 'Worker profile'}</h2></div><button onClick={() => setSelected(null)} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800" aria-label="Close"><X className="w-5 h-5" /></button></div><div className="space-y-4 mt-6"><div className="grid grid-cols-2 gap-3 text-sm"><div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-3"><span className="text-gray-500 block">Phone</span><a href={`tel:${selected.phone || ''}`} className="font-semibold text-[#006A4E] inline-flex items-center gap-1 mt-1"><Phone className="w-3.5 h-3.5" />{selected.phone || 'Not listed'}</a></div><div className="rounded-xl bg-gray-50 dark:bg-gray-800 p-3"><span className="text-gray-500 block">Location</span><span className="font-semibold text-gray-900 dark:text-white inline-flex items-center gap-1 mt-1"><MapPin className="w-3.5 h-3.5" />{selected.district || 'Not listed'}</span></div></div><div><h3 className="font-semibold text-gray-900 dark:text-white">Work areas</h3><p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selected.blue_collar_categories.join(', ')}</p></div><div><h3 className="font-semibold text-gray-900 dark:text-white">Skills</h3><div className="flex flex-wrap gap-2 mt-2">{selected.blue_collar_skills.map(skill => <span key={skill} className="rounded-full bg-[#006A4E]/10 text-[#006A4E] px-3 py-1 text-sm">{skill}</span>)}</div></div><div className="grid grid-cols-2 gap-3 text-sm"><div><span className="text-gray-500 block">Experience</span><span className="font-semibold text-gray-900 dark:text-white">{selected.blue_collar_experience_years} years</span></div><div><span className="text-gray-500 block">Availability</span><span className="font-semibold text-gray-900 dark:text-white">{selected.blue_collar_availability || 'Open to work'}</span></div></div>{selected.blue_collar_previous_company && <div><h3 className="font-semibold text-gray-900 dark:text-white">Previous company</h3><p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{selected.blue_collar_previous_company}</p></div>}{selected.blue_collar_experience_summary && <div><h3 className="font-semibold text-gray-900 dark:text-white">Experience summary</h3><p className="text-sm text-gray-600 dark:text-gray-400 mt-1 whitespace-pre-line">{selected.blue_collar_experience_summary}</p></div>}</div></div></div>}
    </div>
  );
}
