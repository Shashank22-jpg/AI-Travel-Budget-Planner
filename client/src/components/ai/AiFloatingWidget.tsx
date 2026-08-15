import React, { useState } from 'react';
import { Bot, Sparkles, X, Send, ArrowRight, Lightbulb } from 'lucide-react';
import { Button } from '../ui/Button';
import { generateAiResponse } from '../../services/aiService';

interface AiFloatingWidgetProps {
  onNavigate: (page: string) => void;
}

export const AiFloatingWidget: React.FC<AiFloatingWidgetProps> = ({ onNavigate }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: 'Hi! Need travel recommendations or budget tips? Ask me anything!' }
  ]);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    const userMsg = { sender: 'user' as const, text: input };
    const replyText = generateAiResponse(input);
    const aiMsg = { sender: 'ai' as const, text: replyText };

    setMessages(prev => [...prev, userMsg, aiMsg]);
    setInput('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="w-80 sm:w-96 h-[460px] bg-slate-900/95 backdrop-blur-2xl border border-sky-500/30 rounded-3xl shadow-2xl flex flex-col overflow-hidden animate-fade-in">
          
          <div className="p-4 bg-gradient-to-r from-sky-950 to-slate-900 border-b border-slate-800 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white flex items-center gap-1">
                  AI Travel Advisor <Sparkles className="w-3 h-3 text-sky-400" />
                </h4>
                <span className="text-[10px] text-slate-400">Online • Smart Optimizer</span>
              </div>
            </div>

            <button onClick={() => setIsOpen(false)} className="text-slate-400 hover:text-white p-1">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`p-3 rounded-2xl max-w-[85%] leading-relaxed ${
                  m.sender === 'user' 
                    ? 'bg-sky-500 text-slate-950 font-semibold' 
                    : 'bg-slate-950 text-slate-200 border border-slate-800'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 border-t border-slate-800 bg-slate-950/80 space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ask about cheap dates, transport..."
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend()}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-500"
              />
              <button 
                onClick={handleSend}
                className="w-9 h-9 rounded-xl bg-sky-500 text-slate-950 flex items-center justify-center hover:bg-sky-400 transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
            
            <button 
              onClick={() => { setIsOpen(false); onNavigate('ai-assistant'); }}
              className="w-full text-center text-[10px] text-sky-400 hover:underline flex items-center justify-center gap-1"
            >
              Open Full AI Dedicated Suite <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="group flex items-center gap-3 bg-gradient-to-r from-sky-500 via-teal-400 to-indigo-500 text-slate-950 font-extrabold px-5 py-3.5 rounded-full shadow-2xl shadow-sky-500/30 hover:scale-105 transition-all duration-300"
        >
          <Bot className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          <span className="text-xs tracking-wider">Ask AI Advisor</span>
          <Sparkles className="w-4 h-4 animate-bounce text-slate-950" />
        </button>
      )}
    </div>
  );
};