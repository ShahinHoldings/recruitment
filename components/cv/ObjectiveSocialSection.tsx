'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Loader2, Target, Link2 } from 'lucide-react';

interface Props {
  profile: Record<string, unknown>;
  userId: string;
  onSaved: (updated: Record<string, unknown>) => void;
}

export default function ObjectiveSocialSection({ profile, userId, onSaved }: Props) {
  const [objective, setObjective] = useState((profile.career_objective as string) || '');
  const [linkedin, setLinkedin] = useState((profile.linkedin_url as string) || '');
  const [github, setGithub] = useState((profile.github_url as string) || '');
  const [portfolio, setPortfolio] = useState((profile.portfolio_url as string) || '');
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    const updates = { career_objective: objective, linkedin_url: linkedin, github_url: github, portfolio_url: portfolio };
    const { error } = await supabase.from('profiles').update(updates).eq('id', userId);
    setSaving(false);
    if (!error) { onSaved({ ...profile, ...updates }); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  };

  return (
    <div className="space-y-8">
      {/* Career Objective */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Target className="w-5 h-5 text-[#006A4E]" />
          <h3 className="font-bold text-gray-900 dark:text-white">Career Objective</h3>
        </div>
        <div className="space-y-2">
          <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Summary / Objective Statement
          </Label>
          <textarea
            value={objective}
            onChange={e => setObjective(e.target.value)}
            rows={5}
            maxLength={600}
            placeholder="Write a brief professional summary. Example: Motivated software engineer with 3+ years of experience in web development, seeking a challenging role at a forward-thinking organization..."
            className="w-full border border-gray-200 dark:border-gray-700 rounded-lg p-3 bg-transparent text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E] resize-none"
          />
          <p className="text-xs text-gray-400 text-right">{objective.length}/600 characters</p>
        </div>
      </div>

      <div className="border-t border-gray-100 dark:border-gray-800" />

      {/* Social Links */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <Link2 className="w-5 h-5 text-[#006A4E]" />
          <h3 className="font-bold text-gray-900 dark:text-white">Social & Portfolio Links</h3>
        </div>
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">LinkedIn Profile URL</Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 shrink-0">linkedin.com/in/</span>
              <Input value={linkedin.replace('https://www.linkedin.com/in/', '').replace('https://linkedin.com/in/', '')} onChange={e => setLinkedin(e.target.value ? `https://linkedin.com/in/${e.target.value}` : '')} placeholder="your-profile" className="focus-visible:ring-[#006A4E]" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">GitHub Profile URL</Label>
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400 shrink-0">github.com/</span>
              <Input value={github.replace('https://github.com/', '')} onChange={e => setGithub(e.target.value ? `https://github.com/${e.target.value}` : '')} placeholder="username" className="focus-visible:ring-[#006A4E]" />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-medium text-gray-700 dark:text-gray-300">Portfolio Website</Label>
            <Input value={portfolio} onChange={e => setPortfolio(e.target.value)} placeholder="https://yourportfolio.com" className="focus-visible:ring-[#006A4E]" />
          </div>
        </div>
      </div>

      <Button onClick={handleSave} disabled={saving} className={`gap-2 ${saved ? 'bg-green-600 hover:bg-green-700' : 'bg-[#006A4E] hover:bg-[#005040]'} text-white border-0`}>
        {saving && <Loader2 className="w-4 h-4 animate-spin" />}
        {saved ? 'Saved!' : 'Save Objective & Links'}
      </Button>
    </div>
  );
}
