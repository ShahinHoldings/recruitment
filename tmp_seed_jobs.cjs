const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const envContent = fs.readFileSync(path.join(__dirname, '.env'), 'utf8');
envContent.split('\n').forEach(line => {
  const match = line.match(/^([A-Z_]+)=(.*)$/);
  if (match) process.env[match[1]] = match[2];
});

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const client = createClient(url, key);

const jobs = [
  {
    slug: 'brac-officer-campaign-outreach-sdp-2026',
    title_en: 'Officer, Campaign & Outreach, Skills Development Programme',
    title_bn: 'অফিসার, ক্যাম্পেইন এবং আউটরিচ, স্কিলস ডেভেলপমেন্ট প্রোগ্রাম',
    org_name: 'BRAC',
    org_name_bn: 'ব্র্যাক',
    org_type: 'ngo',
    category: 'ngo-jobs',
    location: 'Dhaka',
    vacancies: 1,
    salary_min: 35000,
    salary_max: 55000,
    deadline: '2026-08-30',
    posted_date: '2026-08-08',
    description: "BRAC's Skills Development Programme (SDP) is seeking an Officer for Campaign & Outreach to support the Career Hub activation. The role involves planning and executing integrated marketing campaigns, managing outreach events, and building brand awareness for BRAC's skills development initiatives. The officer will work closely with the communications team to design campaign materials, coordinate events, and engage with youth and community stakeholders to promote skills training programmes.",
    education_req: "Bachelor's degree in any discipline (Marketing, Communications, or Development Studies preferred)",
    experience_req: 'Minimum 2 years in campaign planning, integrated marketing communications, event management, or branding',
    age_limit: 'At most 35 years',
    gender: 'Both',
    how_to_apply: 'Apply online at careers.brac.net. Submit CV and cover letter through the BRAC career portal.',
    is_featured: true,
    logo_color: '#E67E22',
    logo_initials: 'BRAC',
    status: 'published',
    apply_method: 'external',
    apply_url: 'https://careers.brac.net/jobs/officer-campaign-outreach-skills-development-programme-2925',
    job_type: 'Full-time',
    workplace: 'On-site'
  },
  {
    slug: 'plan-intl-manager-digital-literacy-skills-2026',
    title_en: 'Manager - Digital Literacy and Skills',
    title_bn: 'ম্যানেজার - ডিজিটাল লিটারেসি এবং স্কিলস',
    org_name: 'Plan International Bangladesh',
    org_name_bn: 'প্ল্যান ইন্টারন্যাশনাল বাংলাদেশ',
    org_type: 'ngo',
    category: 'ngo-jobs',
    location: 'Dhaka',
    vacancies: 1,
    salary_min: 182086,
    salary_max: 227607,
    deadline: '2026-08-15',
    posted_date: '2026-08-08',
    description: 'Plan International Bangladesh is looking for a Manager – Digital Literacy and Skills for the Safe Digital Space for Girls and Youth in Bangladesh project, a 2.5-year initiative reaching 4 million marginalized youth. The role involves designing, implementing, and scaling the project to combine digital literacy and online safety education with structured, market-aligned skills training and entrepreneurship support. The position holder ensures gender and inclusive approaches are embedded throughout the project cycle, coordinates with partners and stakeholders, and leads youth-led advocacy initiatives. The project duration is up to 23 months with an initial one-year contract and high possibility of extension. Only Bangladeshi citizens are eligible.',
    education_req: "Bachelor or Master's degree in Information Systems, Development Studies, Education, Business Administration, Social Sciences, Public Policy, or related discipline from a recognized university",
    experience_req: 'At least 8 years of progressive professional experience in managing complex, donor-funded development programmes with expertise in digital literacy, digital skills, online safety, youth empowerment, or technology-enabled education',
    age_limit: 'Not specified',
    gender: 'Both',
    how_to_apply: 'Apply online at jobs.plan-international.org/job-invite/54698/. Last date to apply is 15 August 2026.',
    is_featured: true,
    logo_color: '#1F618D',
    logo_initials: 'PIB',
    status: 'published',
    apply_method: 'external',
    apply_url: 'https://jobs.plan-international.org/job-invite/54698/',
    job_type: 'Full-time',
    workplace: 'Hybrid'
  },
  {
    slug: 'aci-plc-field-marketing-executive-2026',
    title_en: 'Field Marketing Executive',
    title_bn: 'ফিল্ড মার্কেটিং এক্সিকিউটিভ',
    org_name: 'ACI PLC',
    org_name_bn: 'এসিআই পিএলসি',
    org_type: 'private',
    category: 'private-jobs',
    location: 'Dhaka',
    vacancies: 10,
    salary_min: 25000,
    salary_max: 40000,
    deadline: '2026-08-22',
    posted_date: '2026-08-08',
    description: 'ACI PLC, one of the leading diversified conglomerates in Bangladesh with businesses in Pharmaceuticals, Consumer Brands, Agribusinesses and Retail Chain Shops, is hiring Field Marketing Executives. The role involves executing field-level marketing campaigns, building relationships with retailers and distributors, conducting market research, and driving brand visibility across assigned territories. Candidates will be responsible for achieving sales targets through effective field marketing strategies and maintaining strong trade partner relationships.',
    education_req: "Bachelor's degree in Business, Marketing, or related discipline",
    experience_req: '1-3 years of experience in field marketing, sales, or trade marketing (freshers with strong communication skills may also apply)',
    age_limit: 'At most 32 years',
    gender: 'Both',
    how_to_apply: 'Apply online at bdjobs.com or through the ACI career portal at career.aci-bd.com.',
    is_featured: false,
    logo_color: '#27AE60',
    logo_initials: 'ACI',
    status: 'published',
    apply_method: 'external',
    apply_url: 'https://hotjobs1.bdjobs.com/aci-plc/aci1634.html',
    job_type: 'Full-time',
    workplace: 'On-site'
  },
  {
    slug: 'muslim-aid-donor-finance-reporting-officer-2026',
    title_en: 'Donor Finance and Reporting Officer',
    title_bn: 'ডোনার ফাইন্যান্স এবং রিপোর্টিং অফিসার',
    org_name: 'Muslim Aid',
    org_name_bn: 'মুসলিম এইড',
    org_type: 'ngo',
    category: 'ngo-jobs',
    location: 'Dhaka',
    vacancies: 1,
    salary_min: 50000,
    salary_max: 70000,
    deadline: '2026-08-25',
    posted_date: '2026-08-08',
    description: 'Muslim Aid is seeking a Donor Finance and Reporting Officer to support the accurate and timely preparation of donor financial reports, reconciliations, and supporting documentation for assigned projects. Working under the Global Programme Finance Coordinator, the postholder will maintain restricted funding records, monitor expenditure against budgets, support compliance with donor requirements, and work collaboratively with finance, programme, and partner colleagues to ensure reporting information is complete, accurate, and audit-ready. Candidates must currently hold the right to work in Bangladesh. Muslim Aid does not sponsor work permits for this role.',
    education_req: "Bachelor's degree in Finance, Accounting, or related discipline; professional qualification (ACCA, CA, or equivalent) is an advantage",
    experience_req: 'At least 3 years of experience in finance, accounting, or donor reporting roles, preferably in the NGO/humanitarian sector',
    age_limit: 'Not specified',
    gender: 'Both',
    how_to_apply: 'Submit cover letter (max 1 page) and CV to apply via the Muslim Aid vacancies page or email with subject title Donor Finance and Reporting Officer.',
    is_featured: false,
    logo_color: '#2C3E50',
    logo_initials: 'MA',
    status: 'published',
    apply_method: 'external',
    apply_url: 'https://www.muslimaid.org/vacancies/donor-finance-and-reporting-officer/',
    job_type: 'Full-time',
    workplace: 'On-site'
  },
  {
    slug: 'sajida-foundation-project-manager-wash-2026',
    title_en: 'Project Manager - WASH',
    title_bn: 'প্রজেক্ট ম্যানেজার - ওয়াশ',
    org_name: 'SAJIDA Foundation',
    org_name_bn: 'সাজিদা ফাউন্ডেশন',
    org_type: 'ngo',
    category: 'ngo-jobs',
    location: 'Dhaka',
    vacancies: 1,
    salary_min: 60000,
    salary_max: 90000,
    deadline: '2026-08-20',
    posted_date: '2026-08-08',
    description: "SAJIDA Foundation is seeking a Project Manager for the WASH4UrbanPoor Project. The Project Manager will be responsible for leading, managing, and ensuring the effective and timely implementation of the WASH (Water, Sanitation, and Hygiene) project for urban poor communities. The role involves project planning, budget management, team supervision, stakeholder coordination, monitoring and evaluation, and reporting to donors. The PM will ensure that project activities align with SAJIDA Foundation's mission of Health, Happiness, and Dignity for All.",
    education_req: "Master's degree in Public Health, Development Studies, Social Sciences, or related discipline",
    experience_req: 'At least 5 years of experience in project management, preferably in WASH, public health, or development sector',
    age_limit: 'At most 45 years',
    gender: 'Both',
    how_to_apply: 'Apply through BDjobs or email CV and documents to the SAJIDA Foundation career portal at career.sajida.org.',
    is_featured: false,
    logo_color: '#16A085',
    logo_initials: 'SF',
    status: 'published',
    apply_method: 'external',
    apply_url: 'https://hotjobs1.bdjobs.com/sajida-foundation/sajida80.html',
    job_type: 'Full-time',
    workplace: 'On-site'
  },
  {
    slug: 'sajida-foundation-assistant-coordinator-risk-2026',
    title_en: 'Assistant Coordinator - Risk',
    title_bn: 'অ্যাসিস্ট্যান্ট কো-অর্ডিনেটর - রিস্ক',
    org_name: 'SAJIDA Foundation',
    org_name_bn: 'সাজিদা ফাউন্ডেশন',
    org_type: 'ngo',
    category: 'ngo-jobs',
    location: 'Dhaka',
    vacancies: 1,
    salary_min: 35000,
    salary_max: 50000,
    deadline: '2026-08-20',
    posted_date: '2026-08-08',
    description: 'SAJIDA Foundation is seeking an Assistant Coordinator for the Risk department. The role involves coordinating and supporting the development, enhancement, and maintenance of risk-related SaaS platforms and digital tools. The postholder will review, verify, and analyze departmental and organizational data to identify and monitor potential risks, liaise with internal stakeholders for effective risk data collection, prepare risk reports and dashboards, and identify key risks including operational, credit, market, compliance, and reputational risks. The role requires willingness to undertake frequent field visits outside Dhaka.',
    education_req: "Master's degree in Business Administration, Finance, Statistics, or related discipline",
    experience_req: 'Minimum 1-2 years of experience in NGO, financial institution, or data analytics roles',
    age_limit: 'At most 28 years',
    gender: 'Both',
    how_to_apply: 'Apply through BDjobs or email CV and documents to the SAJIDA Foundation career portal at career.sajida.org.',
    is_featured: false,
    logo_color: '#16A085',
    logo_initials: 'SF',
    status: 'published',
    apply_method: 'external',
    apply_url: 'https://hotjobs1.bdjobs.com/sajida-foundation/sajida81.html',
    job_type: 'Full-time',
    workplace: 'On-site'
  }
];

async function run() {
  const { data, error } = await client
    .from('jobs')
    .insert(jobs)
    .select('id, slug, title_en');

  if (error) {
    console.error('ERROR:', error.message);
    if (error.details) console.error('DETAIL:', error.details);
    if (error.hint) console.error('HINT:', error.hint);
    if (error.code) console.error('CODE:', error.code);
    process.exit(1);
  }

  console.log('Inserted ' + data.length + ' jobs:');
  data.forEach(j => console.log(' - ' + j.slug + ' | ' + j.title_en));
  process.exit(0);
}

run();
