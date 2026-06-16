'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Certification, Reference } from './types';
import { Plus, Trash2, Pencil, Check, X, Loader2, Award, Users } from 'lucide-react';

interface Props {
  userId: string;
  certifications: Certification[];
  references: Reference[];
  onCertsChange: (c: Certification[]) => void;
  onRefsChange: (r: Reference[]) => void;
}

export default function CertRefSection({ userId, certifications, references, onCertsChange, onRefsChange }: Props) {
  const [addingCert, setAddingCert] = useState(false);
  const [newCert, setNewCert] = useState({ course_name: '', institute: '', year: '', duration: '' });
  const [addingRef, setAddingRef] = useState(false);
  const [newRef, setNewRef] = useState({ ref_name: '', designation: '', company: '', phone: '', email: '' });
  const [saving, setSaving] = useState(false);

  const addCert = async () => {
    if (!newCert.course_name) return;
    setSaving(true);
    const { data, error } = await supabase.from('cv_certifications').insert({ user_id: userId, ...newCert, sort_order: certifications.length }).select().single();
    setSaving(false);
    if (!error && data) { onCertsChange([...certifications, data as Certification]); setNewCert({ course_name: '', institute: '', year: '', duration: '' }); setAddingCert(false); }
  };

  const deleteCert = async (id: string) => {
    await supabase.from('cv_certifications').delete().eq('id', id);
    onCertsChange(certifications.filter(c => c.id !== id));
  };

  const addRef = async () => {
    if (!newRef.ref_name) return;
    setSaving(true);
    const { data, error } = await supabase.from('cv_references').insert({ user_id: userId, ...newRef, sort_order: references.length }).select().single();
    setSaving(false);
    if (!error && data) { onRefsChange([...references, data as Reference]); setNewRef({ ref_name: '', designation: '', company: '', phone: '', email: '' }); setAddingRef(false); }
  };

  const deleteRef = async (id: string) => {
    await supabase.from('cv_references').delete().eq('id', id);
    onRefsChange(references.filter(r => r.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Certifications */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Award className="w-5 h-5 text-[#006A4E]" />
          <h3 className="font-bold text-gray-900 dark:text-white">Certifications & Training</h3>
        </div>

        <div className="space-y-3 mb-3">
          {certifications.map(c => (
            <div key={c.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div>
                <p className="font-semibold text-sm text-gray-900 dark:text-white">{c.course_name}</p>
                <div className="flex gap-3 mt-0.5">
                  {c.institute && <span className="text-xs text-gray-500">{c.institute}</span>}
                  {c.year && <span className="text-xs text-gray-500">{c.year}</span>}
                  {c.duration && <span className="text-xs text-gray-500">{c.duration}</span>}
                </div>
              </div>
              <button onClick={() => deleteCert(c.id)} className="text-gray-400 hover:text-red-500 transition-colors ml-3">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {certifications.length === 0 && !addingCert && (
            <p className="text-sm text-gray-400 italic py-2">No certifications added yet</p>
          )}
        </div>

        {addingCert ? (
          <div className="bg-[#006A4E]/5 rounded-xl border border-[#006A4E]/20 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <F label="Course Name *" value={newCert.course_name} onChange={v => setNewCert(f => ({ ...f, course_name: v }))} placeholder="Certificate name" />
              <F label="Institute" value={newCert.institute} onChange={v => setNewCert(f => ({ ...f, institute: v }))} placeholder="Issuing institute" />
              <F label="Year" value={newCert.year} onChange={v => setNewCert(f => ({ ...f, year: v }))} placeholder="e.g., 2023" />
              <F label="Duration" value={newCert.duration} onChange={v => setNewCert(f => ({ ...f, duration: v }))} placeholder="e.g., 3 months" />
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={addCert} disabled={saving || !newCert.course_name} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-1.5">
                {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />} Add
              </Button>
              <Button size="sm" variant="outline" onClick={() => setAddingCert(false)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
            </div>
          </div>
        ) : (
          <Button size="sm" onClick={() => setAddingCert(true)} variant="outline" className="gap-2 border-[#006A4E] text-[#006A4E] hover:bg-[#006A4E]/5">
            <Plus className="w-4 h-4" /> Add Certification
          </Button>
        )}
      </div>

      <div className="border-t border-gray-100 dark:border-gray-800" />

      {/* References */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Users className="w-5 h-5 text-[#006A4E]" />
          <h3 className="font-bold text-gray-900 dark:text-white">References</h3>
        </div>
        <p className="text-xs text-gray-500 mb-4">Add at least 2 professional references</p>

        <div className="space-y-3 mb-3">
          {references.map(r => (
            <div key={r.id} className="flex items-start justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div>
                <p className="font-semibold text-sm text-gray-900 dark:text-white">{r.ref_name}</p>
                {r.designation && <p className="text-xs text-gray-600 dark:text-gray-400">{r.designation}{r.company ? `, ${r.company}` : ''}</p>}
                <div className="flex gap-3 mt-1">
                  {r.phone && <span className="text-xs text-gray-500">+880{r.phone}</span>}
                  {r.email && <span className="text-xs text-gray-500">{r.email}</span>}
                </div>
              </div>
              <button onClick={() => deleteRef(r.id)} className="text-gray-400 hover:text-red-500 transition-colors ml-3 mt-0.5">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {references.length === 0 && !addingRef && (
            <p className="text-sm text-gray-400 italic py-2">No references added yet</p>
          )}
        </div>

        {addingRef ? (
          <div className="bg-[#006A4E]/5 rounded-xl border border-[#006A4E]/20 p-4 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <F label="Full Name *" value={newRef.ref_name} onChange={v => setNewRef(f => ({ ...f, ref_name: v }))} placeholder="Referee name" />
              <F label="Designation" value={newRef.designation} onChange={v => setNewRef(f => ({ ...f, designation: v }))} placeholder="e.g., Manager" />
              <F label="Organization" value={newRef.company} onChange={v => setNewRef(f => ({ ...f, company: v }))} placeholder="Company name" />
              <F label="Phone (+880)" value={newRef.phone} onChange={v => setNewRef(f => ({ ...f, phone: v }))} placeholder="01XXXXXXXXX" />
              <F label="Email" value={newRef.email} onChange={v => setNewRef(f => ({ ...f, email: v }))} placeholder="email@example.com" />
            </div>
            <div className="flex gap-2">
              <Button size="sm" onClick={addRef} disabled={saving || !newRef.ref_name} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-1.5">
                {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />} Add
              </Button>
              <Button size="sm" variant="outline" onClick={() => setAddingRef(false)}><X className="w-3 h-3 mr-1" /> Cancel</Button>
            </div>
          </div>
        ) : (
          <Button size="sm" onClick={() => setAddingRef(true)} variant="outline" className="gap-2 border-[#006A4E] text-[#006A4E] hover:bg-[#006A4E]/5">
            <Plus className="w-4 h-4" /> Add Reference
          </Button>
        )}
      </div>
    </div>
  );
}

function F({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <div className="space-y-1">
      <Label className="text-xs">{label}</Label>
      <Input value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} className="text-sm focus-visible:ring-[#006A4E] h-9" />
    </div>
  );
}
