import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles, BookOpen, Layers, Copy, Check } from 'lucide-react';
import { ChatMessage, StudyDocument } from '../types';

interface AskNotesChatProps {
  activeDocument: StudyDocument | null;
  messages: ChatMessage[];
  onSendMessage: (text: string) => void;
  loading: boolean;
}

export const AskNotesChat: React.FC<AskNotesChatProps> = ({
  activeDocument,
  messages,
  onSendMessage,
  loading,
}) => {
  const [input, setInput] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSendMessage(input.trim());
    setInput('');
  };

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const samplePrompts = [
    'Summarize the core concepts in bullet points.',
    'What are the most important formulas/definitions mentioned?',
    'Explain the key differences between main algorithms or ideas.',
    'Give me a real-world example explaining this topic.',
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] min-h-[500px] bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
      {/* Active Document Context Banner */}
      <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs">
        <div className="flex items-center space-x-2 text-slate-600">
          <BookOpen className="w-4 h-4 text-indigo-600" />
          <span className="font-semibold text-slate-800">RAG Context:</span>
          {activeDocument ? (
            <span className="text-indigo-600 font-medium truncate max-w-md">
              {activeDocument.title} ({activeDocument.chunks.length} chunks indexed)
            </span>
          ) : (
            <span className="text-amber-600 font-medium">No document active — Using general AI study assistant</span>
          )}
        </div>
      </div>

      {/* Messages Stream */}
      <div className="flex-1 overflow-y-auto p-6 space-y-5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 shadow-xs">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Ask Your Study Notes</h3>
              <p className="text-xs text-slate-500 max-w-sm mt-1">
                Ask anything about the active notes. Answers are retrieved directly from document chunks using Gemini RAG.
              </p>
            </div>

            {/* Quick Sample Suggestions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-lg w-full pt-2">
              {samplePrompts.map((prompt, i) => (
                <button
                  key={i}
                  onClick={() => onSendMessage(prompt)}
                  className="text-left p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-400 rounded-xl text-xs text-slate-700 transition shadow-xs flex items-center space-x-2.5 group"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0 group-hover:scale-110 transition-transform" />
                  <span className="truncate">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.sender === 'user';
            return (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${isUser ? 'flex-row-reverse space-x-reverse' : ''}`}
              >
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold shrink-0 ${
                    isUser
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-indigo-500 text-white shadow-xs'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                <div
                  className={`max-w-[85%] rounded-2xl p-5 text-xs leading-relaxed ${
                    isUser
                      ? 'bg-indigo-600 text-white rounded-tr-none shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-800 rounded-tl-none shadow-xs'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1.5">
                    <span className={`font-bold text-[11px] ${isUser ? 'text-indigo-100' : 'text-slate-500'}`}>
                      {isUser ? 'You' : 'StudyMind Assistant'}
                    </span>
                    {!isUser && (
                      <button
                        onClick={() => handleCopy(msg.id, msg.text)}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded transition"
                        title="Copy answer"
                      >
                        {copiedId === msg.id ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}
                  </div>

                  <div className="whitespace-pre-wrap">{msg.text}</div>

                  {msg.sources && msg.sources.length > 0 && (
                    <div className="mt-3 pt-2.5 border-t border-slate-100 text-[10px] text-slate-400 flex items-center space-x-1 font-medium">
                      <Layers className="w-3 h-3 text-indigo-500 mr-1 shrink-0" />
                      <span>Retrieved from {msg.sources.length} document chunks</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {loading && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-indigo-500 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4 animate-bounce" />
            </div>
            <div className="bg-white border border-slate-200 rounded-2xl rounded-tl-none p-4 text-xs text-indigo-700 flex items-center space-x-2 shadow-xs">
              <div className="w-3.5 h-3.5 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <span>Retrieving relevant chunks & generating grounded answer...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input Bar */}
      <form onSubmit={handleSubmit} className="p-4 bg-slate-50 border-t border-slate-200 flex items-center space-x-2">
        <input
          type="text"
          placeholder={
            activeDocument
              ? `Ask a question about "${activeDocument.title}"...`
              : 'Ask any study question...'
          }
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          className="flex-1 bg-white border border-slate-300 rounded-xl px-4 py-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition"
        />
        <button
          type="submit"
          disabled={!input.trim() || loading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white p-3 rounded-xl shadow-xs transition"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};
