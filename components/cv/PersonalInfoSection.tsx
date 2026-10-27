'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { districts } from '@/lib/mockData';
import { Camera, Loader2, AlertCircle, X } from 'lucide-react';

interface Props {
  profile: Record<string, unknown>;
  email: string;
  userId: string;
  onSaved: (updated: Record<string, unknown>) => void;
}

const genders = ['Male', 'Female', 'Other'];
const maritalStatuses = ['Single', 'Married', 'Divorced', 'Widowed'];
const religions = ['Islam', 'Hinduism', 'Christianity', 'Buddhism', 'Other'];
const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function PersonalInfoSection({ profile, email, userId, onSaved }: Props) {
  const [form, setForm] = useState({ ...profile });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  const set = (key: string, val: unknown) => setForm(f => ({ ...f, [key]: val }));

  const handlePhotoUpload = async (file: File) => {
    setUploading(true);
    const ext = file.name.split('.').pop();
    const path = `${userId}/avatar.${ext}`;
    const { error: upErr } = await supabase.storage.from('avatars').upload(path, file, { upsert: true });
    if (!upErr) {
      const { data } = supabase.storage.from('avatars').getPublicUrl(path);
      set('profile_photo_url', data.publicUrl);
    }
    setUploading(false);
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    const { error: err } = await supabase.from('profiles').update({
      full_name: form.full_name, father_name: form.father_name, mother_name: form.mother_name,
      date_of_birth: form.date_of_birth, gender: form.gender, marital_status: form.marital_status,
      nationality: form.nationality, nid_number: form.nid_number, religion: form.religion,
      blood_group: form.blood_group, current_address: form.current_address,
      permanent_address: form.permanent_address, phone: form.phone,
      profile_photo_url: form.profile_photo_url,
    }).eq('id', userId);
    setSaving(false);
    if (err) { setError('Could not save your profile. Please try again.'); return; }
    onSaved(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const photoUrl = form.profile_photo_url as string;
  const fullName = (form.full_name as string) || '';
  const initials = fullName.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase() || 'JS';

  return (
    <div className="space-y-6">
      {error && (
        <div className="flex items-start gap-2 bg-red-50 border border-red-200 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 shrink-0" />
          <p className="text-sm text-red-700">{error}</p>
        </div>
      )}

      {/* Photo */}
      <div className="flex items-center gap-5">
        <div className="relative shrink-0">
          {photoUrl ? (
            <img src={photoUrl} alt="Profile" className="w-24 h-24 rounded-2xl object-cover border-4 border-[#006A4E]/20" />
          ) : (
            <div className="w-24 h-24 rounded-2xl bg-[#006A4E]/10 flex items-center justify-center text-3xl font-bold text-[#006A4E] border-4 border-[#006A4E]/20">
              {initials}
            </div>
          )}
          <label className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-[#006A4E] text-white flex items-center justify-center cursor-pointer hover:bg-[#005040] transition-colors shadow-md">
            {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Camera className="w-4 h-4" />}
            <input type="file" accept="image/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handlePhotoUpload(f); }} />
          </label>
        </div>
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">Profile Photo</p>
          <p className="text-xs text-gray-500 mt-1">JPG or PNG, max 2MB. This appears on your CV.</p>
        </div>
      </div>

      {/* Basic */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field label="Full Name *" value={form.full_name as string} onChange={v => set('full_name', v)} placeholder="Your full name" />
        <Field label="Father's Name" value={form.father_name as string} onChange={v => set('father_name', v)} placeholder="Father's full name" />
        <Field label="Mother's Name" value={form.mother_name as string} onChange={v => set('mother_name', v)} placeholder="Mother's full name" />
        <Field label="Date of Birth" value={form.date_of_birth as string} onChange={v => set('date_of_birth', v)} type="date" />
        <Select label="Gender" value={form.gender as string} onChange={v => set('gender', v)} options={genders} />
        <Select label="Marital Status" value={form.marital_status as string} onChange={v => set('marital_status', v)} options={maritalStatuses} />
        <Field label="Nationality" value={form.nationality as string || 'Bangladeshi'} onChange={v => set('nationality', v)} placeholder="Bangladeshi" />
        <Field label="NID Number" value={form.nid_number as string} onChange={v => set('nid_number', v)} placeholder="10 or 17-digit NID" />
        <Select label="Religion" value={form.religion as string} onChange={v => set('religion', v)} options={religions} />
        <Select label="Blood Group" value={form.blood_group as string} onChange={v => set('blood_group', v)} options={bloodGroups} />
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Phone (BD)</Label>
          <div className="flex gap-2">
            <span className="flex items-center px-3 bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-600 shrink-0">+880</span>
            <Input value={form.phone as string || ''} onChange={e => set('phone', e.target.value)} placeholder="01XXXXXXXXX" className="focus-visible:ring-[#006A4E]" />
          </div>
        </div>
      </div>

      {/* Address */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Current Address</Label>
          <textarea
            value={form.current_address as string || ''}
            onChange={e => set('current_address', e.target.value)}
            rows={3}
            placeholder="Village/Road, Thana, District"
            className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E] resize-none"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Permanent Address</Label>
          <textarea
            value={form.permanent_address as string || ''}
            onChange={e => set('permanent_address', e.target.value)}
            rows={3}
            placeholder="Village/Road, Thana, District"
            className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E] resize-none"
          />
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving} className={`gap-2 ${saved ? 'bg-green-600 hover:bg-green-700' : 'bg-[#006A4E] hover:bg-[#005040]'} text-white border-0`}>
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        {saved ? 'Saved!' : 'Save Personal Info'}
      </Button>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</Label>
      <Input type={type} value={value || ''} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="focus-visible:ring-[#006A4E]" />
    </div>
  );
}

function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">{label}</Label>
      <select value={value || ''} onChange={e => onChange(e.target.value)} className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
        <option value="">Select...</option>
        {options.map(o => <option key={o} value={o}>{o}</option>)}
      </select>
    </div>
  );
}
