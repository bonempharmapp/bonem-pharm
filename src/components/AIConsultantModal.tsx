import React, { useState, useRef, useEffect } from 'react';
import { X, Send, Bot, User, Sparkles, AlertCircle, RefreshCw, ShieldCheck } from 'lucide-react';
import { useStore } from '../store/useStore';
import { ChatMessage } from '../types';
import { triggerHaptic } from '../lib/telegram';

export const AIConsultantModal: React.FC = () => {
  const { isAIConsultOpen, setAIConsultOpen } = useStore();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-1',
      sender: 'ai',
      text: 'Hello! I am your Bonem AI Licensed Pharmacist Assistant. How can I help you today? Ask me about drug active ingredients, dosages, contraindications, or prescription requirements.',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const suggestedQuestions = [
    'Is Amoxicillin safe to take with Ibuprofen?',
    'What vitamins help boost immune system in winter?',
    'Do I need a prescription for Augmentin in Tashkent?',
    'What medicine relieves acute tension headache?',
  ];

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  if (!isAIConsultOpen) return null;

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText || input;
    if (!textToSend.trim() || isLoading) return;

    triggerHaptic('medium');

    const userMsg: ChatMessage = {
      id: `usr-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/gemini/consult', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: textToSend,
          chatHistory: messages,
        }),
      });

      const data = await response.json();

      if (data.success && data.reply) {
        triggerHaptic('success');
        const aiMsg: ChatMessage = {
          id: `ai-${Date.now()}`,
          sender: 'ai',
          text: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages((prev) => [...prev, aiMsg]);
      } else {
        throw new Error(data.error || 'Unable to consult AI Pharmacist');
      }
    } catch (err: unknown) {
      triggerHaptic('error');
      const errText = err instanceof Error ? err.message : 'Connection error';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'ai',
          text: `I apologize, but I encountered an error consulting our medical database: ${errText}. Please try again shortly.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="bg-white w-full max-w-lg h-[92vh] sm:h-[85vh] rounded-t-3xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden relative">
        {/* Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#00A651] flex items-center justify-center text-white shadow-md shadow-[#00A651]/30">
              <Bot className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-sm text-white leading-none">Bonem AI Pharmacist</h3>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <span className="text-[10px] text-emerald-400 font-medium">Licensed Medical Assistant</span>
            </div>
          </div>

          <button
            onClick={() => {
              triggerHaptic('light');
              setAIConsultOpen(false);
            }}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-[#00A651] text-white flex items-center justify-center shrink-0 text-xs shadow-sm mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-[85%] rounded-2xl p-4 shadow-sm text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-[#00A651] text-white font-medium rounded-tr-none'
                    : 'bg-white text-slate-800 border border-slate-200/80 rounded-tl-none'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>
                <span
                  className={`text-[9px] block mt-1.5 text-right ${
                    msg.sender === 'user' ? 'text-emerald-100' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </span>
              </div>

              {msg.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 text-xs shadow-sm mt-1">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-3 items-center text-slate-500 text-xs bg-white p-3.5 rounded-2xl border border-slate-200 max-w-[80%] shadow-sm">
              <RefreshCw className="w-4 h-4 animate-spin text-[#00A651]" />
              <span>Analyzing medical database...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Quick Questions */}
        {messages.length < 3 && (
          <div className="p-3 bg-slate-100/80 border-t border-slate-200/80 overflow-x-auto no-scrollbar flex gap-2">
            {suggestedQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSendMessage(q)}
                className="px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 text-slate-700 hover:text-[#00A651] text-[11px] font-medium whitespace-nowrap border border-slate-200 hover:border-[#00A651]/40 transition-all shadow-2xs"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {/* Input Footer */}
        <div className="p-3 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about medicines, dosages, side effects..."
              className="flex-1 bg-slate-100 text-slate-900 text-xs sm:text-sm px-4 py-3 rounded-2xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#00A651] transition-all"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-3 rounded-2xl bg-[#00A651] hover:bg-[#008c44] disabled:opacity-40 text-white font-bold transition-all shadow-md shadow-[#00A651]/20 active:scale-95"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>

          <div className="flex items-center justify-center gap-1 text-[10px] text-slate-400 mt-2">
            <ShieldCheck className="w-3 h-3 text-[#00A651]" />
            <span>AI consultation is for informational guidance only.</span>
          </div>
        </div>
      </div>
    </div>
  );
};
