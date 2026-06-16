'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Save, Loader2, Settings, Globe, Phone, Mail, Bell, ToggleRight } from 'lucide-react';

interface Setting {
  key: string;
  value: string;
  label: string;
  updated_at?: string;
}

const SETTING_GROUPS: Record<string, string> = {
  general: 'General',
  contact: 'Contact Info',
  features: 'Features',
  other: 'Other',
};

function categorizeKey(key: string): string {
  const lowerKey = key.toLowerCase();

  // Features: sms, alert, maintenance, registration, cv_bank, free_
  if (
    lowerKey.includes('sms') ||
    lowerKey.includes('alert') ||
    lowerKey.includes('maintenance') ||
    lowerKey.includes('registration') ||
    lowerKey.includes('cv_bank') ||
    lowerKey.includes('free_')
  ) {
    return 'features';
  }

  // Contact: email, contact, phone
  if (lowerKey.includes('email') || lowerKey.includes('contact') || lowerKey.includes('phone')) {
    return 'contact';
  }

  // General: site_, jobs_, featured_
  if (lowerKey.startsWith('site_') || lowerKey.startsWith('jobs_') || lowerKey.startsWith('featured_')) {
    return 'general';
  }

  return 'other';
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [activeGroup, setActiveGroup] = useState('general');
  const [quickActionStates, setQuickActionStates] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const fetchSettings = async () => {
      const { data } = await supabase.from('site_settings').select('*');
      setSettings(data || []);

      // Initialize quick action states
      const states: Record<string, boolean> = {};
      if (data) {
        const registrationEnabledSetting = data.find(s => s.key === 'free_job_posting' || s.key === 'registration_enabled');
        const maintenanceModeSetting = data.find(s => s.key === 'maintenance_mode');
        const cvBankSetting = data.find(s => s.key === 'cv_bank_enabled');

        states['registrationEnabled'] = registrationEnabledSetting?.value === 'true';
        states['maintenanceMode'] = maintenanceModeSetting?.value === 'true';
        states['cvBankEnabled'] = cvBankSetting?.value === 'true';
      }
      setQuickActionStates(states);
      setLoading(false);
    };

    fetchSettings();
  }, []);

  const updateValue = (key: string, value: string) => {
    setSettings(prev => prev.map(s => s.key === key ? { ...s, value } : s));
  };

  const toggleQuickAction = async (actionKey: string) => {
    let dbKey = '';
    if (actionKey === 'registrationEnabled') dbKey = 'free_job_posting';
    else if (actionKey === 'maintenanceMode') dbKey = 'maintenance_mode';
    else if (actionKey === 'cvBankEnabled') dbKey = 'cv_bank_enabled';

    if (!dbKey) return;

    const newValue = !quickActionStates[actionKey];
    setQuickActionStates(prev => ({ ...prev, [actionKey]: newValue }));

    await supabase
      .from('site_settings')
      .update({ value: newValue ? 'true' : 'false' })
      .eq('key', dbKey);
  };

  const saveSettings = async () => {
    setSaving(true);
    setSaved(false);
    for (const s of settings) {
      await supabase.from('site_settings').upsert({ key: s.key, value: s.value }, { onConflict: 'key' });
    }
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const grouped = settings.reduce<Record<string, Setting[]>>((acc, s) => {
    const cat = categorizeKey(s.key);
    acc[cat] = acc[cat] || [];
    acc[cat].push(s);
    return acc;
  }, {});

  const groups = Object.keys(grouped).sort();
  const currentGroup = grouped[activeGroup] || [];

  const groupIcons: Record<string, React.ReactNode> = {
    general: <Globe className="w-4 h-4" />,
    contact: <Phone className="w-4 h-4" />,
    features: <Settings className="w-4 h-4" />,
    other: <Mail className="w-4 h-4" />,
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Site Settings</h1>
          <p className="text-gray-500 text-sm mt-1">Configure your recruitment portal</p>
        </div>
        <Button onClick={saveSettings} disabled={saving || loading} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 min-w-32">
          {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : saved ? '✓ Saved!' : <><Save className="w-4 h-4" /> Save Changes</>}
        </Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-[#006A4E] border-t-transparent rounded-full animate-spin" /></div>
      ) : settings.length === 0 ? (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
          <Settings className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No settings configured</p>
          <p className="text-sm text-gray-400 mt-1">Settings are seeded from the database migration.</p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex gap-6 flex-col lg:flex-row">
            {/* Sidebar tabs */}
            <div className="lg:w-48 shrink-0">
              <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-2 flex lg:flex-col gap-1 overflow-x-auto">
                {groups.map(group => (
                  <button
                    key={group}
                    onClick={() => setActiveGroup(group)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-all whitespace-nowrap ${
                      activeGroup === group ? 'bg-[#006A4E] text-white' : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
                    }`}
                  >
                    {groupIcons[group] || <Settings className="w-4 h-4" />}
                    {SETTING_GROUPS[group] || group.charAt(0).toUpperCase() + group.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {/* Settings panel */}
            <div className="flex-1 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
              <h2 className="font-bold text-gray-800 dark:text-white text-lg mb-5">
                {SETTING_GROUPS[activeGroup] || activeGroup} Settings
              </h2>
              {currentGroup.length === 0 ? (
                <p className="text-gray-400 text-sm">No settings in this category.</p>
              ) : (
                <div className="space-y-5">
                  {currentGroup.map(setting => (
                    <div key={setting.key} className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          {setting.label}
                        </label>
                        <span className="text-xs text-gray-400 font-mono">{setting.key}</span>
                      </div>
                      {setting.value === 'true' || setting.value === 'false' ? (
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => updateValue(setting.key, setting.value === 'true' ? 'false' : 'true')}
                            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                              setting.value === 'true' ? 'bg-[#006A4E]' : 'bg-gray-200 dark:bg-gray-700'
                            }`}
                          >
                            <span className={`inline-block h-5 w-5 mt-0.5 rounded-full bg-white shadow transform transition-transform ${
                              setting.value === 'true' ? 'translate-x-5' : 'translate-x-0.5'
                            }`} />
                          </button>
                          <span className="text-sm text-gray-600 dark:text-gray-400">
                            {setting.value === 'true' ? 'Enabled' : 'Disabled'}
                          </span>
                        </div>
                      ) : (
                        <Input
                          value={setting.value || ''}
                          onChange={e => updateValue(setting.key, e.target.value)}
                          className="focus-visible:ring-[#006A4E]"
                          placeholder={`Enter value...`}
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <h2 className="font-bold text-gray-800 dark:text-white text-lg mb-4 flex items-center gap-2">
              <ToggleRight className="w-5 h-5" />
              Quick Actions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Registration Enabled</p>
                  <p className="text-xs text-gray-500">Allow free job posting</p>
                </div>
                <button
                  onClick={() => toggleQuickAction('registrationEnabled')}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                    quickActionStates['registrationEnabled'] ? 'bg-[#006A4E]' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                >
                  <span className={`inline-block h-5 w-5 mt-0.5 rounded-full bg-white shadow transform transition-transform ${
                    quickActionStates['registrationEnabled'] ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">Maintenance Mode</p>
                  <p className="text-xs text-gray-500">Temporarily disable portal</p>
                </div>
                <button
                  onClick={() => toggleQuickAction('maintenanceMode')}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                    quickActionStates['maintenanceMode'] ? 'bg-[#006A4E]' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                >
                  <span className={`inline-block h-5 w-5 mt-0.5 rounded-full bg-white shadow transform transition-transform ${
                    quickActionStates['maintenanceMode'] ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>

              <div className="flex items-center justify-between p-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800">
                <div>
                  <p className="font-medium text-gray-900 dark:text-white">CV Bank Enabled</p>
                  <p className="text-xs text-gray-500">Allow CV repository access</p>
                </div>
                <button
                  onClick={() => toggleQuickAction('cvBankEnabled')}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full transition-colors ${
                    quickActionStates['cvBankEnabled'] ? 'bg-[#006A4E]' : 'bg-gray-200 dark:bg-gray-700'
                  }`}
                >
                  <span className={`inline-block h-5 w-5 mt-0.5 rounded-full bg-white shadow transform transition-transform ${
                    quickActionStates['cvBankEnabled'] ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
