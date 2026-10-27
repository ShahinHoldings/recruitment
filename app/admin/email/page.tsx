'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAdmin } from '@/lib/adminAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import EmailEditor from '@/components/admin/EmailEditor';
import { sanitizeHtml } from '@/lib/sanitize';
import {
  Mail, Send, Users, Loader2, Trash2, Eye, CheckCircle, XCircle,
  Clock, ArrowLeft, Plus, Search, Settings, Layout, RefreshCw,
  Save, AlertCircle, Building2, Palette, Zap,
} from 'lucide-react';

interface Campaign {
  id: string;
  subject: string;
  body_html: string;
  audience: string;
  status: string;
  recipient_count: number;
  sent_count: number;
  failed_count: number;
  created_at: string;
  sent_at: string | null;
  from_name: string | null;
  from_email: string | null;
  template_id: string | null;
  preheader_text: string | null;
  logo_url: string | null;
  footer_address: string | null;
  footer_company: string | null;
  footer_website: string | null;
}

interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  account_type: string;
  subscribed: boolean;
  created_at: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  description: string | null;
  body_html: string;
  category: string;
}

interface EmailSettings {
  provider: string;
  api_key: string;
  from_email: string;
  from_name: string;
  reply_to: string | null;
  logo_url: string | null;
  company_name: string;
  company_address: string | null;
  company_website: string;
  company_phone: string | null;
  primary_color: string;
}

type Tab = 'compose' | 'campaigns' | 'subscribers' | 'templates' | 'settings';

const DEFAULT_SETTINGS: EmailSettings = {
  provider: 'resend',
  api_key: '',
  from_email: 'noreply@recruitment.bd',
  from_name: 'recruitment.bd',
  reply_to: '',
  logo_url: '',
  company_name: 'recruitment.bd',
  company_address: '',
  company_website: 'https://recruitment.bd',
  company_phone: '',
  primary_color: '#006A4E',
};

export default function AdminEmailPage() {
  const { admin } = useAdmin();
  const [tab, setTab] = useState<Tab>('compose');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [settings, setSettings] = useState<EmailSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [subscriberFilter, setSubscriberFilter] = useState<'all' | 'jobseeker' | 'employer'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [subscriberCount, setSubscriberCount] = useState({ all: 0, jobseeker: 0, employer: 0 });
  const [syncing, setSyncing] = useState(false);

  // Compose form state
  const [subject, setSubject] = useState('');
  const [bodyHtml, setBodyHtml] = useState('');
  const [audience, setAudience] = useState<'all' | 'jobseeker' | 'employer'>('all');
  const [preheader, setPreheader] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ success: boolean; message: string } | null>(null);

  // Settings form
  const [settingsForm, setSettingsForm] = useState<EmailSettings>(DEFAULT_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsSaved, setSettingsSaved] = useState(false);

  // Template form
  const [showTemplateForm, setShowTemplateForm] = useState(false);
  const [templateName, setTemplateName] = useState('');
  const [templateDesc, setTemplateDesc] = useState('');
  const [templateCategory, setTemplateCategory] = useState<'newsletter' | 'promotion' | 'announcement' | 'general'>('general');
  const [templateHtml, setTemplateHtml] = useState('');
  const [savingTemplate, setSavingTemplate] = useState(false);

  // Detail view
  const [viewingCampaign, setViewingCampaign] = useState<Campaign | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [campRes, subRes, tmplRes, setRes] = await Promise.all([
      supabase.from('email_campaigns').select('*').order('created_at', { ascending: false }),
      supabase.from('email_subscribers').select('*').order('created_at', { ascending: false }),
      supabase.from('email_templates').select('*').order('created_at', { ascending: false }),
      supabase.from('email_settings').select('*').eq('id', 1).maybeSingle(),
    ]);
    setCampaigns(campRes.data || []);
    const subs = subRes.data || [];
    setSubscribers(subs);
    setSubscriberCount({
      all: subs.filter(s => s.subscribed).length,
      jobseeker: subs.filter(s => s.subscribed && s.account_type === 'jobseeker').length,
      employer: subs.filter(s => s.subscribed && s.account_type === 'employer').length,
    });
    setTemplates(tmplRes.data || []);
    if (setRes.data) {
      setSettings(setRes.data);
      setSettingsForm(setRes.data);
    }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  // Real-time subscription for campaigns and subscribers
  useEffect(() => {
    const campaignChannel = supabase
      .channel('email_campaigns_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'email_campaigns' }, () => fetchData())
      .subscribe();

    const subscriberChannel = supabase
      .channel('email_subscribers_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'email_subscribers' }, () => fetchData())
      .subscribe();

    return () => {
      supabase.removeChannel(campaignChannel);
      supabase.removeChannel(subscriberChannel);
    };
  }, [fetchData]);

  const handleSyncSubscribers = async () => {
    setSyncing(true);
    const { data: sessionData } = await supabase.auth.getSession();
    const accessToken = sessionData?.session?.access_token;
    const functionUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL || (supabase as any).supabaseUrl}/rest/v1/rpc/sync_jobseeker_subscribers`;
    await fetch(functionUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || (supabase as any).supabaseKey,
      },
    });
    setSyncing(false);
    fetchData();
  };

  const handleTemplateSelect = (templateId: string) => {
    setSelectedTemplate(templateId);
    if (templateId === 'blank') {
      setBodyHtml('');
      return;
    }
    const tmpl = templates.find(t => t.id === templateId);
    if (tmpl) {
      setBodyHtml(tmpl.body_html);
    }
  };

  const handleSendCampaign = async () => {
    if (!subject.trim() || !bodyHtml.trim()) {
      setSendResult({ success: false, message: 'Subject and body are required' });
      return;
    }

    setSending(true);
    setSendResult(null);

    try {
      const { data: campaignData, error: campError } = await supabase
        .from('email_campaigns')
        .insert({
          subject: subject.trim(),
          body_html: bodyHtml.trim(),
          audience,
          status: 'draft',
          created_by: admin?.user.id,
          template_id: selectedTemplate || 'blank',
          preheader_text: preheader.trim() || null,
          from_name: settings.from_name,
          from_email: settings.from_email,
          logo_url: settings.logo_url,
          footer_address: settings.company_address,
          footer_company: settings.company_name,
          footer_website: settings.company_website,
        })
        .select()
        .single();

      if (campError || !campaignData) throw new Error(campError?.message || 'Failed to create campaign');

      const functionUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL || (supabase as any).supabaseUrl}/functions/v1/send-email-campaign`;
      const { data: sessionData } = await supabase.auth.getSession();
      const accessToken = sessionData?.session?.access_token;

      const response = await fetch(functionUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
          apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || (supabase as any).supabaseKey,
        },
        body: JSON.stringify({ campaign_id: campaignData.id }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Request failed (${response.status})`);
      }

      const result = await response.json();
      setSendResult({
        success: true,
        message: `Campaign sent! ${result.sent_count || 0} delivered, ${result.failed_count || 0} failed out of ${result.recipient_count || 0} recipients.`,
      });
      setSubject('');
      setBodyHtml('');
      setPreheader('');
      setSelectedTemplate('');
      fetchData();
    } catch (err) {
      setSendResult({ success: false, message: (err as Error).message });
    } finally {
      setSending(false);
    }
  };

  const handleDeleteCampaign = async (id: string) => {
    if (!confirm('Delete this campaign and all its logs?')) return;
    await supabase.from('email_campaigns').delete().eq('id', id);
    fetchData();
  };

  const handleDeleteSubscriber = async (id: string) => {
    if (!confirm('Remove this subscriber?')) return;
    await supabase.from('email_subscribers').delete().eq('id', id);
    fetchData();
  };

  const handleToggleSubscriber = async (id: string, current: boolean) => {
    await supabase.from('email_subscribers').update({ subscribed: !current }).eq('id', id);
    fetchData();
  };

  const handleAddSubscriber = async () => {
    const email = prompt('Enter subscriber email:');
    if (!email || !email.trim()) return;
    const name = prompt('Enter name (optional):') || '';
    const type = confirm('OK = Job Seeker, Cancel = Employer') ? 'jobseeker' : 'employer';
    const { error } = await supabase
      .from('email_subscribers')
      .insert({ email: email.trim(), name: name.trim() || null, account_type: type, subscribed: true });
    if (error) alert('Could not add the subscriber. Please try again.');
    else fetchData();
  };

  const handleSaveSettings = async () => {
    setSavingSettings(true);
    setSettingsSaved(false);
    const { error } = await supabase
      .from('email_settings')
      .upsert({ ...settingsForm, id: 1, updated_at: new Date().toISOString() }, { onConflict: 'id' });
    setSavingSettings(false);
    if (!error) {
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 2500);
      fetchData();
    } else {
      alert('Could not save settings. Please try again.');
    }
  };

  const handleSaveTemplate = async () => {
    if (!templateName.trim() || !templateHtml.trim()) {
      alert('Template name and content are required');
      return;
    }
    setSavingTemplate(true);
    const { error } = await supabase
      .from('email_templates')
      .insert({
        name: templateName.trim(),
        description: templateDesc.trim() || null,
        body_html: templateHtml.trim(),
        category: templateCategory,
      });
    setSavingTemplate(false);
    if (error) {
      alert('Could not save the template. Please try again.');
    } else {
      setShowTemplateForm(false);
      setTemplateName('');
      setTemplateDesc('');
      setTemplateHtml('');
      setTemplateCategory('general');
      fetchData();
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Delete this template?')) return;
    await supabase.from('email_templates').delete().eq('id', id);
    fetchData();
  };

  const filteredSubscribers = subscribers.filter(s => {
    if (subscriberFilter !== 'all' && s.account_type !== subscriberFilter) return false;
    if (searchQuery && !s.email.toLowerCase().includes(searchQuery.toLowerCase()) &&
        !(s.name || '').toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  const statusBadge = (status: string) => {
    switch (status) {
      case 'sent': return <Badge className="bg-green-100 text-green-700 border-green-200">Sent</Badge>;
      case 'sending': return <Badge className="bg-blue-100 text-blue-700 border-blue-200">Sending</Badge>;
      case 'failed': return <Badge className="bg-red-100 text-red-700 border-red-200">Failed</Badge>;
      case 'draft': return <Badge className="bg-gray-100 text-gray-600 border-gray-200">Draft</Badge>;
      default: return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const audienceLabel = (a: string) => a === 'jobseeker' ? 'Job Seekers' : a === 'employer' ? 'Employers' : 'All Subscribers';

  // ─── Campaign Detail View ───
  if (viewingCampaign) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => setViewingCampaign(null)} className="gap-1">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
        </div>

        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">{viewingCampaign.subject}</h1>
              <p className="text-sm text-gray-500 mt-1">
                {audienceLabel(viewingCampaign.audience)} · {new Date(viewingCampaign.created_at).toLocaleString()}
              </p>
            </div>
            {statusBadge(viewingCampaign.status)}
          </div>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{viewingCampaign.recipient_count}</p>
              <p className="text-xs text-gray-500 mt-1">Recipients</p>
            </div>
            <div className="bg-green-50 dark:bg-green-950/30 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-green-600">{viewingCampaign.sent_count}</p>
              <p className="text-xs text-gray-500 mt-1">Sent</p>
            </div>
            <div className="bg-red-50 dark:bg-red-950/30 rounded-xl p-4 text-center">
              <p className="text-2xl font-bold text-red-600">{viewingCampaign.failed_count}</p>
              <p className="text-xs text-gray-500 mt-1">Failed</p>
            </div>
          </div>

          <div className="border-t border-gray-100 dark:border-gray-800 pt-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Email Content</h3>
            <div
              className="p-4 bg-gray-50 dark:bg-gray-800 rounded-xl min-h-[200px] max-w-none overflow-hidden"
              dangerouslySetInnerHTML={{ __html: sanitizeHtml(viewingCampaign.body_html) }}
            />
          </div>

          {viewingCampaign.sent_at && (
            <div className="mt-4 text-xs text-gray-400">
              Sent at: {new Date(viewingCampaign.sent_at).toLocaleString()}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── Main View ───
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <Mail className="w-6 h-6 text-[#006A4E]" />
            Email Campaigns
          </h1>
          <p className="text-gray-500 text-sm mt-1">Send newsletters and promotional emails to your subscribers</p>
        </div>
        <Button onClick={handleSyncSubscribers} variant="outline" className="gap-2 shrink-0" disabled={syncing}>
          {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          Sync Job Seekers
        </Button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-blue-500" />
            <span className="text-xs text-gray-500 font-medium">All Subscribers</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{subscriberCount.all}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-[#006A4E]" />
            <span className="text-xs text-gray-500 font-medium">Job Seekers</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{subscriberCount.jobseeker}</p>
        </div>
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-orange-500" />
            <span className="text-xs text-gray-500 font-medium">Employers</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">{subscriberCount.employer}</p>
        </div>
      </div>

      {/* Tab buttons */}
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-fit overflow-x-auto">
        {([
          { key: 'compose', label: 'Compose', icon: Send },
          { key: 'campaigns', label: 'Campaigns', icon: Mail },
          { key: 'subscribers', label: 'Subscribers', icon: Users },
          { key: 'templates', label: 'Templates', icon: Layout },
          { key: 'settings', label: 'Settings', icon: Settings },
        ] as const).map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                tab === t.key
                  ? 'bg-white dark:bg-gray-900 text-[#006A4E] shadow-sm'
                  : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* ─── Compose Tab ─── */}
      {tab === 'compose' && (
        <div className="space-y-5">
          {/* Template selector */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3 flex items-center gap-2">
              <Layout className="w-4 h-4 text-[#006A4E]" />
              Choose a Template
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <button
                onClick={() => handleTemplateSelect('blank')}
                className={`p-4 rounded-xl border-2 text-center transition-all ${
                  selectedTemplate === 'blank' || selectedTemplate === ''
                    ? 'border-[#006A4E] bg-[#006A4E]/5'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                }`}
              >
                <div className="w-8 h-8 mx-auto mb-2 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center">
                  <Plus className="w-4 h-4 text-gray-400" />
                </div>
                <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Blank</span>
              </button>
              {templates.map(tmpl => (
                <button
                  key={tmpl.id}
                  onClick={() => handleTemplateSelect(tmpl.id)}
                  className={`p-4 rounded-xl border-2 text-center transition-all ${
                    selectedTemplate === tmpl.id
                      ? 'border-[#006A4E] bg-[#006A4E]/5'
                      : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="w-8 h-8 mx-auto mb-2 rounded-lg bg-[#006A4E]/10 flex items-center justify-center">
                    <Layout className="w-4 h-4 text-[#006A4E]" />
                  </div>
                  <span className="text-xs font-medium text-gray-600 dark:text-gray-400 block truncate">{tmpl.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Campaign form */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-5">
            <h2 className="font-bold text-gray-900 dark:text-white text-lg">New Campaign</h2>

            {/* Audience selector */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">Audience</label>
              <div className="flex gap-2">
                {([
                  { value: 'all', label: 'All Subscribers', count: subscriberCount.all },
                  { value: 'jobseeker', label: 'Job Seekers', count: subscriberCount.jobseeker },
                  { value: 'employer', label: 'Employers', count: subscriberCount.employer },
                ] as const).map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => setAudience(opt.value)}
                    className={`flex-1 p-3 rounded-xl border text-sm font-medium transition-all ${
                      audience === opt.value
                        ? 'border-[#006A4E] bg-[#006A4E]/5 text-[#006A4E]'
                        : 'border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-gray-300'
                    }`}
                  >
                    {opt.label}
                    <span className="block text-xs text-gray-400 mt-0.5">{opt.count} recipients</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Subject */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Subject Line</label>
              <Input
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="Enter email subject..."
                className="focus-visible:ring-[#006A4E]"
              />
            </div>

            {/* Preheader */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">
                Preheader Text <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <Input
                value={preheader}
                onChange={e => setPreheader(e.target.value)}
                placeholder="Preview text shown in inbox..."
                maxLength={120}
                className="focus-visible:ring-[#006A4E]"
              />
              <p className="text-xs text-gray-400 mt-1">{preheader.length}/120 characters</p>
            </div>

            {/* Rich editor */}
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Email Content</label>
              <EmailEditor value={bodyHtml} onChange={setBodyHtml} placeholder="Write your email content here..." />
            </div>

            {/* Preview */}
            {bodyHtml.trim() && (
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Preview</label>
                <div
                  className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50 dark:bg-gray-800 max-w-none overflow-hidden"
                  dangerouslySetInnerHTML={{ __html: sanitizeHtml(bodyHtml) }}
                />
              </div>
            )}

            {/* Sender info banner */}
            <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/40 rounded-xl p-4 flex items-start gap-3">
              <Building2 className="w-5 h-5 text-blue-500 shrink-0 mt-0.5" />
              <div className="text-sm text-blue-700 dark:text-blue-300">
                <p className="font-medium">Sender: {settings.from_name} &lt;{settings.from_email}&gt;</p>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-0.5">
                  Logo, company name, and footer are auto-added from Settings. Recipients get an unsubscribe link.
                </p>
              </div>
            </div>

            {/* Result message */}
            {sendResult && (
              <div className={`p-4 rounded-xl text-sm font-medium ${
                sendResult.success
                  ? 'bg-green-50 dark:bg-green-950/30 text-green-700 border border-green-200'
                  : 'bg-red-50 dark:bg-red-950/30 text-red-700 border border-red-200'
              }`}>
                {sendResult.success ? <CheckCircle className="w-4 h-4 inline mr-2" /> : <XCircle className="w-4 h-4 inline mr-2" />}
                {sendResult.message}
              </div>
            )}

            {/* Send button */}
            <div className="flex justify-end">
              <Button
                onClick={handleSendCampaign}
                disabled={sending || !subject.trim() || !bodyHtml.trim()}
                className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 min-w-40"
              >
                {sending ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</>
                ) : (
                  <><Send className="w-4 h-4" /> Send Campaign</>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ─── Campaigns Tab ─── */}
      {tab === 'campaigns' && (
        <div className="space-y-4">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="w-8 h-8 border-2 border-[#006A4E] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : campaigns.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
              <Mail className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No campaigns yet</p>
              <p className="text-sm text-gray-400 mt-1">Compose and send your first email campaign</p>
            </div>
          ) : (
            campaigns.map(campaign => (
              <div key={campaign.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {statusBadge(campaign.status)}
                      <span className="text-xs text-gray-400">{audienceLabel(campaign.audience)}</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{campaign.subject}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500 flex-wrap">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(campaign.created_at).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {campaign.recipient_count} recipients
                      </span>
                      {campaign.sent_count > 0 && (
                        <span className="flex items-center gap-1 text-green-600">
                          <CheckCircle className="w-3 h-3" />{campaign.sent_count} sent
                        </span>
                      )}
                      {campaign.failed_count > 0 && (
                        <span className="flex items-center gap-1 text-red-600">
                          <XCircle className="w-3 h-3" />{campaign.failed_count} failed
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button variant="ghost" size="sm" onClick={() => setViewingCampaign(campaign)} className="text-[#006A4E] gap-1">
                      <Eye className="w-4 h-4" /> View
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteCampaign(campaign.id)} className="text-red-500 hover:text-red-600 gap-1">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ─── Subscribers Tab ─── */}
      {tab === 'subscribers' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
            <div className="flex gap-2">
              {(['all', 'jobseeker', 'employer'] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setSubscriberFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    subscriberFilter === f
                      ? 'bg-[#006A4E] text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700'
                  }`}
                >
                  {f === 'all' ? 'All' : f === 'jobseeker' ? 'Job Seekers' : 'Employers'}
                </button>
              ))}
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <div className="relative flex-1 sm:w-64">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search email..."
                  className="pl-9 focus-visible:ring-[#006A4E]"
                />
              </div>
              <Button onClick={handleAddSubscriber} variant="outline" className="gap-1 shrink-0">
                <Plus className="w-4 h-4" /> Add
              </Button>
            </div>
          </div>

          {loading ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="w-8 h-8 border-2 border-[#006A4E] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredSubscribers.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
              <Users className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No subscribers found</p>
            </div>
          ) : (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50">
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Email</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden sm:table-cell">Name</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Type</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3 hidden md:table-cell">Joined</th>
                      <th className="text-left text-xs font-semibold text-gray-500 uppercase px-4 py-3">Status</th>
                      <th className="text-right text-xs font-semibold text-gray-500 uppercase px-4 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSubscribers.map(sub => (
                      <tr key={sub.id} className="border-b border-gray-50 dark:border-gray-800/50 hover:bg-gray-50 dark:hover:bg-gray-800/30">
                        <td className="px-4 py-3 text-sm text-gray-900 dark:text-white font-medium">{sub.email}</td>
                        <td className="px-4 py-3 text-sm text-gray-600 dark:text-gray-400 hidden sm:table-cell">{sub.name || '—'}</td>
                        <td className="px-4 py-3">
                          <Badge className={sub.account_type === 'employer' ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-green-100 text-green-700 border-green-200'}>
                            {sub.account_type === 'employer' ? 'Employer' : 'Job Seeker'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">{new Date(sub.created_at).toLocaleDateString()}</td>
                        <td className="px-4 py-3">
                          <button onClick={() => handleToggleSubscriber(sub.id, sub.subscribed)} className={`text-xs font-semibold ${sub.subscribed ? 'text-green-600' : 'text-gray-400'}`}>
                            {sub.subscribed ? 'Subscribed' : 'Unsubscribed'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button variant="ghost" size="sm" onClick={() => handleDeleteSubscriber(sub.id)} className="text-red-500 hover:text-red-600 h-7 px-2">
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── Templates Tab ─── */}
      {tab === 'templates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-gray-900 dark:text-white text-lg">Email Templates</h2>
            <Button onClick={() => setShowTemplateForm(!showTemplateForm)} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
              <Plus className="w-4 h-4" /> New Template
            </Button>
          </div>

          {showTemplateForm && (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 space-y-4">
              <h3 className="font-semibold text-gray-800 dark:text-white">Create Template</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Template Name</label>
                  <Input value={templateName} onChange={e => setTemplateName(e.target.value)} placeholder="e.g. Monthly Newsletter" className="focus-visible:ring-[#006A4E]" />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Category</label>
                  <select
                    value={templateCategory}
                    onChange={e => setTemplateCategory(e.target.value as any)}
                    className="w-full h-10 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                  >
                    <option value="general">General</option>
                    <option value="newsletter">Newsletter</option>
                    <option value="promotion">Promotion</option>
                    <option value="announcement">Announcement</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Description</label>
                <Input value={templateDesc} onChange={e => setTemplateDesc(e.target.value)} placeholder="Brief description..." className="focus-visible:ring-[#006A4E]" />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Template HTML</label>
                <EmailEditor value={templateHtml} onChange={setTemplateHtml} placeholder="Design your template..." />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowTemplateForm(false)}>Cancel</Button>
                <Button onClick={handleSaveTemplate} disabled={savingTemplate} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2">
                  {savingTemplate ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Save Template
                </Button>
              </div>
            </div>
          )}

          {loading ? (
            <div className="flex items-center justify-center h-40">
              <Loader2 className="w-8 h-8 border-2 border-[#006A4E] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : templates.length === 0 ? (
            <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-12 text-center">
              <Layout className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500 font-medium">No templates yet</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map(tmpl => (
                <div key={tmpl.id} className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between mb-2">
                    <div className="w-10 h-10 rounded-xl bg-[#006A4E]/10 flex items-center justify-center">
                      <Layout className="w-5 h-5 text-[#006A4E]" />
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleDeleteTemplate(tmpl.id)} className="text-red-500 hover:text-red-600 h-7 px-2">
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">{tmpl.name}</h3>
                  <p className="text-xs text-gray-500 mt-1 line-clamp-2">{tmpl.description || 'No description'}</p>
                  <Badge className="mt-3 bg-gray-100 text-gray-600 border-gray-200">{tmpl.category}</Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ─── Settings Tab ─── */}
      {tab === 'settings' && (
        <div className="space-y-6">
          {/* Email API Provider */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-4 flex items-center gap-2">
              <Zap className="w-5 h-5 text-[#006A4E]" />
              Email API Configuration
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Email Provider</label>
                <select
                  value={settingsForm.provider}
                  onChange={e => setSettingsForm({ ...settingsForm, provider: e.target.value })}
                  className="w-full h-10 rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#006A4E]"
                >
                  <option value="resend">Resend (recommended)</option>
                  <option value="none">None (Simulate — no real emails sent)</option>
                </select>
                <p className="text-xs text-gray-400 mt-1">
                  Resend is a simple email API. Sign up at resend.com, get an API key, and paste it below.
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">API Key</label>
                <Input
                  type="password"
                  value={settingsForm.api_key || ''}
                  onChange={e => setSettingsForm({ ...settingsForm, api_key: e.target.value })}
                  placeholder="re_xxxxxxxxx..."
                  className="focus-visible:ring-[#006A4E]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">From Email</label>
                  <Input
                    value={settingsForm.from_email || ''}
                    onChange={e => setSettingsForm({ ...settingsForm, from_email: e.target.value })}
                    placeholder="noreply@recruitment.bd"
                    className="focus-visible:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">From Name</label>
                  <Input
                    value={settingsForm.from_name || ''}
                    onChange={e => setSettingsForm({ ...settingsForm, from_name: e.target.value })}
                    placeholder="recruitment.bd"
                    className="focus-visible:ring-[#006A4E]"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Reply-To Email (optional)</label>
                <Input
                  value={settingsForm.reply_to || ''}
                  onChange={e => setSettingsForm({ ...settingsForm, reply_to: e.target.value })}
                  placeholder="support@recruitment.bd"
                  className="focus-visible:ring-[#006A4E]"
                />
              </div>
            </div>
          </div>

          {/* Branding */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-4 flex items-center gap-2">
              <Palette className="w-5 h-5 text-[#006A4E]" />
              Sender Branding
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Logo URL</label>
                <Input
                  value={settingsForm.logo_url || ''}
                  onChange={e => setSettingsForm({ ...settingsForm, logo_url: e.target.value })}
                  placeholder="https://recruitment.bd/logo.png"
                  className="focus-visible:ring-[#006A4E]"
                />
                <p className="text-xs text-gray-400 mt-1">Upload your logo and paste the URL here. Recommended height: 48px.</p>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Primary Color</label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={settingsForm.primary_color || '#006A4E'}
                    onChange={e => setSettingsForm({ ...settingsForm, primary_color: e.target.value })}
                    className="w-12 h-10 rounded-lg border border-gray-200 dark:border-gray-700 cursor-pointer"
                  />
                  <Input
                    value={settingsForm.primary_color || ''}
                    onChange={e => setSettingsForm({ ...settingsForm, primary_color: e.target.value })}
                    placeholder="#006A4E"
                    className="focus-visible:ring-[#006A4E] max-w-32"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Company Details */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6">
            <h3 className="font-bold text-gray-900 dark:text-white text-lg mb-4 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#006A4E]" />
              Company Details (Footer)
            </h3>
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Company Name</label>
                  <Input
                    value={settingsForm.company_name || ''}
                    onChange={e => setSettingsForm({ ...settingsForm, company_name: e.target.value })}
                    placeholder="recruitment.bd"
                    className="focus-visible:ring-[#006A4E]"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Phone</label>
                  <Input
                    value={settingsForm.company_phone || ''}
                    onChange={e => setSettingsForm({ ...settingsForm, company_phone: e.target.value })}
                    placeholder="+880..."
                    className="focus-visible:ring-[#006A4E]"
                  />
                </div>
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Address</label>
                <Textarea
                  value={settingsForm.company_address || ''}
                  onChange={e => setSettingsForm({ ...settingsForm, company_address: e.target.value })}
                  placeholder="123 Main Street, Dhaka, Bangladesh"
                  className="focus-visible:ring-[#006A4E] min-h-[60px]"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Website</label>
                <Input
                  value={settingsForm.company_website || ''}
                  onChange={e => setSettingsForm({ ...settingsForm, company_website: e.target.value })}
                  placeholder="https://recruitment.bd"
                  className="focus-visible:ring-[#006A4E]"
                />
              </div>
            </div>
          </div>

          {/* Save button */}
          <div className="flex justify-end">
            <Button onClick={handleSaveSettings} disabled={savingSettings} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 gap-2 min-w-40">
              {savingSettings ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
              ) : settingsSaved ? (
                <><CheckCircle className="w-4 h-4" /> Saved!</>
              ) : (
                <><Save className="w-4 h-4" /> Save Settings</>
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
