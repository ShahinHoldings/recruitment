'use client';

import type { CVData } from './types';
import { Mail, Phone, MapPin, Linkedin, Github, Globe } from 'lucide-react';

const proficiencyWidth: Record<string, number> = {
  Beginner: 33, Intermediate: 66, Expert: 100,
  Basic: 25, Conversational: 50, Fluent: 75, Native: 100,
};

interface Props { data: CVData; }

export default function CVPreview({ data }: Props) {
  const p = data.profile;
  if (!p) return <div className="p-8 text-center text-gray-400">No CV data to display.</div>;

  return (
    <div id="cv-preview" className="bg-white text-gray-900 font-sans text-sm leading-relaxed cv-document">
      {/* Header */}
      <div className="cv-header bg-[#006A4E] text-white px-8 py-7">
        <div className="flex items-center gap-6">
          {p.profile_photo_url && (
            <img src={p.profile_photo_url} alt={p.full_name} className="w-24 h-24 rounded-full object-cover border-3 border-white/30 shrink-0" />
          )}
          <div className="flex-1 min-w-0">
            <h1 className="text-3xl font-bold tracking-tight">{p.full_name || 'Your Name'}</h1>
            {data.experience.length > 0 && (
              <p className="text-[#90d4be] font-medium mt-1">{data.experience.find(e => e.currently_working)?.job_title || data.experience[0]?.job_title}</p>
            )}
            <div className="flex flex-wrap gap-x-5 gap-y-1 mt-3 text-xs text-white/80">
              {data.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{data.email}</span>}
              {p.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3" />+880{p.phone}</span>}
              {p.current_address && <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{p.current_address}</span>}
              {p.linkedin_url && <span className="flex items-center gap-1"><Linkedin className="w-3 h-3" />LinkedIn</span>}
              {p.github_url && <span className="flex items-center gap-1"><Github className="w-3 h-3" />GitHub</span>}
              {p.portfolio_url && <span className="flex items-center gap-1"><Globe className="w-3 h-3" />Portfolio</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="flex">
        {/* Left column */}
        <div className="w-[34%] bg-[#f0f7f4] px-5 py-6 space-y-5">
          {/* Personal Info */}
          <Section title="Personal Info">
            <InfoRow label="Father" value={p.father_name} />
            <InfoRow label="Mother" value={p.mother_name} />
            <InfoRow label="DOB" value={p.date_of_birth} />
            <InfoRow label="Gender" value={p.gender} />
            <InfoRow label="Marital" value={p.marital_status} />
            <InfoRow label="Nationality" value={p.nationality} />
            <InfoRow label="NID" value={p.nid_number} />
            <InfoRow label="Religion" value={p.religion} />
            <InfoRow label="Blood" value={p.blood_group} />
          </Section>

          {/* Skills */}
          {data.skills.length > 0 && (
            <Section title="Skills">
              {data.skills.map(s => (
                <div key={s.id} className="mb-2">
                  <div className="flex justify-between text-xs mb-0.5">
                    <span>{s.skill_name}</span>
                    <span className="text-gray-500">{s.proficiency}</span>
                  </div>
                  <div className="h-1.5 bg-white rounded-full overflow-hidden">
                    <div className="h-full bg-[#006A4E] rounded-full" style={{ width: `${proficiencyWidth[s.proficiency] || 66}%` }} />
                  </div>
                </div>
              ))}
            </Section>
          )}

          {/* Languages */}
          {data.languages.length > 0 && (
            <Section title="Languages">
              {data.languages.map(l => (
                <div key={l.id} className="flex justify-between items-center mb-1.5">
                  <span className="text-xs">{l.language}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#006A4E]/10 text-[#006A4E]">{l.proficiency}</span>
                </div>
              ))}
            </Section>
          )}

          {/* Certifications */}
          {data.certifications.length > 0 && (
            <Section title="Certifications">
              {data.certifications.map(c => (
                <div key={c.id} className="mb-2">
                  <p className="font-semibold text-xs">{c.course_name}</p>
                  {c.institute && <p className="text-xs text-gray-500">{c.institute}{c.year ? `, ${c.year}` : ''}</p>}
                </div>
              ))}
            </Section>
          )}
        </div>

        {/* Right column */}
        <div className="flex-1 px-6 py-6 space-y-5">
          {/* Objective */}
          {p.career_objective && (
            <Section title="Career Objective">
              <p className="text-xs text-gray-600 leading-relaxed">{p.career_objective}</p>
            </Section>
          )}

          {/* Education */}
          {data.education.length > 0 && (
            <Section title="Education">
              {data.education.map(e => (
                <div key={e.id} className="mb-3 last:mb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-[#006A4E] text-xs">{e.degree}</p>
                      <p className="font-medium text-xs">{e.institution}</p>
                      {e.board_university && <p className="text-xs text-gray-500">{e.board_university}</p>}
                    </div>
                    <div className="text-right shrink-0">
                      {e.result && <p className="text-xs font-semibold text-[#006A4E]">{e.result}</p>}
                      {e.passing_year && <p className="text-xs text-gray-500">{e.passing_year}</p>}
                    </div>
                  </div>
                </div>
              ))}
            </Section>
          )}

          {/* Work Experience */}
          {data.experience.length > 0 && (
            <Section title="Work Experience">
              {data.experience.map(e => (
                <div key={e.id} className="mb-4 last:mb-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-bold text-xs">{e.job_title}</p>
                      <p className="text-xs text-[#006A4E] font-medium">{e.company_name}{e.department ? ` · ${e.department}` : ''}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs text-gray-500">{e.start_date} – {e.currently_working ? 'Present' : e.end_date}</p>
                      {e.location && <p className="text-xs text-gray-400">{e.location}</p>}
                    </div>
                  </div>
                  {e.responsibilities && <p className="text-xs text-gray-600 mt-1 leading-relaxed">{e.responsibilities}</p>}
                </div>
              ))}
            </Section>
          )}

          {/* References */}
          {data.references.length > 0 && (
            <Section title="References">
              <div className="grid grid-cols-2 gap-4">
                {data.references.map(r => (
                  <div key={r.id} className="border border-gray-200 rounded-lg p-3">
                    <p className="font-semibold text-xs">{r.ref_name}</p>
                    {r.designation && <p className="text-xs text-[#006A4E]">{r.designation}</p>}
                    {r.company && <p className="text-xs text-gray-500">{r.company}</p>}
                    {r.phone && <p className="text-xs text-gray-500 mt-1">+880{r.phone}</p>}
                    {r.email && <p className="text-xs text-gray-500">{r.email}</p>}
                  </div>
                ))}
              </div>
            </Section>
          )}
        </div>
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <h2 className="text-xs font-bold uppercase tracking-widest text-[#006A4E]">{title}</h2>
        <div className="flex-1 h-px bg-[#006A4E]/20" />
      </div>
      {children}
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value?: string }) {
  if (!value) return null;
  return (
    <div className="flex gap-2 mb-1">
      <span className="text-xs text-gray-500 w-16 shrink-0">{label}:</span>
      <span className="text-xs font-medium">{value}</span>
    </div>
  );
}
