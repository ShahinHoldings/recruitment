'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { Skill, Language } from './types';
import { Plus, Trash2, Loader2, Zap, Globe } from 'lucide-react';

interface Props {
  userId: string;
  skills: Skill[];
  languages: Language[];
  onSkillsChange: (s: Skill[]) => void;
  onLanguagesChange: (l: Language[]) => void;
}

const SKILL_LEVELS = ['Beginner', 'Intermediate', 'Expert'];
const LANG_LEVELS = ['Basic', 'Conversational', 'Fluent', 'Native'];

const skillColors: Record<string, string> = {
  Beginner: 'bg-yellow-100 text-yellow-700',
  Intermediate: 'bg-blue-100 text-blue-700',
  Expert: 'bg-[#006A4E]/10 text-[#006A4E]',
};
const langColors: Record<string, string> = {
  Basic: 'bg-gray-100 text-gray-600',
  Conversational: 'bg-yellow-100 text-yellow-700',
  Fluent: 'bg-blue-100 text-blue-700',
  Native: 'bg-[#006A4E]/10 text-[#006A4E]',
};

export default function SkillsSection({ userId, skills, languages, onSkillsChange, onLanguagesChange }: Props) {
  const [newSkill, setNewSkill] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Intermediate');
  const [newLang, setNewLang] = useState('');
  const [newLangLevel, setNewLangLevel] = useState('Fluent');
  const [savingSkill, setSavingSkill] = useState(false);
  const [savingLang, setSavingLang] = useState(false);

  const addSkill = async () => {
    if (!newSkill.trim()) return;
    setSavingSkill(true);
    const { data, error } = await supabase.from('cv_skills').insert({ user_id: userId, skill_name: newSkill.trim(), proficiency: newSkillLevel, sort_order: skills.length }).select().single();
    setSavingSkill(false);
    if (!error && data) { onSkillsChange([...skills, data as Skill]); setNewSkill(''); }
  };

  const removeSkill = async (id: string) => {
    await supabase.from('cv_skills').delete().eq('id', id);
    onSkillsChange(skills.filter(s => s.id !== id));
  };

  const addLang = async () => {
    if (!newLang.trim()) return;
    setSavingLang(true);
    const { data, error } = await supabase.from('cv_languages').insert({ user_id: userId, language: newLang.trim(), proficiency: newLangLevel, sort_order: languages.length }).select().single();
    setSavingLang(false);
    if (!error && data) { onLanguagesChange([...languages, data as Language]); setNewLang(''); }
  };

  const removeLang = async (id: string) => {
    await supabase.from('cv_languages').delete().eq('id', id);
    onLanguagesChange(languages.filter(l => l.id !== id));
  };

  return (
    <div className="space-y-8">
      {/* Skills */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Zap className="w-5 h-5 text-[#006A4E]" />
          <h3 className="font-bold text-gray-900 dark:text-white">Skills</h3>
        </div>

        <div className="flex flex-wrap gap-2 mb-4 min-h-[40px]">
          {skills.map(s => (
            <div key={s.id} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium ${skillColors[s.proficiency] || skillColors.Intermediate}`}>
              {s.skill_name}
              <span className="opacity-60 text-xs">({s.proficiency})</span>
              <button onClick={() => removeSkill(s.id)} className="ml-1 hover:opacity-75">×</button>
            </div>
          ))}
          {skills.length === 0 && <p className="text-sm text-gray-400 italic">No skills added yet</p>}
        </div>

        <div className="flex gap-2">
          <Input
            value={newSkill}
            onChange={e => setNewSkill(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill(); } }}
            placeholder="e.g., Microsoft Office"
            className="flex-1 focus-visible:ring-[#006A4E]"
          />
          <select value={newSkillLevel} onChange={e => setNewSkillLevel(e.target.value)} className="border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
            {SKILL_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <Button onClick={addSkill} disabled={savingSkill || !newSkill.trim()} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-1.5 shrink-0">
            {savingSkill ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add
          </Button>
        </div>
      </div>

      <div className="border-t border-gray-100 dark:border-gray-800" />

      {/* Languages */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Globe className="w-5 h-5 text-[#006A4E]" />
          <h3 className="font-bold text-gray-900 dark:text-white">Languages</h3>
        </div>

        <div className="space-y-2 mb-4">
          {languages.map(l => (
            <div key={l.id} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              <div className="flex items-center gap-3">
                <span className="font-medium text-gray-900 dark:text-white text-sm">{l.language}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${langColors[l.proficiency] || langColors.Fluent}`}>{l.proficiency}</span>
              </div>
              <button onClick={() => removeLang(l.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
          {languages.length === 0 && <p className="text-sm text-gray-400 italic py-2">No languages added yet</p>}
        </div>

        <div className="flex gap-2">
          <Input
            value={newLang}
            onChange={e => setNewLang(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addLang(); } }}
            placeholder="e.g., Bengali"
            className="flex-1 focus-visible:ring-[#006A4E]"
          />
          <select value={newLangLevel} onChange={e => setNewLangLevel(e.target.value)} className="border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]">
            {LANG_LEVELS.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
          <Button onClick={addLang} disabled={savingLang || !newLang.trim()} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-1.5 shrink-0">
            {savingLang ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
            Add
          </Button>
        </div>
      </div>
    </div>
  );
}
