import React, { useState } from 'react';
import { Terminal, Code, CheckCircle2, Copy, Check, Sparkles, Cpu } from 'lucide-react';
import { ProjectIdeaResult, StudyDocument } from '../types';

interface ProjectMentorViewProps {
  activeDocument: StudyDocument | null;
  onGenerateProject: (topic: string) => Promise<ProjectIdeaResult | null>;
}

export const ProjectMentorView: React.FC<ProjectMentorViewProps> = ({
  activeDocument,
  onGenerateProject,
}) => {
  const [topic, setTopic] = useState(activeDocument?.title || '');
  const [project, setProject] = useState<ProjectIdeaResult | null>(null);
  const [copiedCodeIndex, setCopiedCodeIndex] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const result = await onGenerateProject(topic.trim() || activeDocument?.title || 'Hands-On Application');
    if (result) {
      setProject(result);
    }
    setLoading(false);
  };

  const handleCopyCode = (index: number, code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCodeIndex(index);
    setTimeout(() => setCopiedCodeIndex(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-3">
          <div className="p-2.5 rounded-xl bg-cyan-50 border border-cyan-100 text-cyan-600">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Project Mentor & Engineering Agent</h2>
            <p className="text-xs text-slate-500">
              Transforms theoretical study material into a hands-on, practical engineering portfolio project with step-by-step guides.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 mt-4">
          <input
            type="text"
            placeholder={
              activeDocument
                ? `Project Domain (Default: "${activeDocument.title}")`
                : 'e.g. Build a sentiment analyzer or RAG chatbot...'
            }
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-500/20"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-cyan-600 hover:bg-cyan-700 disabled:opacity-50 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-xs transition flex items-center justify-center gap-2 shrink-0"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Designing Project...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Design Hands-On Project</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Project Breakdown View */}
      {project && (
        <div className="space-y-5 animate-fade-in">
          {/* Main Title Card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-700 bg-cyan-50 px-2.5 py-0.5 rounded border border-cyan-100">
                  Portfolio Project Blueprint
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-1.5">{project.title}</h3>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{project.objective}</p>
              </div>
            </div>

            {/* Tech Stack & Prerequisites Pills */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-slate-100">
              <div>
                <h4 className="text-[11px] font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5 text-cyan-600" /> Recommended Tech Stack
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {project.techStackOrTools.map((tech, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-semibold px-2.5 py-1 bg-cyan-50/80 border border-cyan-100 rounded-lg text-cyan-800"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-bold text-slate-700 mb-1.5 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Prerequisites
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  {project.prerequisites.map((req, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-medium px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-lg text-slate-700"
                    >
                      {req}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Implementation Steps */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider px-1">
              Step-by-Step Implementation Guide
            </h4>

            {project.steps.map((step, sIndex) => (
              <div
                key={sIndex}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-7 h-7 rounded-xl bg-cyan-50 text-cyan-700 border border-cyan-100 flex items-center justify-center font-bold text-xs shrink-0">
                    {step.stepNumber}
                  </span>
                  <h5 className="font-bold text-xs text-slate-900">{step.title}</h5>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed pl-10">{step.description}</p>

                {step.codeSnippet && (
                  <div className="ml-10 rounded-xl bg-slate-900 border border-slate-800 overflow-hidden text-xs shadow-sm">
                    <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex justify-between items-center text-[11px] text-slate-400">
                      <span className="flex items-center gap-1.5 font-mono text-cyan-400">
                        <Code className="w-3.5 h-3.5" /> Implementation Snippet
                      </span>
                      <button
                        onClick={() => handleCopyCode(sIndex, step.codeSnippet!)}
                        className="text-slate-400 hover:text-white p-1 rounded transition flex items-center gap-1"
                      >
                        {copiedCodeIndex === sIndex ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span className="text-emerald-400 text-[10px]">Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span className="text-[10px]">Copy Code</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-4 text-[11px] font-mono text-cyan-200 overflow-x-auto leading-relaxed">
                      {step.codeSnippet}
                    </pre>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Expected Deliverables */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h4 className="text-xs font-bold text-slate-900 mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Expected Final Deliverables
            </h4>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700 pt-1">
              {project.deliverables.map((del, idx) => (
                <li key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-200 flex items-center space-x-2.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span>{del}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};
