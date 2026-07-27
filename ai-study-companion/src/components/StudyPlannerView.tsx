import React, { useState } from 'react';
import { Calendar, CheckSquare, Square, Sparkles, BookOpen, Layers } from 'lucide-react';
import { StudyDocument, StudyPlanResult } from '../types';

interface StudyPlannerViewProps {
  activeDocument: StudyDocument | null;
  onGeneratePlan: (days: number, topic: string) => Promise<StudyPlanResult | null>;
}

export const StudyPlannerView: React.FC<StudyPlannerViewProps> = ({
  activeDocument,
  onGeneratePlan,
}) => {
  const [days, setDays] = useState(5);
  const [topic, setTopic] = useState(activeDocument?.title || '');
  const [plan, setPlan] = useState<StudyPlanResult | null>(null);
  const [completedDays, setCompletedDays] = useState<Record<number, boolean>>({});
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setCompletedDays({});

    const result = await onGeneratePlan(days, topic.trim() || activeDocument?.title || 'Syllabus Notes');
    if (result) {
      setPlan(result);
    }
    setLoading(false);
  };

  const toggleDayCompletion = (dayNum: number) => {
    setCompletedDays((prev) => ({ ...prev, [dayNum]: !prev[dayNum] }));
  };

  const completedCount = Object.values(completedDays).filter(Boolean).length;
  const totalDays = plan?.days.length || 0;
  const progressPercent = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Top Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-3">
          <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-600">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">AI Study Planner & Roadmap</h2>
            <p className="text-xs text-slate-500">
              Generates a day-by-day structured learning schedule with daily topics, revision checkpoints, and practice questions.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 mt-4">
          <div className="sm:col-span-3">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Duration (Days)
            </label>
            <select
              value={days}
              onChange={(e) => setDays(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-2.5 text-xs text-slate-800 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
            >
              <option value={3}>3 Days (Express Crash Course)</option>
              <option value={5}>5 Days (Standard Module)</option>
              <option value={7}>7 Days (Full Week Mastery)</option>
              <option value={10}>10 Days (Deep Dive)</option>
              <option value={14}>14 Days (Exam Prep Roadmap)</option>
            </select>
          </div>

          <div className="sm:col-span-6">
            <label className="block text-[11px] font-semibold text-slate-600 mb-1">
              Focus Topic or Syllabus
            </label>
            <input
              type="text"
              placeholder={
                activeDocument
                  ? `Topic (Default: "${activeDocument.title}")`
                  : 'Enter focus subject...'
              }
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>

          <div className="sm:col-span-3 flex items-end">
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-semibold py-2.5 rounded-xl shadow-xs transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Planning...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Plan</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Plan Output */}
      {plan && (
        <div className="space-y-4 animate-fade-in">
          {/* Progress Overview Bar */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-slate-900">{plan.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{plan.overview}</p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-indigo-600">
                  {completedCount} of {totalDays} Days Completed ({progressPercent}%)
                </span>
              </div>
            </div>

            <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200">
              <div
                className="bg-gradient-to-r from-indigo-600 to-emerald-500 h-full transition-all duration-500"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>

          {/* Daily Roadmap Cards */}
          <div className="space-y-3">
            {plan.days.map((d) => {
              const isDone = !!completedDays[d.day];

              return (
                <div
                  key={d.day}
                  className={`bg-white border rounded-2xl p-6 transition shadow-sm ${
                    isDone
                      ? 'border-emerald-300 bg-emerald-50/40'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      <button
                        onClick={() => toggleDayCompletion(d.day)}
                        className="text-slate-400 hover:text-emerald-600 transition"
                      >
                        {isDone ? (
                          <CheckSquare className="w-5 h-5 text-emerald-600" />
                        ) : (
                          <Square className="w-5 h-5" />
                        )}
                      </button>
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded border border-indigo-100">
                          Day {d.day}
                        </span>
                        <h4
                          className={`font-bold text-xs text-slate-900 mt-1 ${
                            isDone ? 'line-through text-slate-400' : ''
                          }`}
                        >
                          {d.title}
                        </h4>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4 pt-4 border-t border-slate-100 text-xs">
                    {/* Topics */}
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                      <h5 className="font-bold text-slate-800 text-[11px] mb-1.5 flex items-center gap-1.5">
                        <BookOpen className="w-3.5 h-3.5 text-indigo-600" /> Key Topics
                      </h5>
                      <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px]">
                        {d.topics.map((t, idx) => (
                          <li key={idx}>{t}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Revision */}
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                      <h5 className="font-bold text-slate-800 text-[11px] mb-1.5 flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-amber-600" /> Revision Focus
                      </h5>
                      <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px]">
                        {d.revision.map((r, idx) => (
                          <li key={idx}>{r}</li>
                        ))}
                      </ul>
                    </div>

                    {/* Practice Questions */}
                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80">
                      <h5 className="font-bold text-slate-800 text-[11px] mb-1.5 flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-emerald-600" /> Practice Prompts
                      </h5>
                      <ul className="list-disc list-inside space-y-1 text-slate-600 text-[11px]">
                        {d.practiceQuestions.map((pq, idx) => (
                          <li key={idx}>{pq}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
