import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquareText,
  Send,
  Sparkles,
  Bot,
  User as UserIcon,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import { api } from '../services/api';
import { User, UserProfile, NutritionTarget } from '../types';

interface AIChatPageProps {
  user: User;
  profile: UserProfile | null;
  target: NutritionTarget | null;
}

interface ChatMessage {
  id?: string;
  role: 'user' | 'assistant';
  content: string;
}

export const AIChatPage: React.FC<AIChatPageProps> = ({ user, profile, target }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadChatHistory();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const loadChatHistory = async () => {
    try {
      const res = await api.ai.getChatHistory('general_chat');
      if (res.messages && res.messages.length > 0) {
        setMessages(
          res.messages.map((m) => ({
            role: m.role as 'user' | 'assistant',
            content: m.content,
          }))
        );
      } else {
        // Initial greeting
        setMessages([
          {
            role: 'assistant',
            content: `Hello ${user.name.split(' ')[0]}! 👋 I'm your FitWise AI coach.\n\nI'm grounded with your personalized stats (Goal: ${profile?.fitnessGoal.replace('_', ' ')}, ${target?.dailyCalories} kcal, ${target?.dailyProteinGrams}g protein). Ask me anything about post-workout nutrition, food substitutions, budget meals, or workout adjustments!`,
          },
        ]);
      }
    } catch (err) {
      console.error('Error loading chat history:', err);
    }
  };

  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputMessage;
    if (!text.trim() || loading) return;

    const newMsg: ChatMessage = { role: 'user', content: text.trim() };
    setMessages((prev) => [...prev, newMsg]);
    setInputMessage('');
    setLoading(true);

    try {
      const res = await api.ai.chat(text.trim());
      setMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Sorry, I encountered an issue processing your request. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      {/* Header */}
      <div>
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
          <Bot className="w-3.5 h-3.5" />
          <span>Grounded AI Fitness Assistant</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white tracking-tight">
          Ask Your FitWise AI Coach
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Personalized fitness and nutrition advice grounded with your biometrics, budget, and targets.
        </p>
      </div>

      {/* Grounded Profile Context Pill */}
      <div className="p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-800 dark:text-emerald-300 font-medium">
        <div className="flex items-center gap-2">
          <Lightbulb className="w-4 h-4 text-emerald-500 shrink-0" />
          <span>
            Active Context: {profile?.weightKg}kg • Goal: <strong className="capitalize">{profile?.fitnessGoal.replace('_', ' ')}</strong> • Target: <strong>{target?.dailyCalories} kcal</strong> ({target?.dailyProteinGrams}g Protein) • Diet: <strong>{profile?.dietaryPreference.replace('_', ' ')}</strong>
          </span>
        </div>
      </div>

      {/* Chat Container */}
      <div className="fit-card rounded-3xl bg-white/70 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-800 flex flex-col h-[520px] overflow-hidden">
        {/* Messages List */}
        <div className="flex-1 p-6 overflow-y-auto space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-3 ${
                m.role === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {m.role === 'assistant' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0 shadow-md">
                  FW
                </div>
              )}

              <div
                className={`max-w-xl p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-tr-none shadow-md shadow-emerald-500/15'
                    : 'bg-slate-100 dark:bg-slate-900/80 text-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200/60 dark:border-slate-800'
                }`}
              >
                {m.content}
              </div>

              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-700 dark:text-slate-200 text-xs font-bold shrink-0">
                  {user.name ? user.name[0].toUpperCase() : 'U'}
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                FW
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-100 dark:bg-slate-900/80 rounded-tl-none text-xs text-slate-400 animate-pulse">
                FitWise AI is thinking...
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggestion Chips */}
        <div className="p-3 bg-slate-50 dark:bg-slate-900/50 border-t border-slate-200 dark:border-slate-800 flex items-center overflow-x-auto gap-2 scrollbar-none">
          {[
            'How much protein should I eat?',
            'What should I eat after workout?',
            'I don\'t eat eggs. What can replace them?',
            'I have only $5 for dinner. What can I eat?',
            'I missed my workout today. What should I do?',
          ].map((prompt, i) => (
            <button
              key={i}
              type="button"
              onClick={() => handleSendMessage(prompt)}
              className="px-3 py-1.5 rounded-xl bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-xs whitespace-nowrap border border-slate-200 dark:border-slate-700 hover:border-emerald-500 transition-all font-medium"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Chat Input Bar */}
        <div className="p-4 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-3">
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleSendMessage();
            }}
            placeholder="Ask your coach anything about food, macros, substitutions, or workouts..."
            className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />

          <button
            type="button"
            disabled={loading || !inputMessage.trim()}
            onClick={() => handleSendMessage()}
            className="w-11 h-11 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 hover:opacity-95 transition-all disabled:opacity-50 shrink-0"
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
