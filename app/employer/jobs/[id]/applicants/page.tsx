'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft, Search, Download, MessageSquare, CheckCircle,
  XCircle, Clock, Calendar, CheckSquare, Square, Briefcase,
  Star,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { APPLICANT_STATUSES, Applicant } from '@/components/employer/types';

export default function ApplicantsPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;
  const [applicants, setApplicants] = useState<Applicant[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [jobTitle, setJobTitle] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string | null>(null);
  const [notes, setNotes] = useState<{ [key: string]: string }>({});
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState<string>('');
  const [interviewAppId, setInterviewAppId] = useState<string | null>(null);
  const [interviewDate, setInterviewDate] = useState('');
  const [interviewTime, setInterviewTime] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }

      const { data: jobData, error: jobError } = await supabase
        .from('jobs').select('*').eq('id', jobId).eq('posted_by', user.id).maybeSingle();

      if (jobError || !jobData) { setError('Job not found or you do not own this job.'); return; }
      setJobTitle(jobData.title_en || jobData.title_bn || '');

      const { data: applicantsData, error: applicantsError } = await supabase
        .from('job_applications')
        .select('*, profiles(full_name, phone, education, district, profile_photo_url, cv_url)')
        .eq('job_id', jobId).order('applied_at', { ascending: false });

      if (applicantsError) { setError('Failed to load applicants.'); return; }
      setApplicants(applicantsData || []);

      const notesMap: { [key: string]: string } = {};
      (applicantsData || []).forEach((app: any) => { if (app.notes) notesMap[app.id] = app.notes; });
      setNotes(notesMap);
    } catch (err) { setError('An unexpected error occurred.'); console.error(err); }
    finally { setLoading(false); }
  };

  const getStats = () => ({
    total: applicants.length,
    newCount: applicants.filter(a => a.status === 'Applied').length,
    shortlisted: applicants.filter(a => a.status === 'Shortlisted').length,
    interview: applicants.filter(a => a.status === 'Interview').length,
    offered: applicants.filter(a => a.status === 'Offered').length,
    hired: applicants.filter(a => a.status === 'Hired').length,
    rejected: applicants.filter(a => a.status === 'Rejected').length,
  });

  const handleRate = async (appId: string, rating: number) => {
    const { error } = await supabase.from('job_applications').update({ rating }).eq('id', appId);
    if (!error) {
      setApplicants(prev => prev.map(app => app.id === appId ? { ...app, rating } : app));
    }
  };

  const filteredApplicants = applicants.filter(app => {
    const matchesSearch = app.profiles?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ?? false;
    const matchesStatus = !statusFilter || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (appId: string, newStatus: string) => {
    const updateData: Record<string, unknown> = { status: newStatus };
    if (newStatus === 'Reviewed') updateData.reviewed_at = new Date().toISOString();
    if (newStatus === 'Shortlisted') updateData.shortlisted_at = new Date().toISOString();
    const { error } = await supabase.from('job_applications').update(updateData).eq('id', appId);
    if (error) { console.error('Failed to update status:', error); return; }
    setApplicants(prev => prev.map(app => app.id === appId ? { ...app, status: newStatus } : app));
  };

  const handleSaveNotes = async (appId: string) => {
    const { error } = await supabase.from('job_applications').update({ notes: notes[appId] }).eq('id', appId);
    if (error) console.error('Failed to save notes:', error);
    else setEditingNotesId(null);
  };

  const handleScheduleInterview = async () => {
    if (!interviewAppId || !interviewDate || !interviewTime) return;
    const isoDate = new Date(`${interviewDate}T${interviewTime}`).toISOString();
    const { error } = await supabase.from('job_applications')
      .update({ status: 'Interview', interview_date: isoDate }).eq('id', interviewAppId);
    if (error) { console.error('Failed to schedule interview:', error); return; }
    setApplicants(prev => prev.map(app =>
      app.id === interviewAppId ? { ...app, status: 'Interview', interview_date: isoDate } : app
    ));
    setInterviewAppId(null);
    setInterviewDate('');
    setInterviewTime('');
  };

  const toggleSelect = (id: string) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredApplicants.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(filteredApplicants.map(a => a.id)));
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    const { error } = await supabase.from('job_applications').update({ status: bulkAction }).in('id', ids);
    if (error) { console.error('Bulk action failed:', error); return; }
    setApplicants(prev => prev.map(app => selectedIds.has(app.id) ? { ...app, status: bulkAction } : app));
    setSelectedIds(new Set());
    setBulkAction('');
  };

  const exportCSV = (applicantsToExport: Applicant[]) => {
    const headers = ['Name', 'Education', 'District', 'Phone', 'Status', 'Rating', 'Applied Date', 'Interview Date', 'Notes'];
    const rows = applicantsToExport.map(app => [
      app.profiles?.full_name || '',
      app.profiles?.education || '',
      app.profiles?.district || '',
      app.profiles?.phone || '',
      app.status,
      app.rating || '',
      new Date(app.applied_at).toLocaleDateString('en-GB'),
      app.interview_date ? new Date(app.interview_date).toLocaleDateString('en-GB') : '',
      (app.notes || '').replace(/,/g, ';'),
    ]);
    const csv = [headers, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `applicants-${jobTitle.replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusBadgeStyle = (status: string) => {
    const s = APPLICANT_STATUSES.find(s => s.value === status);
    return s?.color || 'bg-gray-100 text-gray-800';
  };

  const stats = getStats();

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center"><p className="text-gray-600">Loading applicants...</p></div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            <Button onClick={() => router.push('/employer/jobs')} variant="ghost"><ArrowLeft className="mr-2 h-4 w-4" />Back</Button>
            <div className="mt-8 p-6 bg-red-50 border border-red-200 rounded-lg"><p className="text-red-700">{error}</p></div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button onClick={() => router.push('/employer/jobs')} variant="ghost" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />Back
          </Button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Applicants for <span className="text-[#F42A41]">{jobTitle}</span>
          </h1>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-4 md:grid-cols-7 gap-3 mb-6">
          {[
            { label: 'Total', value: stats.total, color: 'text-gray-900' },
            { label: 'New', value: stats.newCount, color: 'text-[#F42A41]' },
            { label: 'Shortlisted', value: stats.shortlisted, color: 'text-[#006A4E]' },
            { label: 'Interview', value: stats.interview, color: 'text-blue-600' },
            { label: 'Offered', value: stats.offered, color: 'text-teal-600' },
            { label: 'Hired', value: stats.hired, color: 'text-[#006A4E]' },
            { label: 'Rejected', value: stats.rejected, color: 'text-gray-500' },
          ].map(s => (
            <div key={s.label} className="bg-white dark:bg-gray-900 p-4 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
              <p className="text-xs text-gray-500">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Search, Filters, Bulk Actions */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4 mb-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input placeholder="Search applicants..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} className="pl-10" />
            </div>
            {/* Bulk Actions & Export */}
            <div className="flex items-center gap-2 flex-wrap">
              {selectedIds.size > 0 && (
                <>
                  <span className="text-sm font-medium text-gray-600">{selectedIds.size} selected</span>
                  <select value={bulkAction} onChange={e => setBulkAction(e.target.value)} className="px-3 py-2 border rounded-lg text-sm">
                    <option value="">Bulk Action...</option>
                    <option value="Shortlisted">Shortlist</option>
                    <option value="Rejected">Reject</option>
                    <option value="Reviewed">Mark Reviewed</option>
                  </select>
                  <Button onClick={handleBulkAction} disabled={!bulkAction} size="sm" className="bg-[#F42A41] hover:bg-red-700 text-white border-0">
                    Apply
                  </Button>
                  <Button onClick={() => exportCSV(Array.from(selectedIds).map(id => applicants.find(a => a.id === id)!).filter(Boolean))} size="sm" className="bg-blue-600 hover:bg-blue-700 text-white border-0">
                    <Download className="h-4 w-4 mr-1" />
                    Export Selected
                  </Button>
                </>
              )}
              {filteredApplicants.length > 0 && (
                <Button onClick={() => exportCSV(filteredApplicants)} size="sm" variant="outline">
                  <Download className="h-4 w-4 mr-1" />
                  Export CSV
                </Button>
              )}
            </div>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button onClick={() => setStatusFilter(null)} variant={statusFilter === null ? 'default' : 'outline'} size="sm"
              style={statusFilter === null ? { backgroundColor: '#006A4E', color: 'white' } : {}}>All</Button>
            {APPLICANT_STATUSES.map(status => (
              <Button key={status.value} onClick={() => setStatusFilter(status.value)}
                variant={statusFilter === status.value ? 'default' : 'outline'} size="sm"
                style={statusFilter === status.value ? { backgroundColor: '#006A4E', color: 'white' } : {}}>
                {status.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Select All */}
        {filteredApplicants.length > 0 && (
          <div className="flex items-center gap-3 mb-3 px-1">
            <button onClick={toggleSelectAll} className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900">
              {selectedIds.size === filteredApplicants.length ? <CheckSquare className="w-4 h-4 text-[#006A4E]" /> : <Square className="w-4 h-4" />}
              Select All
            </button>
          </div>
        )}

        {/* Applicants List */}
        {filteredApplicants.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 p-12 rounded-xl border border-gray-200 dark:border-gray-700 text-center">
            <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500">No applicants found.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredApplicants.map(app => {
              const initials = app.profiles?.full_name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'A';
              return (
                <div key={app.id} className={`bg-white dark:bg-gray-900 p-5 rounded-xl border shadow-sm transition-shadow hover:shadow-md ${selectedIds.has(app.id) ? 'border-[#006A4E] ring-1 ring-[#006A4E]/20' : 'border-gray-200 dark:border-gray-700'}`}>
                  <div className="flex flex-col md:flex-row gap-4">
                    {/* Checkbox + Avatar + Info */}
                    <div className="flex gap-4 flex-1">
                      <button onClick={() => toggleSelect(app.id)} className="pt-1 shrink-0" aria-label="Select applicant">
                        {selectedIds.has(app.id) ? <CheckSquare className="w-5 h-5 text-[#006A4E]" /> : <Square className="w-5 h-5 text-gray-400" />}
                      </button>
                      <div className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-white shrink-0 bg-[#F42A41]">
                        {app.profiles?.profile_photo_url ? <img src={app.profiles.profile_photo_url} alt={app.profiles?.full_name} className="w-full h-full rounded-full object-cover" /> : initials}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{app.profiles?.full_name || 'Unknown'}</h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{app.profiles?.education}</p>
                        <p className="text-sm text-gray-500">{app.profiles?.district}</p>
                        <p className="text-xs text-gray-400 mt-1">Applied: {new Date(app.applied_at).toLocaleDateString('en-BD')}</p>
                        {app.interview_date && (
                          <p className="text-xs text-blue-600 mt-1 flex items-center gap-1">
                            <Calendar className="w-3 h-3" /> Interview: {new Date(app.interview_date).toLocaleString('en-BD', { dateStyle: 'medium', timeStyle: 'short' })}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Status & Actions */}
                    <div className="flex flex-col gap-3 md:w-64">
                      <div>
                        <Label className="text-xs text-gray-600 mb-1 block">Status</Label>
                        <select value={app.status} onChange={e => handleStatusChange(app.id, e.target.value)}
                          className={`w-full px-3 py-2 rounded-lg border text-sm font-medium cursor-pointer ${getStatusBadgeStyle(app.status)}`}>
                          {APPLICANT_STATUSES.map(status => <option key={status.value} value={status.value}>{status.label}</option>)}
                        </select>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-600 mb-1 block">Rating</Label>
                        <div className="flex gap-0.5">
                          {[1,2,3,4,5].map(star => (
                            <button key={star} onClick={() => handleRate(app.id, star)} className="p-0.5 hover:scale-110 transition-transform">
                              <Star className={`w-4 h-4 ${(app.rating || 0) >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                            </button>
                          ))}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {app.profiles?.cv_url && (
                          <a href={app.profiles.cv_url} target="_blank" rel="noopener noreferrer">
                            <Button variant="outline" size="sm" className="flex-1"><Download className="h-4 w-4 mr-1" />CV</Button>
                          </a>
                        )}
                        <Button variant="outline" size="sm" onClick={() => setEditingNotesId(editingNotesId === app.id ? null : app.id)}>
                          <MessageSquare className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setInterviewAppId(app.id)} title="Schedule Interview">
                          <Calendar className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Interview Scheduling */}
                  {interviewAppId === app.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800 bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                      <p className="text-sm font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-blue-600" /> Schedule Interview
                      </p>
                      <div className="flex flex-wrap gap-3 items-end">
                        <div>
                          <Label className="text-xs mb-1 block">Date</Label>
                          <Input type="date" value={interviewDate} onChange={e => setInterviewDate(e.target.value)} className="w-auto" />
                        </div>
                        <div>
                          <Label className="text-xs mb-1 block">Time</Label>
                          <Input type="time" value={interviewTime} onChange={e => setInterviewTime(e.target.value)} className="w-auto" />
                        </div>
                        <Button onClick={handleScheduleInterview} disabled={!interviewDate || !interviewTime} size="sm" className="bg-[#006A4E] hover:bg-[#005040] text-white border-0">
                          Schedule
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => setInterviewAppId(null)}>Cancel</Button>
                      </div>
                    </div>
                  )}

                  {/* Notes */}
                  {editingNotesId === app.id && (
                    <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
                      <Label className="text-xs text-gray-600 mb-2 block">Notes</Label>
                      <textarea value={notes[app.id] || ''} onChange={e => setNotes({ ...notes, [app.id]: e.target.value })}
                        placeholder="Add notes about this applicant..." rows={3}
                        className="w-full px-3 py-2 border rounded-lg text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#006A4E]" />
                      <div className="flex gap-2 mt-2">
                        <Button onClick={() => handleSaveNotes(app.id)} size="sm" className="bg-[#006A4E] hover:bg-[#005040] text-white border-0">Save</Button>
                        <Button onClick={() => setEditingNotesId(null)} variant="outline" size="sm">Cancel</Button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
