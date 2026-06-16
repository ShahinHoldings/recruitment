'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, X, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { JOB_CATEGORIES, BD_DISTRICTS } from '@/components/employer/types';

interface FormData {
  title: string;
  category: string;
  jobType: string;
  workplace: string;
  vacancies: string;
  location: string;
  salaryMin: string;
  salaryMax: string;
  isNegotiable: boolean;
  experience: string;
  education: string;
  skills: string[];
  description: string;
  additionalRequirements: string;
  deadline: string;
  applyMethod: string;
  applyUrl: string;
  applyEmail: string;
  status: string;
}

export default function EditJobPage() {
  const router = useRouter();
  const params = useParams();
  const jobId = params.id as string;

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [skillInput, setSkillInput] = useState('');
  const [formData, setFormData] = useState<FormData>({
    title: '',
    category: '',
    jobType: '',
    workplace: '',
    vacancies: '',
    location: '',
    salaryMin: '',
    salaryMax: '',
    isNegotiable: false,
    experience: '',
    education: '',
    skills: [],
    description: '',
    additionalRequirements: '',
    deadline: '',
    applyMethod: 'Apply on site',
    applyUrl: '',
    applyEmail: '',
    status: 'draft',
  });

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { router.push('/login'); return; }

      const { data: job, error: jobErr } = await supabase
        .from('jobs')
        .select('*')
        .eq('id', jobId)
        .eq('posted_by', user.id)
        .maybeSingle();

      if (jobErr || !job) {
        setError('Job not found or you do not have permission to edit it.');
        setLoading(false);
        return;
      }

      setFormData({
        title: job.title_en || '',
        category: job.category || '',
        jobType: job.job_type || '',
        workplace: job.workplace || '',
        vacancies: String(job.vacancies || ''),
        location: job.location || '',
        salaryMin: String(job.salary_min || ''),
        salaryMax: String(job.salary_max || ''),
        isNegotiable: job.is_negotiable || false,
        experience: job.experience_req || '',
        education: job.education_req || '',
        skills: Array.isArray(job.skills) ? job.skills : [],
        description: job.description || '',
        additionalRequirements: job.requirements || '',
        deadline: job.deadline ? job.deadline.slice(0, 10) : '',
        applyMethod: job.apply_method || 'Apply on site',
        applyUrl: job.apply_url || '',
        applyEmail: job.apply_email || '',
        status: job.status || 'draft',
      });

      setLoading(false);
    };
    load();
  }, [jobId, router]);

  const onChange = (key: string, value: any) => setFormData(prev => ({ ...prev, [key]: value }));

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (trimmed && !formData.skills.includes(trimmed)) {
      onChange('skills', [...formData.skills, trimmed]);
      setSkillInput('');
    }
  };

  const removeSkill = (skill: string) => onChange('skills', formData.skills.filter(s => s !== skill));

  const handleSave = async (newStatus?: string) => {
    if (!formData.title || !formData.category || !formData.location || !formData.deadline) {
      setError('Please fill in all required fields (title, category, location, deadline).');
      return;
    }
    setSaving(true);
    setError(null);

    const { error: updateErr } = await supabase
      .from('jobs')
      .update({
        title_en: formData.title,
        title_bn: formData.title,
        category: formData.category,
        job_type: formData.jobType,
        workplace: formData.workplace,
        vacancies: parseInt(formData.vacancies, 10) || 1,
        location: formData.location,
        salary_min: formData.isNegotiable ? 0 : parseInt(formData.salaryMin, 10) || 0,
        salary_max: formData.isNegotiable ? 0 : parseInt(formData.salaryMax, 10) || 0,
        is_negotiable: formData.isNegotiable,
        experience_req: formData.experience,
        education_req: formData.education,
        skills: formData.skills,
        description: formData.description,
        requirements: formData.additionalRequirements,
        deadline: formData.deadline,
        apply_method: formData.applyMethod,
        apply_url: formData.applyMethod === 'External URL' ? formData.applyUrl : null,
        apply_email: formData.applyMethod === 'Email' ? formData.applyEmail : null,
        status: newStatus || formData.status,
      })
      .eq('id', jobId);

    setSaving(false);

    if (updateErr) {
      setError(updateErr.message);
      return;
    }

    setSuccess(true);
    setTimeout(() => {
      router.push('/employer/jobs');
    }, 1500);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-[#F42A41]" />
      </div>
    );
  }

  if (error && !formData.title) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-3xl mx-auto">
          <Button variant="ghost" onClick={() => router.push('/employer/jobs')} className="mb-4 gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Jobs
          </Button>
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <p className="text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Button variant="ghost" size="sm" onClick={() => router.push('/employer/jobs')} className="gap-2">
            <ArrowLeft className="w-4 h-4" /> Back
          </Button>
          <h1 className="text-2xl font-bold text-gray-900">Edit Job</h1>
          <span className={`ml-auto text-xs font-semibold px-3 py-1 rounded-full ${formData.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
            {formData.status}
          </span>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <p className="text-red-800 text-sm">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-6 bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 shrink-0" />
            <p className="text-green-800 text-sm font-medium">Job updated successfully! Redirecting...</p>
          </div>
        )}

        <div className="bg-white border border-gray-200 rounded-2xl p-6 sm:p-8 space-y-6">
          {/* Basics */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 border-b pb-2">Job Details</h2>
            <div>
              <Label>Job Title <span className="text-red-500">*</span></Label>
              <Input value={formData.title} onChange={e => onChange('title', e.target.value)} className="mt-2" placeholder="e.g., Senior Software Engineer" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Category <span className="text-red-500">*</span></Label>
                <select value={formData.category} onChange={e => onChange('category', e.target.value)} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41]">
                  <option value="">Select category</option>
                  {JOB_CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <Label>Location <span className="text-red-500">*</span></Label>
                <select value={formData.location} onChange={e => onChange('location', e.target.value)} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41]">
                  <option value="">Select district</option>
                  {BD_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div>
                <Label>Job Type</Label>
                <select value={formData.jobType} onChange={e => onChange('jobType', e.target.value)} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41]">
                  <option value="">Select type</option>
                  {['Full-time', 'Part-time', 'Contractual', 'Internship', 'Freelance'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <Label>Workplace</Label>
                <select value={formData.workplace} onChange={e => onChange('workplace', e.target.value)} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41]">
                  <option value="">Select workplace</option>
                  {['On-site', 'Remote', 'Hybrid'].map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <Label>Vacancies</Label>
                <Input type="number" min="1" value={formData.vacancies} onChange={e => onChange('vacancies', e.target.value)} className="mt-2" placeholder="e.g., 5" />
              </div>
              <div>
                <Label>Deadline <span className="text-red-500">*</span></Label>
                <Input type="date" value={formData.deadline} onChange={e => onChange('deadline', e.target.value)} className="mt-2" />
              </div>
            </div>
          </section>

          {/* Compensation */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 border-b pb-2">Compensation</h2>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={formData.isNegotiable} onChange={() => onChange('isNegotiable', !formData.isNegotiable)} className="w-4 h-4" />
              <span className="text-sm text-gray-700">Salary is negotiable</span>
            </label>
            {!formData.isNegotiable && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Min Salary (BDT)</Label>
                  <Input type="number" value={formData.salaryMin} onChange={e => onChange('salaryMin', e.target.value)} className="mt-2" placeholder="20000" />
                </div>
                <div>
                  <Label>Max Salary (BDT)</Label>
                  <Input type="number" value={formData.salaryMax} onChange={e => onChange('salaryMax', e.target.value)} className="mt-2" placeholder="50000" />
                </div>
              </div>
            )}
          </section>

          {/* Requirements */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 border-b pb-2">Requirements</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Experience Required</Label>
                <select value={formData.experience} onChange={e => onChange('experience', e.target.value)} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41]">
                  <option value="">Select experience</option>
                  {['Fresher', '0-1 years', '1-3 years', '3-5 years', '5+ years'].map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <Label>Education Required</Label>
                <select value={formData.education} onChange={e => onChange('education', e.target.value)} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41]">
                  <option value="">Select education</option>
                  {['SSC', 'HSC', 'Diploma', 'Graduate', 'Post-Graduate', 'Any'].map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              </div>
            </div>
            <div>
              <Label>Skills</Label>
              <div className="mt-2 flex gap-2">
                <Input value={skillInput} onChange={e => setSkillInput(e.target.value)} placeholder="Type a skill and press Enter" onKeyDown={e => { if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); addSkill(); } }} />
                <Button type="button" variant="outline" onClick={addSkill}>Add</Button>
              </div>
              {formData.skills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-3">
                  {formData.skills.map(skill => (
                    <span key={skill} className="flex items-center gap-1.5 bg-[#F42A41] text-white px-3 py-1 rounded-full text-sm">
                      {skill}
                      <button onClick={() => removeSkill(skill)}><X className="w-3.5 h-3.5" /></button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* Description */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 border-b pb-2">Description</h2>
            <div>
              <Label>Job Responsibilities</Label>
              <textarea value={formData.description} onChange={e => onChange('description', e.target.value.slice(0, 5000))} rows={6} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41] resize-none" placeholder="Describe the responsibilities..." />
              <p className="text-xs text-gray-400 mt-1">{formData.description.length} / 5000</p>
            </div>
            <div>
              <Label>Additional Requirements</Label>
              <textarea value={formData.additionalRequirements} onChange={e => onChange('additionalRequirements', e.target.value)} rows={3} className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#F42A41] resize-none" placeholder="Any additional info..." />
            </div>
          </section>

          {/* How to Apply */}
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-gray-900 border-b pb-2">How to Apply</h2>
            <div className="space-y-2">
              {['Apply on site', 'External URL', 'Email'].map(method => (
                <label key={method} className="flex items-center gap-2">
                  <input type="radio" name="applyMethod" value={method} checked={formData.applyMethod === method} onChange={e => onChange('applyMethod', e.target.value)} className="w-4 h-4 text-[#F42A41]" />
                  <span className="text-sm text-gray-700">{method}</span>
                </label>
              ))}
            </div>
            {formData.applyMethod === 'External URL' && (
              <Input value={formData.applyUrl} onChange={e => onChange('applyUrl', e.target.value)} placeholder="https://example.com/apply" type="url" />
            )}
            {formData.applyMethod === 'Email' && (
              <Input value={formData.applyEmail} onChange={e => onChange('applyEmail', e.target.value)} placeholder="careers@example.com" type="email" />
            )}
          </section>
        </div>

        {/* Action buttons */}
        <div className="flex gap-3 mt-6 justify-end">
          <Button variant="outline" onClick={() => router.push('/employer/jobs')} disabled={saving}>Cancel</Button>
          {formData.status === 'draft' && (
            <Button variant="outline" onClick={() => handleSave('draft')} disabled={saving} className="gap-2">
              {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save Draft
            </Button>
          )}
          <Button onClick={() => handleSave('published')} disabled={saving} className="bg-[#F42A41] hover:bg-red-700 text-white border-0 gap-2">
            {saving && <Loader2 className="w-4 h-4 animate-spin" />}
            {formData.status === 'published' ? 'Save Changes' : 'Publish'}
          </Button>
        </div>
      </div>
    </div>
  );
}
