'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAdmin } from '@/lib/adminAuth';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import {
  Mail, Send, Users, Loader2, Trash2, Eye, CheckCircle, XCircle,
  Clock, ArrowLeft, Plus, Search, Download,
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
}

interface Subscriber {
  id: string;
  email: string;
  name: string | null;
  account_type: string;
  subscribed: boolean;
  created_at: string;
}

type Tab = 'compose' | 'campaigns' | 'subscribers';

export default function AdminEmailPage() {
  const { admin } = useAdmin();
  const [tab, setTab] = useState<Tab>('compose');
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [subscriberFilter, setSubscriberFilter] = useState<'all' | 'jobseeker' | 'employer'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [subscriberCount, setSubscriberCount] = useState({ all: 0, jobseeker: 0, employer: 0 });

  // Compose form state
  const [subject, setSubject] = useState('');
  const [bodyHtml, setBodyHtml] = useState('');
  const [audience, setAudience] = useState<'all' | 'jobseeker' | 'employer'>('all');
  const [sending, setSending] = useState(false);
  const [sendResult, setSendResult] = useState<{ success: boolean; message: string } | null>(null);

  // Detail view
  const [viewingCampaign, setViewingCampaign] = useState<Campaign | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const [campRes, subRes] = await Promise.all([
      supabase.from('email_campaigns').select('*').order('created_at', { ascending: false }),
      supabase.from('email_subscribers').select('*').order('created_at', { ascending: false }),
    ]);
    setCampaigns(campRes.data || []);
    const subs = subRes.data || [];
    setSubscribers(subs);
    setSubscriberCount({
      all: subs.filter(s => s.subscribed).length,
      jobseeker: subs.filter(s => s.subscribed && s.account_type === 'jobseeker').length,
      employer: subs.filter(s => s.subscribed && s.account_type === 'employer').length,
    });
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSendCampaign = async () => {
    if (!subject.trim() || !bodyHtml.trim()) {
      setSendResult({ success: false, message: 'Subject and body are required' });
      return;
    }

    setSending(true);
    setSendResult(null);

    try {
      // 1. Create the campaign record
      const { data: campaignData, error: campError } = await supabase
        .from('email_campaigns')
        .insert({
          subject: subject.trim(),
          body_html: bodyHtml.trim(),
          audience,
          status: 'draft',
          created_by: admin?.user.id,
        })
        .select()
        .single();

      if (campError || !campaignData) {
        throw new Error(campError?.message || 'Failed to create campaign');
      }

      // 2. Call the edge function to send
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
      setAudience('all');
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
    if (error) {
      alert(error.message);
    } else {
      fetchData();
    }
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

  const audienceLabel = (a: string) => {
    if (a === 'jobseeker') return 'Job Seekers';
    if (a === 'employer') return 'Employers';
    return 'All Subscribers';
  };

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
              className="prose prose-sm max-w-none dark:prose-invert p-4 bg-gray-50 dark:bg-gray-800 rounded-xl min-h-[200px]"
              dangerouslySetInnerHTML={{ __html: viewingCampaign.body_html }}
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
          <p className="text-gray-500 text-sm mt-1">Send newsletters and promotional emails</p>
        </div>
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
      <div className="flex gap-1 bg-gray-100 dark:bg-gray-800 rounded-xl p-1 w-fit">
        {([
          { key: 'compose', label: 'Compose', icon: Send },
          { key: 'campaigns', label: 'Campaign History', icon: Mail },
          { key: 'subscribers', label: 'Subscribers', icon: Users },
        ] as const).map(t => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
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

          {/* Body */}
          <div>
            <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Email Content (HTML)</label>
            <Textarea
              value={bodyHtml}
              onChange={e => setBodyHtml(e.target.value)}
              placeholder="<h2>Hello Subscribers!</h2><p>Here are this week's latest job circulars...</p>"
              className="focus-visible:ring-[#006A4E] min-h-[300px] font-mono text-sm"
            />
            <p className="text-xs text-gray-400 mt-1">
              You can use HTML tags for formatting (headings, bold, links, lists, etc.)
            </p>
          </div>

          {/* Preview */}
          {bodyHtml.trim() && (
            <div>
              <label className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 block">Preview</label>
              <div
                className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 bg-gray-50 dark:bg-gray-800 prose prose-sm max-w-none dark:prose-invert"
                dangerouslySetInnerHTML={{ __html: bodyHtml }}
              />
            </div>
          )}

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
              <div
                key={campaign.id}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {statusBadge(campaign.status)}
                      <span className="text-xs text-gray-400">{audienceLabel(campaign.audience)}</span>
                    </div>
                    <h3 className="font-semibold text-gray-900 dark:text-white truncate">{campaign.subject}</h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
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
                          <CheckCircle className="w-3 h-3" />
                          {campaign.sent_count} sent
                        </span>
                      )}
                      {campaign.failed_count > 0 && (
                        <span className="flex items-center gap-1 text-red-600">
                          <XCircle className="w-3 h-3" />
                          {campaign.failed_count} failed
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setViewingCampaign(campaign)}
                      className="text-[#006A4E] gap-1"
                    >
                      <Eye className="w-4 h-4" /> View
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteCampaign(campaign.id)}
                      className="text-red-500 hover:text-red-600 gap-1"
                    >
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
          {/* Controls */}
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

          {/* Subscriber list */}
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
                        <td className="px-4 py-3 text-sm text-gray-500 hidden md:table-cell">
                          {new Date(sub.created_at).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleToggleSubscriber(sub.id, sub.subscribed)}
                            className={`text-xs font-semibold ${sub.subscribed ? 'text-green-600' : 'text-gray-400'}`}
                          >
                            {sub.subscribed ? 'Subscribed' : 'Unsubscribed'}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteSubscriber(sub.id)}
                            className="text-red-500 hover:text-red-600 h-7 px-2"
                          >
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
    </div>
  );
}
