'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Education } from './types';
import { Plus, Trash2, Pencil, Check, X, Loader2, GraduationCap } from 'lucide-react';

interface Props {
  userId: string;
  items: Education[];
  onChange: (items: Education[]) => void;
}

const degrees = ["SSC", "HSC", "Diploma", "B.Sc", "B.A", "B.Com", "B.B.A", "M.Sc", "M.A", "M.Com", "MBA", "LLB", "MBBS", "PhD", "Other"];

const emptyEntry = (): Omit<Education, 'id' | 'sort_order'> => ({
  degree: '', institution: '', board_university: '', result: '', passing_year: '', duration: '',
});

export default function EducationSection({ userId, items, onChange }: Props) {
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Omit<Education, 'id' | 'sort_order'> | null>(null);
  const [adding, setAdding] = useState(false);
  const [newForm, setNewForm] = useState(emptyEntry());
  const [saving, setSaving] = useState(false);

  const setF = (key: string, val: string) => setEditForm(f => f ? { ...f, [key]: val } : f);
  const setN = (key: string, val: string) => setNewForm(f => ({ ...f, [key]: val }));

  const handleAdd = async () => {
    if (!newForm.degree || !newForm.institution) return;
    setSaving(true);
    const { data, error } = await supabase.from('cv_education').insert({ user_id: userId, ...newForm, sort_order: items.length }).select().single();
    setSaving(false);
    if (!error && data) { onChange([...items, data as Education]); setNewForm(emptyEntry()); setAdding(false); }
  };

  const handleEdit = (item: Education) => { setEditId(item.id); setEditForm({ degree: item.degree, institution: item.institution, board_university: item.board_university, result: item.result, passing_year: item.passing_year, duration: item.duration }); };

  const handleSaveEdit = async () => {
    if (!editId || !editForm) return;
    setSaving(true);
    const { error } = await supabase.from('cv_education').update(editForm).eq('id', editId);
    setSaving(false);
    if (!error) { onChange(items.map(i => i.id === editId ? { ...i, ...editForm } : i)); setEditId(null); setEditForm(null); }
  };

  const handleDelete = async (id: string) => {
    await supabase.from('cv_education').delete().eq('id', id);
    onChange(items.filter(i => i.id !== id));
  };

  return (
    <div className="space-y-4">
      {items.length === 0 && !adding && (
        <div className="text-center py-10 rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700">
          <GraduationCap className="w-10 h-10 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 text-sm mb-4">No education entries yet</p>
          <Button size="sm" onClick={() => setAdding(true)} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2"><Plus className="w-4 h-4" /> Add Education</Button>
        </div>
      )}

      {items.map(item => (
        <div key={item.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4">
          {editId === item.id && editForm ? (
            <div className="space-y-3">
              <EduForm form={editForm} setF={setF} />
              <div className="flex gap-2 pt-1">
                <Button size="sm" onClick={handleSaveEdit} disabled={saving} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-1.5">
                  {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />} Save
                </Button>
                <Button size="sm" variant="outline" onClick={() => { setEditId(null); setEditForm(null); }}><X className="w-3 h-3" /></Button>
              </div>
            </div>
          ) : (
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-semibold text-gray-900 dark:text-white">{item.degree}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">{item.institution}</p>
                <div className="flex flex-wrap gap-3 mt-1.5">
                  {item.board_university && <span className="text-xs text-gray-500">{item.board_university}</span>}
                  {item.result && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">GPA/Result: {item.result}</span>}
                  {item.passing_year && <span className="text-xs text-gray-500">Year: {item.passing_year}</span>}
                  {item.duration && <span className="text-xs text-gray-500">Duration: {item.duration}</span>}
                </div>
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
          <p className="font-semibold text-[#006A4E] text-sm">New Education Entry</p>
          <EduForm form={newForm} setF={setN} />
          <div className="flex gap-2 pt-1">
            <Button size="sm" onClick={handleAdd} disabled={saving || !newForm.degree || !newForm.institution} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-1.5">
              {saving ? <Loader2 className="w-3 h-3 animate-spin" /> : <Plus className="w-3 h-3" />} Add
            </Button>
            <Button size="sm" variant="outline" onClick={() => { setAdding(false); setNewForm(emptyEntry()); }}><X className="w-3 h-3 mr-1" /> Cancel</Button>
          </div>
        </div>
      ) : items.length > 0 && (
        <Button size="sm" onClick={() => setAdding(true)} variant="outline" className="gap-2 border-[#006A4E] text-[#006A4E] hover:bg-[#006A4E]/5">
          <Plus className="w-4 h-4" /> Add Another Education
        </Button>
      )}
    </div>
  );
}

function EduForm({ form, setF }: { form: Omit<Education, 'id' | 'sort_order'>; setF: (k: string, v: string) => void }) {
  const degrees = ["SSC", "HSC", "Diploma", "B.Sc", "B.A", "B.Com", "B.B.A", "M.Sc", "M.A", "MBA", "LLB", "MBBS", "PhD", "Other"];
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <div className="space-y-1">
        <Label className="text-xs">Degree *</Label>
        <select value={form.degree} onChange={e => setF('degree', e.target.value)} className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-2 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
          <option value="">Select degree</option>
          {degrees.map(d => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Institution *</Label>
        <Input value={form.institution} onChange={e => setF('institution', e.target.value)} placeholder="School/College/University" className="text-sm focus-visible:ring-[#006A4E] h-9" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Board / University</Label>
        <Input value={form.board_university || ''} onChange={e => setF('board_university', e.target.value)} placeholder="e.g., Dhaka Board" className="text-sm focus-visible:ring-[#006A4E] h-9" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Result / GPA</Label>
        <Input value={form.result || ''} onChange={e => setF('result', e.target.value)} placeholder="e.g., GPA 4.50 / Division" className="text-sm focus-visible:ring-[#006A4E] h-9" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Passing Year</Label>
        <Input value={form.passing_year || ''} onChange={e => setF('passing_year', e.target.value)} placeholder="e.g., 2020" className="text-sm focus-visible:ring-[#006A4E] h-9" />
      </div>
      <div className="space-y-1">
        <Label className="text-xs">Duration</Label>
        <Input value={form.duration || ''} onChange={e => setF('duration', e.target.value)} placeholder="e.g., 2 years" className="text-sm focus-visible:ring-[#006A4E] h-9" />
      </div>
    </div>
  );
}
