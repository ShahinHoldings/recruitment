export interface Company {
  id: string;
  user_id: string;
  name: string;
  name_bn?: string;
  slug: string;
  logo_url?: string;
  cover_photo_url?: string;
  tagline?: string;
  industry?: string;
  size?: string;
  type?: string;
  founded_year?: number;
  location_district?: string;
  location_division?: string;
  website?: string;
  linkedin_url?: string;
  facebook_url?: string;
  description?: string;
  culture_tags?: string[];
  is_verified?: boolean;
  profile_views?: number;
  created_at?: string;
  // legacy fields
  org_type?: string;
  contact_email?: string;
  contact_phone?: string;
  district?: string;
}

export interface EmployerJob {
  id: string;
  slug: string;
  title_en: string;
  title_bn: string;
  org_name: string;
  category: string;
  location: string;
  vacancies: number;
  salary_min: number;
  salary_max: number;
  is_negotiable?: boolean;
  deadline?: string;
  posted_date: string;
  status: 'draft' | 'published' | 'closed' | 'expired';
  job_type?: string;
  workplace?: string;
  is_featured?: boolean;
  view_count: number;
  employer_company_id?: string;
  company_id?: string;
}

export interface Applicant {
  id: string;
  user_id: string;
  job_id: string;
  status: string;
  notes?: string;
  rating?: number;
  cover_letter?: string;
  interview_date?: string | null;
  reviewed_at?: string | null;
  shortlisted_at?: string | null;
  applied_at: string;
  profiles?: {
    full_name: string;
    phone?: string;
    education?: string;
    district?: string;
    profile_photo_url?: string;
    cv_url?: string;
  } | null;
  jobs?: {
    title_en: string;
    slug: string;
  } | null;
}

export const BD_DIVISIONS = [
  'Barisal', 'Chattogram', 'Dhaka', 'Khulna',
  'Mymensingh', 'Rajshahi', 'Rangpur', 'Sylhet',
];

export const BD_DISTRICTS = [
  'Bagerhat','Bandarban','Barguna','Barishal','Bhola','Bogura','Brahmanbaria',
  'Chandpur','Chapai Nawabganj','Chattogram','Chuadanga',"Cox's Bazar",'Cumilla',
  'Dhaka','Dinajpur','Faridpur','Feni','Gaibandha','Gazipur','Gopalganj',
  'Habiganj','Jamalpur','Jashore','Jhalokati','Jhenaidah','Joypurhat','Khagrachari',
  'Khulna','Kishoreganj','Kurigram','Kushtia','Lakshmipur','Lalmonirhat','Madaripur',
  'Magura','Manikganj','Meherpur','Moulvibazar','Munshiganj','Mymensingh',
  'Naogaon','Narail','Narayanganj','Narsingdi','Natore','Netrokona','Nilphamari',
  'Noakhali','Pabna','Panchagarh','Patuakhali','Pirojpur','Rajbari','Rajshahi',
  'Rangamati','Rangpur','Satkhira','Shariatpur','Sherpur','Sirajganj','Sunamganj',
  'Sylhet','Tangail','Thakurgaon',
];

export const INDUSTRIES = [
  'IT & Software','Banking & Finance','Garments & Textile','Telecom',
  'NGO & Development','Healthcare','Education','Manufacturing','Real Estate',
  'Media & Publishing','Retail & E-commerce','Construction','Agriculture',
  'Energy & Utilities','Transportation & Logistics','Hospitality & Tourism',
  'Consulting & Advisory','Legal & Compliance','Other',
];

export const JOB_CATEGORIES = [
  'IT & Software','Marketing','Accounts & Finance','HR & Admin',
  'Engineering','Sales','Customer Service','Design & Creative',
  'Healthcare','Education & Training','Legal','Procurement',
  'Operations','Research & Development','Media & Journalism','Other',
];

export const CULTURE_BENEFITS = [
  'Remote Work','Flexible Hours','Health Insurance','Provident Fund',
  'Festival Bonus (2x)','WPPF','Mobile Bill','Transport Allowance',
  'Lunch Facility','Gym & Wellness','Learning Budget','Annual Leave (18+)',
  'Maternity Leave','Paternity Leave','Performance Bonus','Stock Options',
  'Free Snacks','Team Events','International Exposure',
];

export const APPLICANT_STATUSES = [
  { value: 'Applied', label: 'New', color: 'bg-blue-100 text-blue-700' },
  { value: 'Reviewed', label: 'Reviewed', color: 'bg-gray-100 text-gray-700' },
  { value: 'Shortlisted', label: 'Shortlisted', color: 'bg-green-100 text-green-700' },
  { value: 'Interview', label: 'Interview', color: 'bg-yellow-100 text-yellow-700' },
  { value: 'Offered', label: 'Offered', color: 'bg-teal-100 text-teal-700' },
  { value: 'Hired', label: 'Hired', color: 'bg-emerald-100 text-emerald-700' },
  { value: 'Rejected', label: 'Rejected', color: 'bg-red-100 text-red-700' },
];
