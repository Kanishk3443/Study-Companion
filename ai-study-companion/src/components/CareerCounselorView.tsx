import React, { useState } from 'react';
import { Briefcase, Award, FileText, CheckCircle2, Copy, Check, Sparkles, TrendingUp } from 'lucide-react';
import { CareerGuidanceResult, StudyDocument } from '../types';

interface CareerCounselorViewProps {
  activeDocument: StudyDocument | null;
  onGenerateCareer: (query: string) => Promise<CareerGuidanceResult | null>;
}

export const CareerCounselorView: React.FC<CareerCounselorViewProps> = ({
  activeDocument,
  onGenerateCareer,
}) => {
  const [query, setQuery] = useState(activeDocument?.title || '');
  const [career, setCareer] = useState<CareerGuidanceResult | null>(null);
  const [copiedBulletIndex, setCopiedBulletIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await onGenerateCareer(query.trim() || activeDocument?.title || 'Industry Career Guidance');
    if (result) {
      setCareer(result);
    }
    setLoading(false);
  };

  const handleCopyBullet = (index: number, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedBulletIndex(index);
    setTimeout(() => setCopiedBulletIndex(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-3">
          <div className="p-2.5 rounded-xl bg-amber-50 border border-amber-100 text-amber-600">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Career Counselor & Recruiter Agent</h2>
            <p className="text-xs text-slate-500">
              Maps your study notes directly to high-paying job roles, key industry skills, resume bullet points, and certifications.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 mt-4">
          <input
            type="text"
            placeholder={
              activeDocument
                ? `Target Industry / Skill (Default: "${activeDocument.title}")`
                : 'e.g. Data Scientist, AI Engineer, Fullstack Developer...'
            }
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-amber-500 focus:bg-white focus:ring-2 focus:ring-amber-500/20"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-xs transition flex items-center justify-center gap-2 shrink-0"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Analyzing Career Paths...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Get Career Guidance</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Career Breakdown View */}
      {career && (
        <div className="space-y-5 animate-fade-in">
          {/* Target Job Roles */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wider">
              <TrendingUp className="w-4 h-4 text-amber-600" /> Target Job Roles & Industry Demand
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
              {career.targetJobRoles.map((role, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col justify-between space-y-2"
                >
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="font-bold text-xs text-slate-900">{role.roleTitle}</h4>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase border ${
                          role.demandLevel === 'Very High'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : role.demandLevel === 'High'
                            ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        {role.demandLevel} Demand
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 leading-relaxed">{role.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Key Industry Skills */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wider">
              <Award className="w-4 h-4 text-indigo-600" /> Key Industry Skills Demonstrated
            </h3>
            <div className="flex flex-wrap gap-2 pt-1">
              {career.keyIndustrySkills.map((skill, idx) => (
                <span
                  key={idx}
                  className="text-xs font-bold px-3 py-1.5 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>

          {/* Copyable Resume Bullet Points */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wider">
              <FileText className="w-4 h-4 text-emerald-600" /> Tailored Resume Bullet Points
            </h3>

            <div className="space-y-2 pt-1">
              {career.resumeBulletPoints.map((bullet, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-start justify-between space-x-3 text-xs text-slate-700"
                >
                  <div className="flex items-start space-x-2">
                    <span className="text-amber-600 font-bold shrink-0">•</span>
                    <span className="leading-relaxed">{bullet}</span>
                  </div>

                  <button
                    onClick={() => handleCopyBullet(idx, bullet)}
                    className="p-1 text-slate-400 hover:text-slate-700 rounded transition shrink-0"
                    title="Copy bullet point"
                  >
                    {copiedBulletIndex === idx ? (
                      <Check className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Recommended Next Steps */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-800 flex items-center gap-2 uppercase tracking-wider">
              <CheckCircle2 className="w-4 h-4 text-cyan-600" /> Recommended Actionable Next Steps
            </h3>
            <ul className="space-y-2 text-xs text-slate-700 pt-1">
              {career.recommendedNextSteps.map((step, idx) => (
                <li
                  key={idx}
                  className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 flex items-center space-x-2.5"
                >
                  <span className="w-5 h-5 rounded-md bg-amber-100 text-amber-800 border border-amber-200 flex items-center justify-center text-[10px] font-bold shrink-0">
                    {idx + 1}
                  </span>
                  <span>{step}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
