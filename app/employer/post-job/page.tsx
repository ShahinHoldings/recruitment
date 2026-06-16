'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  ChevronRight,
  ChevronLeft,
  X,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import {
  JOB_CATEGORIES,
  BD_DISTRICTS,
  Company,
} from '@/components/employer/types';

// Step 1: Job Basics
const Step1JobBasics = ({
  data,
  onChange,
}: {
  data: {
    title: string;
    category: string;
    jobType: string;
    workplace: string;
    vacancies: string;
    location: string;
  };
  onChange: (key: string, value: string) => void;
}) => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold text-gray-900">Job Basics</h2>

    <div>
      <Label htmlFor="title" className="text-gray-700 font-medium">
        Job Title <span className="text-red-500">*</span>
      </Label>
      <Input
        id="title"
        placeholder="e.g., Senior Software Engineer"
        value={data.title}
        onChange={(e) => onChange('title', e.target.value)}
        className="mt-2"
      />
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <Label htmlFor="category" className="text-gray-700 font-medium">
          Job Category <span className="text-red-500">*</span>
        </Label>
        <select
          id="category"
          value={data.category}
          onChange={(e) => onChange('category', e.target.value)}
          className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F42A41]"
        >
          <option value="">Select a category</option>
          {JOB_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <Label htmlFor="jobType" className="text-gray-700 font-medium">
          Job Type <span className="text-red-500">*</span>
        </Label>
        <select
          id="jobType"
          value={data.jobType}
          onChange={(e) => onChange('jobType', e.target.value)}
          className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F42A41]"
        >
          <option value="">Select job type</option>
          <option value="Full-time">Full-time</option>
          <option value="Part-time">Part-time</option>
          <option value="Contractual">Contractual</option>
          <option value="Internship">Internship</option>
          <option value="Freelance">Freelance</option>
        </select>
      </div>
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <Label htmlFor="workplace" className="text-gray-700 font-medium">
          Workplace Type <span className="text-red-500">*</span>
        </Label>
        <select
          id="workplace"
          value={data.workplace}
          onChange={(e) => onChange('workplace', e.target.value)}
          className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F42A41]"
        >
          <option value="">Select workplace type</option>
          <option value="On-site">On-site</option>
          <option value="Remote">Remote</option>
          <option value="Hybrid">Hybrid</option>
        </select>
      </div>

      <div>
        <Label htmlFor="vacancies" className="text-gray-700 font-medium">
          Number of Vacancies <span className="text-red-500">*</span>
        </Label>
        <Input
          id="vacancies"
          type="number"
          min="1"
          placeholder="e.g., 5"
          value={data.vacancies}
          onChange={(e) => onChange('vacancies', e.target.value)}
          className="mt-2"
        />
      </div>
    </div>

    <div>
      <Label htmlFor="location" className="text-gray-700 font-medium">
        Job Location (District) <span className="text-red-500">*</span>
      </Label>
      <select
        id="location"
        value={data.location}
        onChange={(e) => onChange('location', e.target.value)}
        className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F42A41]"
      >
        <option value="">Select a district</option>
        {BD_DISTRICTS.map((district) => (
          <option key={district} value={district}>
            {district}
          </option>
        ))}
      </select>
    </div>
  </div>
);

// Step 2: Compensation & Requirements
const Step2CompensationRequirements = ({
  data,
  onChange,
  onToggleNegotiable,
}: {
  data: {
    salaryMin: string;
    salaryMax: string;
    isNegotiable: boolean;
    experience: string;
    education: string;
    skills: string[];
  };
  onChange: (key: string, value: any) => void;
  onToggleNegotiable: () => void;
}) => {
  const [skillInput, setSkillInput] = useState('');

  const handleAddSkill = () => {
    if (skillInput.trim() && !data.skills.includes(skillInput.trim())) {
      onChange('skills', [...data.skills, skillInput.trim()]);
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill: string) => {
    onChange('skills', data.skills.filter((s) => s !== skill));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">
        Compensation & Requirements
      </h2>

      <div>
        <Label className="text-gray-700 font-medium">Salary Range (BDT)</Label>
        <div className="mt-2 space-y-3">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={data.isNegotiable}
              onChange={onToggleNegotiable}
              className="w-4 h-4 rounded border-gray-300 text-[#F42A41] focus:ring-[#F42A41]"
            />
            <span className="text-gray-700">Negotiable</span>
          </label>

          {!data.isNegotiable && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="salaryMin" className="text-sm text-gray-600">
                  Minimum
                </Label>
                <Input
                  id="salaryMin"
                  type="number"
                  placeholder="e.g., 20000"
                  value={data.salaryMin}
                  onChange={(e) => onChange('salaryMin', e.target.value)}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="salaryMax" className="text-sm text-gray-600">
                  Maximum
                </Label>
                <Input
                  id="salaryMax"
                  type="number"
                  placeholder="e.g., 50000"
                  value={data.salaryMax}
                  onChange={(e) => onChange('salaryMax', e.target.value)}
                  className="mt-1"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="experience" className="text-gray-700 font-medium">
            Experience Required <span className="text-red-500">*</span>
          </Label>
          <select
            id="experience"
            value={data.experience}
            onChange={(e) => onChange('experience', e.target.value)}
            className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F42A41]"
          >
            <option value="">Select experience level</option>
            <option value="Fresher">Fresher</option>
            <option value="0-1 years">0-1 years</option>
            <option value="1-3 years">1-3 years</option>
            <option value="3-5 years">3-5 years</option>
            <option value="5+ years">5+ years</option>
          </select>
        </div>

        <div>
          <Label htmlFor="education" className="text-gray-700 font-medium">
            Education Requirement <span className="text-red-500">*</span>
          </Label>
          <select
            id="education"
            value={data.education}
            onChange={(e) => onChange('education', e.target.value)}
            className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F42A41]"
          >
            <option value="">Select education level</option>
            <option value="SSC">SSC</option>
            <option value="HSC">HSC</option>
            <option value="Diploma">Diploma</option>
            <option value="Graduate">Graduate</option>
            <option value="Post-Graduate">Post-Graduate</option>
            <option value="Any">Any</option>
          </select>
        </div>
      </div>

      <div>
        <Label className="text-gray-700 font-medium">
          Required Skills <span className="text-red-500">*</span>
        </Label>
        <div className="mt-2 space-y-3">
          <div className="flex gap-2">
            <Input
              placeholder="Type a skill and press Enter or comma"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ',') {
                  e.preventDefault();
                  handleAddSkill();
                }
              }}
            />
            <Button
              type="button"
              onClick={handleAddSkill}
              variant="outline"
              className="px-4"
            >
              Add
            </Button>
          </div>

          {data.skills.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {data.skills.map((skill) => (
                <div
                  key={skill}
                  className="bg-[#F42A41] text-white px-3 py-1 rounded-full text-sm flex items-center gap-2"
                >
                  {skill}
                  <button
                    onClick={() => handleRemoveSkill(skill)}
                    className="hover:opacity-80"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Step 3: Job Description
const Step3JobDescription = ({
  data,
  onChange,
}: {
  data: {
    description: string;
    additionalRequirements: string;
    deadline: string;
    applyMethod: string;
    applyUrl: string;
    applyEmail: string;
  };
  onChange: (key: string, value: string) => void;
}) => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold text-gray-900">Job Description</h2>

    <div>
      <Label htmlFor="description" className="text-gray-700 font-medium">
        Job Responsibilities <span className="text-red-500">*</span>
      </Label>
      <textarea
        id="description"
        placeholder="Describe the job responsibilities and what the ideal candidate will be doing..."
        value={data.description}
        onChange={(e) =>
          onChange('description', e.target.value.slice(0, 5000))
        }
        maxLength={5000}
        rows={6}
        className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F42A41] resize-none"
      />
      <p className="text-sm text-gray-500 mt-1">
        {data.description.length} / 5000 characters
      </p>
    </div>

    <div>
      <Label htmlFor="additionalRequirements" className="text-gray-700 font-medium">
        Additional Requirements
      </Label>
      <textarea
        id="additionalRequirements"
        placeholder="Any additional requirements or information for applicants..."
        value={data.additionalRequirements}
        onChange={(e) => onChange('additionalRequirements', e.target.value)}
        rows={4}
        className="mt-2 w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#F42A41] resize-none"
      />
    </div>

    <div>
      <Label htmlFor="deadline" className="text-gray-700 font-medium">
        Application Deadline <span className="text-red-500">*</span>
      </Label>
      <Input
        id="deadline"
        type="date"
        value={data.deadline}
        onChange={(e) => onChange('deadline', e.target.value)}
        className="mt-2"
      />
    </div>

    <div>
      <Label className="text-gray-700 font-medium">
        How to Apply <span className="text-red-500">*</span>
      </Label>
      <div className="mt-3 space-y-3">
        {['Apply on site', 'External URL', 'Email'].map((method) => (
          <label key={method} className="flex items-center gap-3">
            <input
              type="radio"
              name="applyMethod"
              value={method}
              checked={data.applyMethod === method}
              onChange={(e) => onChange('applyMethod', e.target.value)}
              className="w-4 h-4 text-[#F42A41] focus:ring-[#F42A41]"
            />
            <span className="text-gray-700">{method}</span>
          </label>
        ))}
      </div>

      {data.applyMethod === 'External URL' && (
        <div className="mt-4">
          <Label htmlFor="applyUrl" className="text-sm text-gray-600">
            External Application URL
          </Label>
          <Input
            id="applyUrl"
            type="url"
            placeholder="https://example.com/apply"
            value={data.applyUrl}
            onChange={(e) => onChange('applyUrl', e.target.value)}
            className="mt-2"
          />
        </div>
      )}

      {data.applyMethod === 'Email' && (
        <div className="mt-4">
          <Label htmlFor="applyEmail" className="text-sm text-gray-600">
            Application Email Address
          </Label>
          <Input
            id="applyEmail"
            type="email"
            placeholder="careers@example.com"
            value={data.applyEmail}
            onChange={(e) => onChange('applyEmail', e.target.value)}
            className="mt-2"
          />
        </div>
      )}
    </div>
  </div>
);

// Step 4: Review & Publish
const Step4Review = ({
  data,
}: {
  data: {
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
  };
}) => (
  <div className="space-y-6">
    <h2 className="text-2xl font-bold text-gray-900">Review & Publish</h2>

    <div className="bg-white border border-gray-200 rounded-lg p-6 space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <p className="text-sm text-gray-500 mb-1">Job Title</p>
          <p className="font-medium text-gray-900">{data.title}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Category</p>
          <p className="font-medium text-gray-900">{data.category}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Job Type</p>
          <p className="font-medium text-gray-900">{data.jobType}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Workplace</p>
          <p className="font-medium text-gray-900">{data.workplace}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Location</p>
          <p className="font-medium text-gray-900">{data.location}</p>
        </div>
        <div>
          <p className="text-sm text-gray-500 mb-1">Vacancies</p>
          <p className="font-medium text-gray-900">{data.vacancies}</p>
        </div>
      </div>

      <hr className="border-gray-200" />

      <div>
        <p className="text-sm text-gray-500 mb-2">Salary</p>
        <p className="font-medium text-gray-900">
          {data.isNegotiable
            ? 'Negotiable'
            : `${data.salaryMin} - ${data.salaryMax} BDT`}
        </p>
      </div>

      <div>
        <p className="text-sm text-gray-500 mb-2">Experience Required</p>
        <p className="font-medium text-gray-900">{data.experience}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500 mb-2">Education Required</p>
        <p className="font-medium text-gray-900">{data.education}</p>
      </div>

      <div>
        <p className="text-sm text-gray-500 mb-2">Required Skills</p>
        <div className="flex flex-wrap gap-2">
          {data.skills.map((skill) => (
            <span
              key={skill}
              className="bg-gray-100 text-gray-800 px-3 py-1 rounded-full text-sm"
            >
              {skill}
            </span>
          ))}
        </div>
      </div>

      <hr className="border-gray-200" />

      <div>
        <p className="text-sm text-gray-500 mb-2">Job Description</p>
        <p className="text-gray-900 whitespace-pre-wrap text-sm leading-relaxed">
          {data.description}
        </p>
      </div>

      {data.additionalRequirements && (
        <div>
          <p className="text-sm text-gray-500 mb-2">Additional Requirements</p>
          <p className="text-gray-900 whitespace-pre-wrap text-sm">
            {data.additionalRequirements}
          </p>
        </div>
      )}

      <div>
        <p className="text-sm text-gray-500 mb-2">Application Deadline</p>
        <p className="font-medium text-gray-900">
          {new Date(data.deadline).toLocaleDateString('en-BD')}
        </p>
      </div>

      <div>
        <p className="text-sm text-gray-500 mb-2">How to Apply</p>
        <p className="font-medium text-gray-900">
          {data.applyMethod}
          {data.applyMethod === 'External URL' && ` - ${data.applyUrl}`}
          {data.applyMethod === 'Email' && ` - ${data.applyEmail}`}
        </p>
      </div>
    </div>
  </div>
);

// Main form component
export default function PostJobPage() {
  const router = useRouter();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);
  const [company, setCompany] = useState<Company | null>(null);

  const [formData, setFormData] = useState({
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
    skills: [] as string[],
    description: '',
    additionalRequirements: '',
    deadline: '',
    applyMethod: 'Apply on site',
    applyUrl: '',
    applyEmail: '',
  });

  // Load user and company on mount
  useEffect(() => {
    const loadUser = async () => {
      const {
        data: { user: authUser },
      } = await supabase.auth.getUser();
      if (!authUser) {
        router.push('/login');
        return;
      }

      setUser(authUser);

      // Load company
      const { data: companyData } = await supabase
        .from('companies')
        .select('*')
        .eq('user_id', authUser.id)
        .maybeSingle();

      if (companyData) {
        setCompany(companyData as Company);
      }
    };

    loadUser();
  }, [router]);

  const handleFieldChange = (key: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleToggleNegotiable = () => {
    setFormData((prev) => ({
      ...prev,
      isNegotiable: !prev.isNegotiable,
      salaryMin: prev.isNegotiable ? '' : prev.salaryMin,
      salaryMax: prev.isNegotiable ? '' : prev.salaryMax,
    }));
  };

  const validateStep = (step: number): boolean => {
    if (step === 1) {
      return !!(
        formData.title &&
        formData.category &&
        formData.jobType &&
        formData.workplace &&
        formData.vacancies &&
        formData.location
      );
    }
    if (step === 2) {
      return !!(
        formData.experience &&
        formData.education &&
        formData.skills.length > 0 &&
        (formData.isNegotiable || (formData.salaryMin && formData.salaryMax))
      );
    }
    if (step === 3) {
      return !!(
        formData.description &&
        formData.deadline &&
        formData.applyMethod &&
        (formData.applyMethod === 'Apply on site' ||
          (formData.applyMethod === 'External URL' && formData.applyUrl) ||
          (formData.applyMethod === 'Email' && formData.applyEmail))
      );
    }
    return true;
  };

  const generateSlug = (title: string): string => {
    return `${title
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9-]/g, '')}-${Date.now()}`;
  };

  const getLogoInitials = (companyName?: string, jobTitle?: string): string => {
    const name = companyName || jobTitle || 'JB';
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handlePublishOrDraft = async (isDraft: boolean) => {
    if (!validateStep(currentStep)) {
      setError('Please fill in all required fields');
      return;
    }

    if (!company) {
      setError('Please set up your company profile first');
      return;
    }

    if (!user) {
      setError('Please log in first');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const slug = generateSlug(formData.title);
      const logoInitials = getLogoInitials(company.name, formData.title);

      const jobData = {
        employer_company_id: company.id,
        posted_by: user.id,
        org_name: company.name,
        org_name_bn: company.name_bn || company.name,
        org_type: company.type || 'private',
        slug,
        title_en: formData.title,
        title_bn: formData.title, // Could be translated if needed
        category: formData.category,
        location: formData.location,
        job_type: formData.jobType,
        workplace: formData.workplace,
        vacancies: parseInt(formData.vacancies, 10),
        salary_min: formData.isNegotiable ? 0 : parseInt(formData.salaryMin, 10),
        salary_max: formData.isNegotiable ? 0 : parseInt(formData.salaryMax, 10),
        is_negotiable: formData.isNegotiable,
        deadline: formData.deadline,
        experience_req: formData.experience,
        education_req: formData.education,
        description: formData.description,
        requirements: formData.additionalRequirements,
        apply_method: formData.applyMethod,
        apply_url: formData.applyMethod === 'External URL' ? formData.applyUrl : null,
        apply_email: formData.applyMethod === 'Email' ? formData.applyEmail : null,
        skills: formData.skills,
        status: isDraft ? 'draft' : 'published',
        logo_color: '#F42A41',
        logo_initials: logoInitials,
        view_count: 0,
        posted_date: new Date().toISOString(),
      };

      const { error: insertError } = await supabase
        .from('jobs')
        .insert([jobData]);

      if (insertError) throw insertError;

      router.push('/employer/jobs?success=true');
    } catch (err) {
      console.error('Publish error:', err);
      setError(err instanceof Error ? err.message : 'Failed to publish job');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Post a New Job
          </h1>
          <p className="text-gray-600">
            Complete all steps to publish your job listing
          </p>
        </div>

        {/* Step indicator */}
        <div className="mb-8 flex items-center justify-between">
          {[1, 2, 3, 4].map((step, index) => (
            <div key={step} className="flex items-center flex-1">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold ${
                  step <= currentStep
                    ? 'bg-[#F42A41] text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {step}
              </div>
              {index < 3 && (
                <div
                  className={`flex-1 h-1 mx-2 ${
                    step < currentStep ? 'bg-[#F42A41]' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step labels */}
        <div className="mb-8 grid grid-cols-4 gap-2 text-xs sm:text-sm text-center">
          <span
            className={currentStep === 1 ? 'text-[#F42A41] font-semibold' : 'text-gray-600'}
          >
            Basics
          </span>
          <span
            className={currentStep === 2 ? 'text-[#F42A41] font-semibold' : 'text-gray-600'}
          >
            Compensation
          </span>
          <span
            className={currentStep === 3 ? 'text-[#F42A41] font-semibold' : 'text-gray-600'}
          >
            Description
          </span>
          <span
            className={currentStep === 4 ? 'text-[#F42A41] font-semibold' : 'text-gray-600'}
          >
            Review
          </span>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="font-medium text-red-900">{error}</p>
            </div>
          </div>
        )}

        {/* Form content */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 sm:p-8 mb-8">
          {currentStep === 1 && (
            <Step1JobBasics
              data={{
                title: formData.title,
                category: formData.category,
                jobType: formData.jobType,
                workplace: formData.workplace,
                vacancies: formData.vacancies,
                location: formData.location,
              }}
              onChange={handleFieldChange}
            />
          )}

          {currentStep === 2 && (
            <Step2CompensationRequirements
              data={{
                salaryMin: formData.salaryMin,
                salaryMax: formData.salaryMax,
                isNegotiable: formData.isNegotiable,
                experience: formData.experience,
                education: formData.education,
                skills: formData.skills,
              }}
              onChange={handleFieldChange}
              onToggleNegotiable={handleToggleNegotiable}
            />
          )}

          {currentStep === 3 && (
            <Step3JobDescription
              data={{
                description: formData.description,
                additionalRequirements: formData.additionalRequirements,
                deadline: formData.deadline,
                applyMethod: formData.applyMethod,
                applyUrl: formData.applyUrl,
                applyEmail: formData.applyEmail,
              }}
              onChange={handleFieldChange}
            />
          )}

          {currentStep === 4 && (
            <Step4Review data={formData} />
          )}
        </div>

        {/* Navigation buttons */}
        <div className="flex gap-3 justify-between">
          <Button
            variant="outline"
            onClick={() => setCurrentStep((prev) => Math.max(prev - 1, 1))}
            disabled={currentStep === 1 || loading}
            className="gap-2"
          >
            <ChevronLeft className="w-4 h-4" />
            Previous
          </Button>

          {currentStep < 4 ? (
            <Button
              onClick={() => {
                if (validateStep(currentStep)) {
                  setCurrentStep((prev) => Math.min(prev + 1, 4));
                } else {
                  setError('Please fill in all required fields');
                }
              }}
              disabled={loading}
              className="bg-[#F42A41] hover:bg-red-700 text-white gap-2 ml-auto"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </Button>
          ) : (
            <div className="flex gap-3 ml-auto">
              <Button
                variant="outline"
                onClick={() => handlePublishOrDraft(true)}
                disabled={loading}
                className="gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Save as Draft
              </Button>
              <Button
                onClick={() => handlePublishOrDraft(false)}
                disabled={loading}
                className="bg-[#F42A41] hover:bg-red-700 text-white gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                Publish Job
              </Button>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
}
