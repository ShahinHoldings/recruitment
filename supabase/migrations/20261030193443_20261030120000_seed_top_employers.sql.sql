/*
# Seed Top 5 Major Bangladeshi Employers

## Summary
Adds 5 of the most prominent Bangladeshi employer organizations to the `companies` table
so job seekers can learn about big employers via the "Know the Employers" page.

## Companies Added
1. **BRAC** — World's largest NGO, headquartered in Dhaka. Development / NGO sector.
2. **Grameen Bank** — Pioneering microfinance bank founded by Muhammad Yunus. Banking sector.
3. **bKash (bKash Limited)** — Largest mobile financial services provider in Bangladesh. FinTech.
4. **Bangladesh Bank** — Central bank of Bangladesh. Banking sector.
5. **Robi Axiata Limited** — Second-largest mobile network operator in Bangladesh. Telecommunications.

## Data Accuracy
- Names, industries, founding years, sizes, websites, descriptions, and locations are based on
  publicly known, verifiable facts about each organization.
- All companies are marked `active = true` and `is_verified = true` / `verified = true`.
- `slug` values are URL-safe and unique.

## Security
- This is a data-only INSERT migration; no schema or policy changes.
- The `companies` table already has RLS enabled with a public SELECT policy for active companies,
  so all visitors (anon + authenticated) can read these rows.
- No writes are performed by visitors; existing INSERT/UPDATE/DELETE policies (owner-scoped)
  remain unchanged and are not affected by this seed data.
*/

INSERT INTO companies (
  name, name_bn, slug, org_type, website,
  logo_color, logo_initials,
  contact_email, district, description,
  verified, active, is_verified,
  industry, type, size, founded_year,
  location_district, location_division,
  tagline, culture_tags
) VALUES

(
  'BRAC',
  'ব্র্যাক',
  'brac',
  'ngo',
  'https://www.brac.net',
  '#E67E22',
  'BR',
  'info@brac.net',
  'Dhaka',
  'BRAC is one of the world''s largest development organizations, reaching over 100 million people across Bangladesh and 11 other countries. Founded in 1972 by Sir Fazle Hasan Abed shortly after Bangladesh''s independence, BRAC works in education, healthcare, microfinance, agriculture, and social development. Headquartered in Dhaka, it employs over 100,000 people — most of them women — making it one of the largest employers in Bangladesh and a globally recognized force in poverty eradication.',
  true, true, true,
  'Development & NGO',
  'NGO',
  '100,000+',
  1972,
  'Dhaka', 'Dhaka',
  'Empowering people and communities in situations of poverty, illiteracy, disease and social injustice.',
  ARRAY['Gender-inclusive workplace','Extensive field operations','Community impact driven','Career growth opportunities','Health & life insurance benefits']
),

(
  'Grameen Bank',
  'গ্রামীণ ব্যাংক',
  'grameen-bank',
  'bank',
  'https://www.grameenbank.org',
  '#17A589',
  'GB',
  'info@grameenbank.org',
  'Dhaka',
  'Grameen Bank is a microfinance organization and community development bank founded in 1983 by Nobel Peace Prize laureate Professor Muhammad Yunus. It pioneered the concepts of microcredit and collateral-free loans for the poor, especially rural women. Operating over 2,500 branches across Bangladesh, Grameen Bank serves more than 9 million borrowers and is globally recognized as a model for poverty alleviation through financial inclusion.',
  true, true, true,
  'Banking & Microfinance',
  'Government',
  '20,000+',
  1983,
  'Dhaka', 'Dhaka',
  'Banking for the poor — collateral-free microcredit for rural empowerment.',
  ARRAY['Rural community impact','Collateral-free microfinance model','Nationwide branch network','Nobel laureate legacy','Social mission driven']
),

(
  'bKash Limited',
  'বিকাশ',
  'bkash-limited',
  'private',
  'https://www.bkash.com',
  '#E2136E',
  'bK',
  'info@bkash.com',
  'Dhaka',
  'bKash is Bangladesh''s largest mobile financial services (MFS) provider, launched in 2011 as a subsidiary of BRAC Bank. With over 50 million registered users and a network of more than 300,000 agents across the country, bKash enables instant money transfers, bill payments, mobile recharges, and merchant payments. It is jointly backed by SoftBank, IFC, and the Bill & Melinda Gates Foundation, and has become a cornerstone of Bangladesh''s digital economy.',
  true, true, true,
  'Mobile Financial Services / FinTech',
  'Private',
  '1,000-5,000',
  2011,
  'Dhaka', 'Dhaka',
  'Easy, fast, and affordable financial services for everyone.',
  ARRAY['Fast-growing tech company','Digital-first culture','Nationwide agent network','Agile work environment','Competitive tech salaries']
),

(
  'Bangladesh Bank',
  'বাংলাদেশ ব্যাংক',
  'bangladesh-bank',
  'bank',
  'https://www.bb.org.bd',
  '#1B4F72',
  'BB',
  'info@bb.org.bd',
  'Dhaka',
  'Bangladesh Bank is the central bank of Bangladesh, established in 1971 following the country''s independence. It is responsible for formulating and implementing monetary policy, regulating and supervising banks and non-bank financial institutions, managing foreign exchange reserves, and ensuring the stability of the financial system. As the apex regulatory authority, Bangladesh Bank offers prestigious career opportunities through competitive recruitment exams for officers and management trainees.',
  true, true, true,
  'Banking / Central Bank',
  'Government',
  '5,000-10,000',
  1971,
  'Dhaka', 'Dhaka',
  'The central bank of Bangladesh — regulating and stabilizing the nation''s financial system.',
  ARRAY['Prestigious government employer','Competitive BCS-style recruitment','Career stability and pension','Nationwide postings','Professional training academy']
),

(
  'Robi Axiata Limited',
  'রবি অ্যাক্সিয়াটা লিমিটেড',
  'robi-axiata-limited',
  'private',
  'https://www.robi.com.bd',
  '#E74C3C',
  'ROBI',
  'info@robi.com.bd',
  'Dhaka',
  'Robi Axiata Limited is the second-largest mobile network operator in Bangladesh, serving over 50 million subscribers. A joint venture between Axiata Group Berhad (Malaysia) and Bharti Airtel (India), Robi operates 2G, 3G, and 4.5G services nationwide. Listed on the Dhaka and Chittagong stock exchanges, Robi is a leading employer in Bangladesh''s telecom sector, offering careers in engineering, sales, marketing, digital services, and corporate functions.',
  true, true, true,
  'Telecommunications',
  'Private',
  '1,000-5,000',
  2010,
  'Dhaka', 'Dhaka',
  'Connecting Bangladesh — digital and voice services for all.',
  ARRAY['Multinational corporate culture','4.5G network technology','Listed company (DSE/CSE)','Digital innovation focus','Strong learning & development']
)

ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_bn = EXCLUDED.name_bn,
  description = EXCLUDED.description,
  industry = EXCLUDED.industry,
  type = EXCLUDED.type,
  size = EXCLUDED.size,
  founded_year = EXCLUDED.founded_year,
  website = EXCLUDED.website,
  tagline = EXCLUDED.tagline,
  culture_tags = EXCLUDED.culture_tags,
  is_verified = true,
  verified = true,
  active = true,
  updated_at = now();
