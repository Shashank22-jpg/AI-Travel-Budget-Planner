import React, { useState } from 'react';
import { Send, Bot, User, Sparkles, Compass, Lightbulb, ShieldCheck } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { generateAiResponse } from '../services/aiService';

export const AiAssistantPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const [messages, setMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([
    { sender: 'ai', text: 'Hello! I am your Travel Budget AI Advisor. Ask me anything about trip costs, date recommendations, hotel tips, or cheap transport routes!' }
  ]);
  const [input, setInput] = useState('');

  const suggestions = [
    'How can I save money on a trip to Manali?',
    'What is the best month to visit Goa on a budget?',
    'Flight vs Train cost comparison for Paris trip',
    'Top 5 budget food options in Dubai'
  ];

  const handleSend = (textToSend?: string) => {
    const text = textToSend || input;
    if (!text.trim()) return;

    const userMsg = { sender: 'user' as const, text };
    const replyText = generateAiResponse(text);
    const aiMsg = { sender: 'ai' as const, text: replyText };

    setMessages(prev => [...prev, userMsg, aiMsg]);
    if (!textToSend) setInput('');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-6 animate-fade-in">
      <div className="text-center space-y-2">
        <Badge variant="purple"><Sparkles className="w-3 h-3 mr-1 inline" /> AI Advisor Dedicated Suite</Badge>
        <h1 className="text-3xl font-extrabold text-white">Interactive AI Travel Planning Assistant</h1>
        <p className="text-xs text-slate-400">Get instant answers on budget trade-offs, season scores, and flight vs train choices.</p>
      </div>

      <div className="flex flex-wrap gap-2 justify-center">
        {suggestions.map((s, i) => (
          <button
            key={i}
            onClick={() => handleSend(s)}
            className="text-xs bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-sky-500/50 px-3 py-1.5 rounded-full transition-all"
          >
            💡 {s}
          </button>
        ))}
      </div>

      <Card className="p-6 border-slate-800 flex flex-col h-[500px]">
        <div className="flex-1 overflow-y-auto space-y-4 pr-2">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.sender === 'ai' && (
                <div className="w-8 h-8 rounded-xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
                  <Bot className="w-4 h-4" />
                </div>
              )}
              <div className={`p-4 rounded-2xl max-w-md text-xs leading-relaxed ${
                m.sender === 'user' ? 'bg-sky-500 text-slate-950 font-medium' : 'bg-slate-950 border border-slate-800 text-slate-200'
              }`}>
                {m.text}
              </div>
              {m.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
        </div>

        <div className="pt-4 border-t border-slate-800 flex gap-3 mt-4">
          <input
            type="text"
            placeholder="Ask your travel question..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSend()}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs text-white focus:outline-none focus:border-sky-500"
          />
          <Button variant="gradient" size="md" onClick={() => handleSend()}>
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
};