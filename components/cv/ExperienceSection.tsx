'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { WorkExperience } from './types';
import { Plus, Trash2, Pencil, Check, X, Loader2, Briefcase } from 'lucide-react';

interface Props {
  userId: string;
  items: WorkExperience[];
  onChange: (items: WorkExperience[]) => void;
}

const empty = (): Omit<WorkExperience, 'id' | 'sort_order'> => ({
  job_title: '', company_name: '', department: '', location: '',
  start_date: '', end_date: '', currently_working: false, responsibilities: '',
});

export default function ExperienceSection({ userId, items, onChange }: Props) {
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Omit<WorkExperience, 'id' | 'sort_order'> | null>(null);
  const [adding, setAdding] = useState(false);
  const [newForm, setNewForm] = useState(empty());
  const [saving, setSaving] = useState(false);

  const setE = (key: string, val: unknown) => setEditForm(f => f ? { ...f, [key]: val } : f);
  const setN = (key: string, val: unknown) => setNewForm(f => ({ ...f, [key]: val }));

  const handleAdd = async () => {
    if (!newForm.job_title || !newForm.company_name) return;
    setSaving(true);
    const { data, error } = await supabase.from('cv_work_experience').insert({ user_id: userId, ...newForm, sort_order: items.length }).select().single();
    setSaving(false);
    if (!error && data) { onChange([...items, data as WorkExperience]); setNewForm(empty()); setAdding(false); }
  };

  const handleSaveEdit = async () => {
    if (!editId || !editForm) return;
    setSaving(true);
    await supabase.from('cv_work_experience').update(editForm).eq('id', editId);
    setSaving(false);
    onChange(items.map(i => i.id === editId ? { ...i, ...editForm } : i));
    setEditId(null); setEditForm(null);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('cv_work_experience').delete().eq('id', id);
    onChange(items.filter(i => i.id !== id));
  };

  const handleEdit = (item: WorkExperience) => {
    setEditId(item.id);
    setEditForm({ job_title: item.job_title, company_name: item.company_name, department: item.department, location: item.location, start_date: item.start_date, end_date: item.end_date, currently_working: item.currently_working, responsibilities: item.responsibilities });
  };

  return (
    <div className="space-y-4">
      {items.length === 0 && !adding && (
        <div className="text-center py-10 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
          <Briefcase className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 text-sm mb-4">No work experience added yet</p>
          <Button size="sm" onClick={() => setAdding(true)} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2"><Plus className="w-4 h-4" /> Add Experience</Button>
        </div>
      )}

      {items.map(item => (
        <div key={item.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          {editId === item.id && editForm ? (
            <div className="space-y-3">
              <ExpForm form={editForm} setF={setE} />
              <div className="flex gap-2 pt-1">
                <Button size="sm" onClick={handleSaveEdit} disabled={saving} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-1.5">
                  {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setEditId(null); setEditForm(null); }}><X className="w-3 h-3" /></Button>
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="font-semibold text-gray-900 dark:text-white">{item.job_title}</p>
                  {item.currently_working && <span className="text-xs bg-[#006A4E]/10 text-[#006A4E] px-2 py-0.5 rounded-full font-medium">Current</span>}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">{item.company_name}{item.department ? ` — ${item.department}` : ''}</p>
                <div className="flex flex-wrap gap-3 mt-1">
                  {item.location && <span className="text-xs text-gray-500">{item.location}</span>}
                  {item.start_date && <span className="text-xs text-gray-500">{item.start_date} — {item.currently_working ? 'Present' : item.end_date}</span>}
                </div>
                {item.responsibilities && <p className="text-xs text-gray-500 mt-2 line-clamp-2">{item.responsibilities}</p>}
              </div>
              <div className="flex gap-1 shrink-0">
                <Button size="sm" variant="ghost" onClick={() => handleEdit(item)} className="text-gray-400 hover:text-[#006A4E] h-8 w-8 p-0"><Pencil className="w-3.5 h-3.5" /></Button>
                <Button size="sm" variant="ghost" onClick={() => handleDelete(item.id)} className="text-gray-400 hover:text-red-500 h-8 w-8 p-0"><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </div>
          )}
        </div>
      ))}

      {adding ? (
        <div className="bg-[#006A4E]/5 rounded-xl border border-[#006A4E]/20 p-4 space-y-3">
          <p className="font-semibold text-[#006A4E] text-sm">New Work Experience</p>
          <ExpForm form={newForm} setF={setN} />
          <div className="flex gap-2 pt-1">
            <Button size="sm" onClick={handleAdd} disabled={saving || !newForm.job_title || !newForm.company_name} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-1.5">
              {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />} Add
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setAdding(false); setNewForm(empty()); }}><X className="w-3 h-3 mr-1" /> Cancel</Button>
          </div>
        </div>
      ) : items.length > 0 && (
        <Button size="sm" onClick={() => setAdding(true)} variant="outline" className="gap-2 border-[#006A4E] text-[#006A4E] hover:bg-[#006A4E]/5">
          <Plus className="w-4 h-4" /> Add Another Experience
        </Button>
      )}
    </div>
  );
}

function ExpForm({ form, setF }: { form: Omit<WorkExperience, 'id' | 'sort_order'>; setF: (k: string, v: unknown) => void }) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <F label="Job Title *" value={form.job_title} onChange={v => setF('job_title', v)} placeholder="e.g., Software Engineer" />
        <F label="Company Name *" value={form.company_name} onChange={v => setF('company_name', v)} placeholder="Company Ltd." />
        <F label="Department" value={form.department || ''} onChange={v => setF('department', v)} placeholder="e.g., IT Department" />
        <F label="Location" value={form.location || ''} onChange={v => setF('location', v)} placeholder="e.g., Dhaka, Bangladesh" />
        <F label="Start Date" value={form.start_date || ''} onChange={v => setF('start_date', v)} placeholder="e.g., Jan 2022" />
        {!form.currently_working && <F label="End Date" value={form.end_date || ''} onChange={v => setF('end_date', v)} placeholder="e.g., Dec 2023" />}
      </div>
      <label className="flex items-center gap-2 cursor-pointer">
        <input type="checkbox" checked={form.currently_working} onChange={e => setF('currently_working', e.target.checked)} className="w-4 h-4 accent-[#006A4E]" />
        <span className="text-sm text-gray-700 dark:text-gray-300">Currently working here</span>
      </label>
      <div className="space-y-1">
        <Label className="text-xs">Key Responsibilities</Label>
        <textarea value={form.responsibilities || ''} onChange={e => setF('responsibilities', e.target.value)} rows={3} placeholder="Describe your main responsibilities and achievements..." className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2.5 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E] resize-none" />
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
