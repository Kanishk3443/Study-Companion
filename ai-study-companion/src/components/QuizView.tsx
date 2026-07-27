import React, { useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, RotateCcw, Sparkles, Award } from 'lucide-react';
import { QuizQuestion, StudyDocument } from '../types';

interface QuizViewProps {
  activeDocument: StudyDocument | null;
  onGenerateQuiz: (topic: string) => Promise<QuizQuestion[] | null>;
}

export const QuizView: React.FC<QuizViewProps> = ({ activeDocument, onGenerateQuiz }) => {
  const [topic, setTopic] = useState(activeDocument?.title || '');
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, 'A' | 'B' | 'C' | 'D'>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setQuestions(null);
    setSelectedAnswers({});
    setIsSubmitted(false);

    const generated = await onGenerateQuiz(topic.trim() || activeDocument?.title || 'Study Material');
    if (generated) {
      setQuestions(generated);
    }
    setLoading(false);
  };

  const handleOptionSelect = (questionId: number, key: 'A' | 'B' | 'C' | 'D') => {
    if (isSubmitted) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: key }));
  };

  const calculateScore = () => {
    if (!questions) return 0;
    let correct = 0;
    questions.forEach((q) => {
      if (selectedAnswers[q.id] === q.correctAnswer) {
        correct++;
      }
    });
    return Math.round((correct / questions.length) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Quiz Top Form */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <div className="flex items-center space-x-3 mb-3">
          <div className="p-2.5 rounded-xl bg-purple-50 border border-purple-100 text-purple-600">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Interactive Quiz Generator</h2>
            <p className="text-xs text-slate-500">
              Generate 5 multiple-choice questions grounded in active notes with immediate feedback & explanations.
            </p>
          </div>
        </div>

        <form onSubmit={handleGenerate} className="flex flex-col sm:flex-row gap-2.5 mt-4">
          <input
            type="text"
            placeholder={
              activeDocument
                ? `Quiz Topic (Default: "${activeDocument.title}")`
                : 'Enter topic or subject...'
            }
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-purple-500 focus:bg-white focus:ring-2 focus:ring-purple-500/20"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white text-xs font-semibold px-5 py-2.5 rounded-xl shadow-xs transition flex items-center justify-center gap-2 shrink-0"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Creating Quiz...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate 5-Question Quiz</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Questions View */}
      {questions && (
        <div className="space-y-4">
          {/* Score Header when submitted */}
          {isSubmitted && (
            <div className="bg-gradient-to-r from-purple-600 to-indigo-600 border border-purple-500 rounded-2xl p-5 flex items-center justify-between text-white shadow-md animate-fade-in">
              <div className="flex items-center space-x-3">
                <Award className="w-8 h-8 text-amber-300" />
                <div>
                  <h3 className="font-bold text-base">Quiz Score: {calculateScore()}%</h3>
                  <p className="text-xs text-purple-100">
                    {calculateScore() >= 80
                      ? 'Outstanding mastery of the study material!'
                      : calculateScore() >= 60
                      ? 'Good effort! Review explanations below to strengthen concepts.'
                      : 'Keep practicing! Review explanations below.'}
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsSubmitted(false);
                  setSelectedAnswers({});
                }}
                className="bg-white/20 hover:bg-white/30 text-white text-xs font-semibold px-3.5 py-2 rounded-xl border border-white/20 transition flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Retake
              </button>
            </div>
          )}

          {questions.map((q, qIndex) => {
            const userAnswer = selectedAnswers[q.id];
            const isCorrect = userAnswer === q.correctAnswer;

            return (
              <div
                key={q.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4"
              >
                <div className="flex items-start justify-between">
                  <h3 className="font-bold text-xs text-slate-900 flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-purple-50 text-purple-600 border border-purple-100 flex items-center justify-center font-bold text-[11px] shrink-0">
                      Q{qIndex + 1}
                    </span>
                    <span className="text-sm">{q.question}</span>
                  </h3>
                </div>

                {/* Options List */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {q.options.map((opt) => {
                    const isSelected = userAnswer === opt.key;
                    const isCorrectOption = opt.key === q.correctAnswer;

                    let optionStyle =
                      'bg-slate-50 border-slate-200 hover:border-slate-300 text-slate-700';

                    if (isSubmitted) {
                      if (isCorrectOption) {
                        optionStyle =
                          'bg-emerald-50 border-emerald-400 text-emerald-900 font-semibold';
                      } else if (isSelected && !isCorrect) {
                        optionStyle = 'bg-rose-50 border-rose-400 text-rose-900';
                      } else {
                        optionStyle = 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                      }
                    } else if (isSelected) {
                      optionStyle =
                        'bg-purple-50 border-purple-500 text-purple-900 font-semibold shadow-xs';
                    }

                    return (
                      <button
                        key={opt.key}
                        onClick={() => handleOptionSelect(q.id, opt.key)}
                        disabled={isSubmitted}
                        className={`text-left p-3.5 rounded-xl border text-xs transition flex items-center justify-between ${optionStyle}`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <span
                            className={`w-5 h-5 rounded-md text-[10px] font-bold flex items-center justify-center border ${
                              isSelected
                                ? 'bg-purple-600 text-white border-purple-600'
                                : 'bg-slate-200 text-slate-600 border-slate-300'
                            }`}
                          >
                            {opt.key}
                          </span>
                          <span>{opt.text}</span>
                        </div>

                        {isSubmitted && isCorrectOption && (
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 ml-2" />
                        )}
                        {isSubmitted && isSelected && !isCorrect && (
                          <XCircle className="w-4 h-4 text-rose-600 shrink-0 ml-2" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Explanation Block */}
                {isSubmitted && (
                  <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700">
                    <span className="font-bold text-purple-700 block mb-1">
                      Explanation:
                    </span>
                    <p className="leading-relaxed text-slate-600">{q.explanation}</p>
                  </div>
                )}
              </div>
            );
          })}

          {!isSubmitted && (
            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setIsSubmitted(true)}
                disabled={Object.keys(selectedAnswers).length < questions.length}
                className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-semibold px-6 py-3 rounded-xl shadow-xs transition flex items-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Submit Answers & Grade Quiz</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
