import React, { useState } from 'react';
import { Sparkles, ArrowRight, HelpCircle, Calendar, Terminal, Briefcase, MessageSquare } from 'lucide-react';
import { AgentRoute } from '../types';

interface SmartRouterBarProps {
  onRouteSubmit: (prompt: string, route: AgentRoute) => void;
  loading: boolean;
}

export const SmartRouterBar: React.FC<SmartRouterBarProps> = ({ onRouteSubmit, loading }) => {
  const [prompt, setPrompt] = useState('');

  const handleRoute = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || loading) return;

    try {
      const res = await fetch('/api/router', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      const detectedRoute: AgentRoute = data.route || 'CHAT';

      onRouteSubmit(prompt.trim(), detectedRoute);
      setPrompt('');
    } catch {
      onRouteSubmit(prompt.trim(), 'CHAT');
      setPrompt('');
    }
  };

  const routeBadges = [
    { label: 'Q&A Chat', icon: MessageSquare, color: 'text-indigo-400', example: 'Explain attention mechanism' },
    { label: 'Quiz', icon: HelpCircle, color: 'text-purple-400', example: 'Quiz me on chapter 1' },
    { label: 'Study Plan', icon: Calendar, color: 'text-emerald-400', example: '5-day study plan' },
    { label: 'Project', icon: Terminal, color: 'text-cyan-400', example: 'Project ideas for transformers' },
    { label: 'Career', icon: Briefcase, color: 'text-amber-400', example: 'Job roles for ML skills' },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm mb-6">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center space-x-2">
          <div className="p-1.5 rounded-lg bg-indigo-50 text-indigo-600 border border-indigo-100">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <span className="text-xs font-bold text-slate-900">Smart Intent Router</span>
          <span className="text-[11px] text-slate-500 hidden sm:inline">
            (Auto-routes your prompt to the right specialized agent)
          </span>
        </div>

        <div className="hidden md:flex items-center space-x-1.5">
          {routeBadges.map((b, i) => {
            const Icon = b.icon;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setPrompt(b.example)}
                className="text-[10px] bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-slate-700 transition flex items-center gap-1 font-medium"
              >
                <Icon className={`w-3 h-3 ${b.color}`} />
                <span>{b.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <form onSubmit={handleRoute} className="flex items-center space-x-2">
        <input
          type="text"
          placeholder='Try typing: "Quiz me on backpropagation", "Create a 7-day study plan", or "What job roles use this?"'
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={loading}
          className="flex-1 bg-slate-50 border border-slate-300 rounded-xl px-4 py-2.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-500/20 transition"
        />
        <button
          type="submit"
          disabled={!prompt.trim() || loading}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-xs px-5 py-2.5 rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span>Auto-Route</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
