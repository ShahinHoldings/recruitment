'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  Lock, Bell, User, CreditCard, AlertTriangle,
  Eye, EyeOff, Loader2, LogOut, XCircle, ShieldCheck,
  Briefcase, Calendar, Mail, ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import Link from 'next/link';

interface JobAlert {
  id: string;
  user_id: string;
  email_on_apply: boolean;
  weekly_summary: boolean;
}

export default function EmployerSettingsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [createdAt, setCreatedAt] = useState<string | null>(null);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [showPasswords, setShowPasswords] = useState({ new: false, confirm: false });

  const [jobAlerts, setJobAlerts] = useState<JobAlert | null>(null);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [alertsMessage, setAlertsMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteConfirmText, setDeleteConfirmText] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => { loadUserData(); }, []);

  const loadUserData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }
      setUserId(user.id);
      setEmail(user.email || '');
      setCreatedAt(user.created_at);

      const { data: alertsData } = await supabase.from('job_alerts').select('*').eq('user_id', user.id).maybeSingle();
      if (alertsData) {
        setJobAlerts(alertsData);
      } else {
        const { data: newAlert } = await supabase.from('job_alerts').insert([{ user_id: user.id, email_on_apply: true, weekly_summary: false }]).select().single();
        if (newAlert) setJobAlerts(newAlert);
      }
    } catch (err) { console.error('Error:', err); }
    finally { setLoading(false); }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage(null);
    if (newPassword !== confirmPassword) { setPasswordMessage({ type: 'error', text: 'New passwords do not match.' }); return; }
    if (newPassword.length < 6) { setPasswordMessage({ type: 'error', text: 'Password must be at least 6 characters.' }); return; }
    try {
      setPasswordLoading(true);
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) { setPasswordMessage({ type: 'error', text: error.message }); }
      else { setPasswordMessage({ type: 'success', text: 'Password updated successfully!' }); setNewPassword(''); setConfirmPassword(''); }
    } catch { setPasswordMessage({ type: 'error', text: 'An unexpected error occurred.' }); }
    finally { setPasswordLoading(false); }
  };

  const handleUpdateAlerts = async (field: 'email_on_apply' | 'weekly_summary', value: boolean) => {
    if (!jobAlerts) return;
    try {
      setNotificationsLoading(true);
      const { error } = await supabase.from('job_alerts').update({ [field]: value }).eq('id', jobAlerts.id);
      if (error) { setAlertsMessage({ type: 'error', text: 'Failed to update preferences.' }); }
      else { setJobAlerts({ ...jobAlerts, [field]: value }); setAlertsMessage({ type: 'success', text: 'Preferences updated!' }); setTimeout(() => setAlertsMessage(null), 3000); }
    } catch { setAlertsMessage({ type: 'error', text: 'Unexpected error.' }); }
    finally { setNotificationsLoading(false); }
  };

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') { setAlertsMessage({ type: 'error', text: 'Please type DELETE to confirm.' }); return; }
    try { setDeleteLoading(true); await supabase.auth.signOut(); router.push('/'); }
    catch { setAlertsMessage({ type: 'error', text: 'Failed to delete account.' }); }
    finally { setDeleteLoading(false); }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-[#F42A41]" />
        </div>
        <Footer />
      </div>
    );
  }

  const sections = [
    { id: 'password', icon: Lock, label: 'Change Password' },
    { id: 'notifications', icon: Bell, label: 'Notifications' },
    { id: 'account', icon: User, label: 'Account Info' },
    { id: 'subscription', icon: CreditCard, label: 'Subscription' },
    { id: 'danger', icon: AlertTriangle, label: 'Danger Zone' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8F9FA] dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 w-full">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white">Settings</h1>
          <p className="text-sm text-gray-500 mt-1">Manage your account preferences and security</p>
        </div>

        <div className="space-y-5">

          {/* Change Password */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-[#006A4E]/10 flex items-center justify-center">
                <Lock className="w-4 h-4 text-[#006A4E]" />
              </div>
              <h2 className="font-bold text-gray-900 dark:text-white">Change Password</h2>
            </div>
            <form onSubmit={handleChangePassword} className="space-y-3 max-w-sm">
              <div className="space-y-1.5">
                <Label className="text-sm">New Password</Label>
                <div className="relative">
                  <Input type={showPasswords.new ? 'text' : 'password'} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Enter new password" disabled={passwordLoading} className="pr-10 rounded-xl" />
                  <button type="button" onClick={() => setShowPasswords({ ...showPasswords, new: !showPasswords.new })} className="absolute right-3 top-3 text-gray-400"><EyeIcon show={showPasswords.new} /></button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Confirm New Password</Label>
                <div className="relative">
                  <Input type={showPasswords.confirm ? 'text' : 'password'} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Confirm new password" disabled={passwordLoading} className="pr-10 rounded-xl" />
                  <button type="button" onClick={() => setShowPasswords({ ...showPasswords, confirm: !showPasswords.confirm })} className="absolute right-3 top-3 text-gray-400"><EyeIcon show={showPasswords.confirm} /></button>
                </div>
              </div>
              {passwordMessage && (
                <div className={`p-3 rounded-xl text-sm ${passwordMessage.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>
                  {passwordMessage.text}
                </div>
              )}
              <Button type="submit" disabled={passwordLoading} className="bg-[#006A4E] hover:bg-[#005040] text-white border-0 rounded-xl gap-2">
                {passwordLoading && <Loader2 className="w-4 h-4 animate-spin" />} Update Password
              </Button>
            </form>
          </div>

          {/* Notification Preferences */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-[#F42A41]/10 flex items-center justify-center">
                <Bell className="w-4 h-4 text-[#F42A41]" />
              </div>
              <h2 className="font-bold text-gray-900 dark:text-white">Notification Preferences</h2>
            </div>
            <div className="space-y-3">
              {[
                { field: 'email_on_apply' as const, label: 'Email on new application', desc: 'Get notified when someone applies' },
                { field: 'weekly_summary' as const, label: 'Weekly summary report', desc: 'Weekly digest of your applications' },
              ].map(({ field, label, desc }) => (
                <div key={field} className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                  <div><p className="font-medium text-gray-900 dark:text-white text-sm">{label}</p><p className="text-xs text-gray-500">{desc}</p></div>
                  <button onClick={() => handleUpdateAlerts(field, !jobAlerts?.[field])} disabled={notificationsLoading}
                    className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${jobAlerts?.[field] ? 'bg-[#006A4E]' : 'bg-gray-300 dark:bg-gray-600'}`}>
                    <span className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform shadow-sm ${jobAlerts?.[field] ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </div>
              ))}
            </div>
            {alertsMessage && <div className={`mt-3 p-3 rounded-xl text-sm ${alertsMessage.type === 'success' ? 'bg-green-50 border border-green-200 text-green-700' : 'bg-red-50 border border-red-200 text-red-700'}`}>{alertsMessage.text}</div>}
          </div>

          {/* Account Info */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center">
                <User className="w-4 h-4 text-blue-600" />
              </div>
              <h2 className="font-bold text-gray-900 dark:text-white">Account Info</h2>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <Mail className="w-4 h-4 text-gray-400" />
                <div><p className="text-[11px] text-gray-500">Email</p><p className="text-sm font-medium text-gray-900 dark:text-white">{email}</p></div>
              </div>
              <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                <Briefcase className="w-4 h-4 text-gray-400" />
                <div><p className="text-[11px] text-gray-500">Account Type</p><span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-medium text-white bg-[#006A4E]">Employer</span></div>
              </div>
              {createdAt && (
                <div className="flex items-center gap-3 bg-gray-50 dark:bg-gray-800 rounded-xl p-3">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <div><p className="text-[11px] text-gray-500">Account Created</p><p className="text-sm font-medium text-gray-900 dark:text-white">{new Date(createdAt).toLocaleDateString('en-BD', { year: 'numeric', month: 'long', day: 'numeric' })}</p></div>
                </div>
              )}
            </div>
          </div>

          {/* Subscription */}
          <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <div className="w-8 h-8 rounded-lg bg-orange-50 dark:bg-orange-900/20 flex items-center justify-center">
                <CreditCard className="w-4 h-4 text-orange-600" />
              </div>
              <h2 className="font-bold text-gray-900 dark:text-white">Subscription Plan</h2>
            </div>
            <div className="p-5 border-2 border-[#006A4E] rounded-xl mb-4">
              <div className="flex items-start justify-between mb-3">
                <div><h3 className="text-base font-bold text-gray-900 dark:text-white">Free Plan</h3><p className="text-xs text-gray-500 mt-0.5">Perfect for getting started</p></div>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium text-white bg-[#006A4E]">Current</span>
              </div>
              <ul className="space-y-1.5 mb-4 text-sm text-gray-700 dark:text-gray-300">
                <li className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-[#006A4E]" /> Unlimited job posts</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-[#006A4E]" /> View applicant profiles</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-[#006A4E]" /> Download CVs</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-3.5 h-3.5 text-[#006A4E]" /> Track applications</li>
              </ul>
              <Button disabled className="w-full bg-gray-200 dark:bg-gray-700 text-gray-500 border-0 rounded-xl">Coming Soon</Button>
            </div>
            <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl">
              <h4 className="font-semibold text-gray-900 dark:text-white text-sm mb-2">Premium Features</h4>
              <ul className="space-y-1 text-xs text-gray-500">
                <li>Featured job listings</li>
                <li>Priority placement in search</li>
                <li>Analytics dashboard</li>
                <li>Candidate recommendations</li>
              </ul>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="bg-red-50 dark:bg-red-900/10 border-2 border-red-200 dark:border-red-800 rounded-2xl p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-900/20 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-[#F42A41]" />
              </div>
              <h2 className="font-bold text-[#F42A41]">Danger Zone</h2>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 mb-4">Deleting your account will permanently remove all your data.</p>
            {!showDeleteConfirm ? (
              <Button onClick={() => setShowDeleteConfirm(true)} variant="outline" className="text-[#F42A41] border-red-200 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl">Delete Account</Button>
            ) : (
              <div className="p-4 bg-white dark:bg-gray-900 border border-red-200 dark:border-red-800 rounded-xl">
                <p className="text-sm font-medium text-gray-900 dark:text-white mb-3">Type <span className="font-bold text-[#F42A41]">DELETE</span> to confirm:</p>
                <Input value={deleteConfirmText} onChange={(e) => setDeleteConfirmText(e.target.value.toUpperCase())} placeholder="Type DELETE" className="mb-3 rounded-xl" disabled={deleteLoading} />
                <div className="flex gap-2">
                  <Button onClick={handleDeleteAccount} disabled={deleteLoading || deleteConfirmText !== 'DELETE'} className="bg-[#F42A41] hover:bg-red-700 text-white border-0 rounded-xl">{deleteLoading ? 'Deleting...' : 'Confirm Delete'}</Button>
                  <Button onClick={() => { setShowDeleteConfirm(false); setDeleteConfirmText(''); }} variant="outline" disabled={deleteLoading} className="rounded-xl">Cancel</Button>
                </div>
              </div>
            )}
          </div>

          {/* Sign Out */}
          <div className="pt-2">
            <Button variant="outline" className="w-full justify-center gap-2 text-gray-700 dark:text-gray-300 rounded-xl py-3" onClick={async () => { await supabase.auth.signOut(); router.push('/'); }}>
              <LogOut className="w-4 h-4" /> Sign Out
            </Button>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

function EyeIcon({ show }: { show: boolean }) {
  return show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />;
}
