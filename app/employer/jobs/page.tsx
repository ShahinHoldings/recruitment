'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Trash2,
  Edit3,
  Eye,
  Copy,
  Plus,
  Loader2,
  AlertCircle,
  CheckCircle,
} from 'lucide-react';
import { Company, EmployerJob } from '@/components/employer/types';

// Skeleton loader component
const JobCardSkeleton = () => (
  <div className="bg-white border border-gray-200 rounded-lg p-6 animate-pulse">
    <div className="h-6 bg-gray-200 rounded w-3/4 mb-4" />
    <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
    <div className="grid grid-cols-2 gap-4 mb-4">
      <div className="h-4 bg-gray-200 rounded" />
      <div className="h-4 bg-gray-200 rounded" />
    </div>
    <div className="flex gap-2">
      <div className="h-8 bg-gray-200 rounded w-16" />
      <div className="h-8 bg-gray-200 rounded w-16" />
    </div>
  </div>
);

// Status badge component
const StatusBadge = ({ status }: { status: string }) => {
  const styles: Record<string, string> = {
    published: 'bg-green-100 text-green-800',
    draft: 'bg-yellow-100 text-yellow-800',
    closed: 'bg-gray-100 text-gray-800',
    expired: 'bg-red-100 text-red-800',
  };

  const labels: Record<string, string> = {
    published: 'Published',
    draft: 'Draft',
    closed: 'Closed',
    expired: 'Expired',
  };

  return (
    <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`}>
      {labels[status] || status}
    </span>
  );
};

// Delete confirmation dialog
const DeleteConfirmDialog = ({
  isOpen,
  onConfirm,
  onCancel,
  isDeleting,
}: {
  isOpen: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isDeleting: boolean;
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg max-w-sm w-full p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Delete Job</h3>
        <p className="text-gray-600 mb-6">
          Are you sure you want to delete this job? This action cannot be undone.
        </p>
        <div className="flex gap-3 justify-end">
          <Button
            variant="outline"
            onClick={onCancel}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700 text-white"
          >
            {isDeleting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Deleting...
              </>
            ) : (
              'Delete'
            )}
          </Button>
        </div>
      </div>
    </div>
  );
};

// Job card component
const JobCard = ({
  job,
  applicationCount,
  onDelete,
  onStatusChange,
}: {
  job: EmployerJob & { posted_by?: string; employer_company_id?: string };
  applicationCount: number;
  onDelete: (id: string) => void;
  onStatusChange: (id: string, newStatus: string) => void;
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);
  const router = useRouter();

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      const { error } = await supabase.from('jobs').delete().eq('id', job.id);
      if (error) throw error;
      onDelete(job.id);
      setShowDeleteDialog(false);
    } catch (err) {
      console.error('Delete error:', err);
      alert('Failed to delete job');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleStatusToggle = async () => {
    const newStatus = job.status === 'published' ? 'closed' : 'published';
    setIsUpdatingStatus(true);
    try {
      const { error } = await supabase
        .from('jobs')
        .update({ status: newStatus })
        .eq('id', job.id);
      if (error) throw error;
      onStatusChange(job.id, newStatus);
    } catch (err) {
      console.error('Status update error:', err);
      alert('Failed to update job status');
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const handleDuplicate = async () => {
    try {
      const newJob = {
        ...job,
        id: undefined,
        slug: `${job.slug}-copy-${Date.now()}`,
        status: 'draft',
        created_at: undefined,
      };

      const { error } = await supabase.from('jobs').insert([newJob]);
      if (error) throw error;
      router.refresh();
      alert('Job duplicated as draft');
    } catch (err) {
      console.error('Duplicate error:', err);
      alert('Failed to duplicate job');
    }
  };

  const deadline = job.deadline ? new Date(job.deadline) : null;
  const isExpired = deadline && deadline < new Date();

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">
              {job.title_en}
            </h3>
            <p className="text-sm text-gray-600">{job.org_name}</p>
          </div>
          <StatusBadge status={job.status} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6 text-sm">
          <div>
            <p className="text-gray-500 mb-1">Category</p>
            <p className="font-medium text-gray-900">{job.category}</p>
          </div>
          <div>
            <p className="text-gray-500 mb-1">Location</p>
            <p className="font-medium text-gray-900">{job.location}</p>
          </div>
          <div>
            <p className="text-gray-500 mb-1">Vacancies</p>
            <p className="font-medium text-gray-900">{job.vacancies}</p>
          </div>
          <div>
            <p className="text-gray-500 mb-1">Applications</p>
            <p className="font-medium text-gray-900">{applicationCount}</p>
          </div>
        </div>

        <div className="flex items-center gap-6 text-sm text-gray-600 mb-6 border-t pt-4">
          <div className="flex items-center gap-1">
            <Eye className="w-4 h-4" />
            <span>{job.view_count || 0} views</span>
          </div>
          <div>
            {deadline && (
              <span className={isExpired ? 'text-red-600 font-medium' : ''}>
                Deadline: {deadline.toLocaleDateString('en-BD')}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/jobs/${job.slug}`}>
            <Button variant="outline" size="sm" className="gap-2">
              <Eye className="w-4 h-4" />
              <span className="hidden sm:inline">View</span>
            </Button>
          </Link>

          <Link href={`/employer/jobs/${job.id}/edit`}>
            <Button variant="outline" size="sm" className="gap-2">
              <Edit3 className="w-4 h-4" />
              <span className="hidden sm:inline">Edit</span>
            </Button>
          </Link>

          <Button
            variant="outline"
            size="sm"
            onClick={handleDuplicate}
            className="gap-2"
          >
            <Copy className="w-4 h-4" />
            <span className="hidden sm:inline">Duplicate</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={handleStatusToggle}
            disabled={isUpdatingStatus}
            className="gap-2"
          >
            {isUpdatingStatus ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : job.status === 'published' ? (
              <>
                <AlertCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Close</span>
              </>
            ) : (
              <>
                <CheckCircle className="w-4 h-4" />
                <span className="hidden sm:inline">Publish</span>
              </>
            )}
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowDeleteDialog(true)}
            className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="w-4 h-4" />
            <span className="hidden sm:inline">Delete</span>
          </Button>
        </div>
      </div>

      <DeleteConfirmDialog
        isOpen={showDeleteDialog}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteDialog(false)}
        isDeleting={isDeleting}
      />
    </>
  );
};

// Main page component
export default function EmployerJobsPage() {
  const [jobs, setJobs] = useState<(EmployerJob & { posted_by?: string; employer_company_id?: string })[]>([]);
  const [applicationCounts, setApplicationCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'active' | 'draft' | 'expired' | 'closed'>('all');
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Get current user
        const {
          data: { user: authUser },
        } = await supabase.auth.getUser();

        if (!authUser) {
          router.push('/login');
          return;
        }

        setUser(authUser);

        // Get company
        const { data: company } = await supabase
          .from('companies')
          .select('*')
          .eq('user_id', authUser.id)
          .maybeSingle();

        // Get jobs - try by company first, then by user_id
        let jobsQuery = supabase
          .from('jobs')
          .select('*')
          .order('created_at', { ascending: false });

        if (company) {
          jobsQuery = jobsQuery.eq('employer_company_id', company.id);
        } else {
          jobsQuery = jobsQuery.eq('posted_by', authUser.id);
        }

        const { data: jobsData, error: jobsError } = await jobsQuery;

        if (jobsError) throw jobsError;

        setJobs(jobsData || []);

        // Get application counts
        if (jobsData && jobsData.length > 0) {
          const jobIds = jobsData.map((j) => j.id);
          const { data: applicationData, error: appError } = await supabase
            .from('job_applications')
            .select('job_id')
            .in('job_id', jobIds);

          if (!appError && applicationData) {
            const counts: Record<string, number> = {};
            applicationData.forEach((app) => {
              counts[app.job_id] = (counts[app.job_id] || 0) + 1;
            });
            setApplicationCounts(counts);
          }
        }
      } catch (err) {
        console.error('Load error:', err);
        setError('Failed to load jobs');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [router]);

  const filteredJobs = jobs.filter((job) => {
    if (filter === 'all') return true;
    if (filter === 'active') return job.status === 'published';
    if (filter === 'draft') return job.status === 'draft';
    if (filter === 'expired') return job.status === 'expired';
    if (filter === 'closed') return job.status === 'closed';
    return true;
  });

  const handleDelete = (deletedId: string) => {
    setJobs((prev) => prev.filter((j) => j.id !== deletedId));
  };

  const handleStatusChange = (id: string, newStatus: string) => {
    setJobs((prev) =>
      prev.map((j) => (j.id === id ? { ...j, status: newStatus as any } : j))
    );
  };

  const filterOptions = [
    { value: 'all', label: 'All Jobs', count: jobs.length },
    {
      value: 'active',
      label: 'Active',
      count: jobs.filter((j) => j.status === 'published').length,
    },
    {
      value: 'draft',
      label: 'Draft',
      count: jobs.filter((j) => j.status === 'draft').length,
    },
    {
      value: 'expired',
      label: 'Expired',
      count: jobs.filter((j) => j.status === 'expired').length,
    },
    {
      value: 'closed',
      label: 'Closed',
      count: jobs.filter((j) => j.status === 'closed').length,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 dark:bg-gray-950">
      <Navbar />
      <div className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Manage Jobs</h1>
            <p className="text-gray-600 mt-1">
              {jobs.length} job{jobs.length !== 1 ? 's' : ''} posted
            </p>
          </div>
          <Link href="/employer/post-job">
            <Button className="bg-[#F42A41] hover:bg-red-700 text-white gap-2 w-full sm:w-auto">
              <Plus className="w-5 h-5" />
              Post New Job
            </Button>
          </Link>
        </div>

        {/* Filter tabs */}
        <div className="mb-8 border-b border-gray-200">
          <div className="flex gap-2 overflow-x-auto pb-0">
            {filterOptions.map((option) => (
              <button
                key={option.value}
                onClick={() => setFilter(option.value as any)}
                className={`px-4 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition-colors ${
                  filter === option.value
                    ? 'border-[#F42A41] text-[#F42A41]'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                {option.label}
                <span className="ml-2 text-xs bg-gray-100 px-2 py-1 rounded-full">
                  {option.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Error state */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6 text-red-700">
            {error}
          </div>
        )}

        {/* Loading state */}
        {loading ? (
          <div className="grid gap-4">
            {[...Array(3)].map((_, i) => (
              <JobCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredJobs.length === 0 ? (
          // Empty state
          <div className="text-center py-16">
            <div className="inline-block w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <Plus className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              {filter === 'all' ? 'No jobs yet' : `No ${filter} jobs`}
            </h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all'
                ? 'Create your first job posting to get started'
                : 'Try adjusting your filters'}
            </p>
            {filter === 'all' && (
              <Link href="/employer/post-job">
                <Button className="bg-[#F42A41] hover:bg-red-700 text-white gap-2">
                  <Plus className="w-4 h-4" />
                  Post a Job
                </Button>
              </Link>
            )}
          </div>
        ) : (
          // Jobs grid
          <div className="grid gap-4">
            {filteredJobs.map((job) => (
              <JobCard
                key={job.id}
                job={job}
                applicationCount={applicationCounts[job.id] || 0}
                onDelete={handleDelete}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
