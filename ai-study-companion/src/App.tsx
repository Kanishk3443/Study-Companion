import { useState } from 'react';
import {
  MessageSquare,
  HelpCircle,
  Calendar,
  Terminal,
  Briefcase,
  Layers,
  BookOpen,
  Upload,
  CheckCircle2,
  Sparkles,
  ChevronDown,
} from 'lucide-react';
import { DocumentManagerModal } from './components/DocumentManagerModal';
import { AskNotesChat } from './components/AskNotesChat';
import { QuizView } from './components/QuizView';
import { StudyPlannerView } from './components/StudyPlannerView';
import { ProjectMentorView } from './components/ProjectMentorView';
import { CareerCounselorView } from './components/CareerCounselorView';
import { SmartRouterBar } from './components/SmartRouterBar';
import { SAMPLE_STUDY_DOCUMENTS } from './data/sampleNotes';
import {
  StudyDocument,
  ChatMessage,
  AgentRoute,
  QuizQuestion,
  StudyPlanResult,
  ProjectIdeaResult,
  CareerGuidanceResult,
} from './types';

export default function App() {
  const [documents, setDocuments] = useState<StudyDocument[]>(SAMPLE_STUDY_DOCUMENTS);
  const [activeDocument, setActiveDocument] = useState<StudyDocument | null>(
    SAMPLE_STUDY_DOCUMENTS[0]
  );
  const [activeTab, setActiveTab] = useState<AgentRoute>('CHAT');
  const [isDocModalOpen, setIsDocModalOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);
  const [isDocDropdownOpen, setIsDocDropdownOpen] = useState(false);

  // Document Management
  const handleAddDocument = (newDoc: StudyDocument) => {
    setDocuments((prev) => [newDoc, ...prev]);
  };

  const handleDeleteDocument = (docId: string) => {
    setDocuments((prev) => prev.filter((d) => d.id !== docId));
    if (activeDocument?.id === docId) {
      const remaining = documents.filter((d) => d.id !== docId);
      setActiveDocument(remaining.length > 0 ? remaining[0] : null);
    }
  };

  // Safe fetch helper
  const safeFetchJson = async (url: string, body: any) => {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    const contentType = res.headers.get('content-type');
    if (!contentType || !contentType.includes('application/json')) {
      const rawText = await res.text();
      const cleanErr = rawText.replace(/<[^>]*>/g, '').slice(0, 150) || 'Unknown server error';
      throw new Error(`Server Error (${res.status}): ${cleanErr}`);
    }

    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'API request failed');
    return data;
  };

  // Chat RAG Messaging
  const handleSendMessage = async (text: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    try {
      const data = await safeFetchJson('/api/rag/query', {
        question: text,
        chunks: activeDocument?.chunks || [],
        fullContext: activeDocument?.content || '',
        history: chatMessages,
      });

      const botMsg: ChatMessage = {
        id: `bot-${Date.now()}`,
        sender: 'assistant',
        text: data.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: activeDocument ? [`Chunk context (${activeDocument.chunks.length} chunks)`] : [],
      };

      setChatMessages((prev) => [...prev, botMsg]);
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: `err-${Date.now()}`,
        sender: 'assistant',
        text: `Error: ${err.message || 'Could not fetch RAG response.'}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatMessages((prev) => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  // Specialized Feature Generators
  const handleGenerateQuiz = async (topic: string): Promise<QuizQuestion[] | null> => {
    try {
      const data = await safeFetchJson('/api/quiz/generate', {
        topic,
        context: activeDocument?.content || topic,
      });
      return data.questions || [];
    } catch (err: any) {
      alert(`Quiz Error: ${err.message}`);
      return null;
    }
  };

  const handleGeneratePlan = async (days: number, topic: string): Promise<StudyPlanResult | null> => {
    try {
      const data = await safeFetchJson('/api/planner/generate', {
        days,
        topic,
        context: activeDocument?.content || topic,
      });
      return data;
    } catch (err: any) {
      alert(`Study Plan Error: ${err.message}`);
      return null;
    }
  };

  const handleGenerateProject = async (topic: string): Promise<ProjectIdeaResult | null> => {
    try {
      const data = await safeFetchJson('/api/project/generate', {
        topic,
        context: activeDocument?.content || topic,
      });
      return data;
    } catch (err: any) {
      alert(`Project Mentor Error: ${err.message}`);
      return null;
    }
  };

  const handleGenerateCareer = async (query: string): Promise<CareerGuidanceResult | null> => {
    try {
      const data = await safeFetchJson('/api/career/generate', {
        query,
        context: activeDocument?.content || query,
      });
      return data;
    } catch (err: any) {
      alert(`Career Counselor Error: ${err.message}`);
      return null;
    }
  };

  // Smart Intent Router
  const handleSmartRoute = (prompt: string, route: AgentRoute) => {
    setActiveTab(route);
    if (route === 'CHAT') {
      handleSendMessage(prompt);
    }
  };

  const mainNavItems = [
    { id: 'CHAT' as AgentRoute, label: 'Chat Assistant', icon: MessageSquare },
    { id: 'QUIZ' as AgentRoute, label: 'Practice Quizzes', icon: HelpCircle },
    { id: 'PLANNER' as AgentRoute, label: 'Study Planner', icon: Calendar },
  ];

  const exploreNavItems = [
    { id: 'PROJECT' as AgentRoute, label: 'Project Ideas', icon: Terminal },
    { id: 'CAREER' as AgentRoute, label: 'Career Guidance', icon: Briefcase },
  ];

  return (
    <div className="h-screen w-full bg-slate-50 flex overflow-hidden font-sans text-slate-900 antialiased selection:bg-indigo-500 selection:text-white">
      {/* Sleek Sidebar Navigation */}
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col shrink-0 h-full text-slate-300">
        <div className="p-6 pb-4">
          <div className="flex items-center gap-3 mb-8">
            <div className="w-9 h-9 bg-indigo-500 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20 shrink-0">
              <BookOpen className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-lg text-white tracking-tight leading-none">
                StudyMind AI
              </h1>
              <span className="text-[10px] text-slate-400 font-medium">Gemini 3.6 RAG</span>
            </div>
          </div>

          <nav className="space-y-6">
            <div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-3">
                Main
              </div>
              <div className="space-y-1">
                {mainNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-slate-800 text-white font-semibold shadow-sm'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : ''}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2 px-3">
                Explore
              </div>
              <div className="space-y-1">
                {exploreNavItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? 'bg-slate-800 text-white font-semibold shadow-sm'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : ''}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </nav>
        </div>

        {/* Bottom Sidebar Action & Active Context Box */}
        <div className="mt-auto p-4 border-t border-slate-800/60 bg-slate-950/40">
          <button
            onClick={() => setIsDocModalOpen(true)}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold rounded-lg transition-all shadow-md shadow-indigo-600/20"
          >
            <Upload className="w-4 h-4" />
            <span>Upload Document</span>
          </button>

          <div className="mt-3 px-3 py-2.5 border border-slate-800 rounded-lg bg-slate-950/80">
            <div className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-1">
              Active Context
            </div>
            {activeDocument ? (
              <>
                <div className="text-xs text-indigo-400 truncate font-mono font-medium">
                  {activeDocument.title}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {activeDocument.chunks.length} Chunks • Gemini RAG
                </div>
              </>
            ) : (
              <div className="text-xs text-amber-400 font-medium">No document active</div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col h-full overflow-hidden bg-slate-50">
        {/* Top Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-6 sm:px-8 flex items-center justify-between shrink-0 shadow-xs">
          <div className="flex items-center gap-3">
            <h2 className="text-slate-900 font-bold text-base truncate max-w-md">
              {activeDocument ? activeDocument.title : 'Study Companion'}
            </h2>
            {activeDocument && (
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-700 text-[10px] rounded font-bold uppercase tracking-wider flex items-center gap-1 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3" /> Indexed
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {/* Quick Switcher Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDocDropdownOpen(!isDocDropdownOpen)}
                className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-3 py-1.5 rounded-lg transition flex items-center gap-1.5 border border-slate-200"
              >
                <span>Select Material</span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500" />
              </button>

              {isDocDropdownOpen && (
                <div className="absolute right-0 mt-1 w-64 bg-white border border-slate-200 rounded-xl shadow-xl py-2 z-50 animate-fade-in">
                  <div className="px-3 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Indexed Documents
                  </div>
                  {documents.map((doc) => (
                    <button
                      key={doc.id}
                      onClick={() => {
                        setActiveDocument(doc);
                        setIsDocDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 text-xs hover:bg-slate-50 flex items-center justify-between transition ${
                        activeDocument?.id === doc.id
                          ? 'bg-indigo-50 text-indigo-700 font-semibold'
                          : 'text-slate-700'
                      }`}
                    >
                      <span className="truncate pr-2">{doc.title}</span>
                      <span className="text-[10px] text-slate-400 shrink-0">
                        {doc.chunks.length} ch
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <button
              onClick={() => setIsDocModalOpen(true)}
              className="text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium px-3.5 py-1.5 rounded-lg shadow-xs transition flex items-center gap-1.5"
            >
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Library ({documents.length})</span>
            </button>
          </div>
        </header>

        {/* View Scroll Container */}
        <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-6">
          {/* Smart Intent Router */}
          <SmartRouterBar onRouteSubmit={handleSmartRoute} loading={loading} />

          {/* Tab Views */}
          <div className="transition-all duration-200">
            {activeTab === 'CHAT' && (
              <AskNotesChat
                activeDocument={activeDocument}
                messages={chatMessages}
                onSendMessage={handleSendMessage}
                loading={loading}
              />
            )}

            {activeTab === 'QUIZ' && (
              <QuizView
                activeDocument={activeDocument}
                onGenerateQuiz={handleGenerateQuiz}
              />
            )}

            {activeTab === 'PLANNER' && (
              <StudyPlannerView
                activeDocument={activeDocument}
                onGeneratePlan={handleGeneratePlan}
              />
            )}

            {activeTab === 'PROJECT' && (
              <ProjectMentorView
                activeDocument={activeDocument}
                onGenerateProject={handleGenerateProject}
              />
            )}

            {activeTab === 'CAREER' && (
              <CareerCounselorView
                activeDocument={activeDocument}
                onGenerateCareer={handleGenerateCareer}
              />
            )}
          </div>
        </div>
      </main>

      {/* Document Manager & Upload Modal */}
      <DocumentManagerModal
        isOpen={isDocModalOpen}
        onClose={() => setIsDocModalOpen(false)}
        documents={documents}
        activeDocument={activeDocument}
        onSelectDocument={setActiveDocument}
        onAddDocument={handleAddDocument}
        onDeleteDocument={handleDeleteDocument}
      />
    </div>
  );
}

