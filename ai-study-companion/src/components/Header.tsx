import React from 'react';
import { BookOpen, Sparkles, FileText, CheckCircle2 } from 'lucide-react';
import { StudyDocument } from '../types';

interface HeaderProps {
  activeDocument: StudyDocument | null;
  sampleDocs: StudyDocument[];
  onSelectDocument: (doc: StudyDocument) => void;
  onOpenUploadModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeDocument,
  sampleDocs,
  onSelectDocument,
  onOpenUploadModal,
}) => {
  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 p-0.5 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <BookOpen className="w-5 h-5 text-indigo-400" />
            </div>
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-lg tracking-tight text-white">AI Study Companion</h1>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-indigo-400" /> Gemini RAG
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              RAG Study Assistant • Quizzes • Study Plans • Projects • Careers
            </p>
          </div>
        </div>

        {/* Active Document Indicator & Quick Loader */}
        <div className="flex items-center space-x-3">
          {activeDocument ? (
            <div className="hidden md:flex items-center bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs transition">
              <FileText className="w-4 h-4 text-indigo-400 mr-2 shrink-0" />
              <div className="max-w-[200px] truncate">
                <span className="font-medium text-slate-200 block truncate">{activeDocument.title}</span>
                <span className="text-[10px] text-slate-400 block">
                  {activeDocument.chunks.length} chunks • {activeDocument.content.length.toLocaleString()} chars
                </span>
              </div>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 ml-2 shrink-0" />
            </div>
          ) : null}

          {/* Document Switcher Dropdown */}
          <div className="flex items-center gap-2">
            <div className="relative group">
              <button
                type="button"
                className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg px-3 py-1.5 font-medium transition flex items-center gap-1.5"
              >
                <span>Sample Notes</span>
                <span className="text-[10px] bg-slate-700 text-slate-300 px-1.5 py-0.5 rounded">
                  {sampleDocs.length}
                </span>
              </button>

              <div className="absolute right-0 mt-1 w-64 bg-slate-900 border border-slate-800 rounded-xl shadow-xl py-2 hidden group-hover:block z-50">
                <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                  Preset Study Notes
                </div>
                {sampleDocs.map((doc) => (
                  <button
                    key={doc.id}
                    onClick={() => onSelectDocument(doc)}
                    className={`w-full text-left px-3 py-2 text-xs hover:bg-slate-800 flex items-center justify-between transition ${
                      activeDocument?.id === doc.id ? 'bg-indigo-950/50 text-indigo-300 font-medium' : 'text-slate-300'
                    }`}
                  >
                    <span className="truncate pr-2">{doc.title}</span>
                    <span className="text-[10px] text-slate-500 shrink-0">{doc.chunks.length} chunks</span>
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={onOpenUploadModal}
              className="text-xs bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-3.5 py-1.5 rounded-lg shadow-sm transition flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>+ Upload PDF / Notes</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
