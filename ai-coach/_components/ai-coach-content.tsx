'use client';
import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Send, Bot, User, Sparkles } from 'lucide-react';

interface Message {
  id: string;
  role: string;
  content: string;
}

const quickChips = [
  'Bu hafta nasıl gidiyorum?',
  'Yarın ne çalışmalıyım?',
  'En zayıf konum ne?',
  'Motivasyon ver',
  'Disiplin planı yap',
];

export default function AiCoachContent() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await fetch('/api/ai-coach');
        if (res.ok) {
          const data = await res.json();
          setMessages((data ?? []).map((m: any) => ({ id: m?.id ?? Math.random().toString(), role: m?.role ?? 'user', content: m?.content ?? '' })));
        }
      } catch {}
      setLoading(false);
    };
    fetchMessages();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text?.trim() || isStreaming) return;
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text.trim() };
    setMessages((prev: Message[]) => [...(prev ?? []), userMsg]);
    setInput('');
    setIsStreaming(true);

    const aiMsg: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: '' };
    setMessages((prev: Message[]) => [...(prev ?? []), aiMsg]);

    try {
      const res = await fetch('/api/ai-coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text.trim() }),
      });

      if (!res.ok) {
        setMessages((prev: Message[]) => prev.map((m: Message) => m.id === aiMsg.id ? { ...m, content: 'Bir hata oluştu. Lütfen tekrar deneyin.' } : m));
        setIsStreaming(false);
        return;
      }

      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      let partialRead = '';

      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        partialRead += decoder.decode(value, { stream: true });
        const lines = partialRead.split('\n');
        partialRead = lines.pop() ?? '';
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const data = line.slice(6);
            if (data === '[DONE]') break;
            try {
              const parsed = JSON.parse(data);
              const content = parsed?.content ?? '';
              if (content) {
                setMessages((prev: Message[]) =>
                  prev.map((m: Message) => m.id === aiMsg.id ? { ...m, content: m.content + content } : m)
                );
              }
            } catch {}
          }
        }
      }
    } catch {
      setMessages((prev: Message[]) => prev.map((m: Message) => m.id === aiMsg.id ? { ...m, content: 'Bağlantı hatası. Lütfen tekrar deneyin.' } : m));
    }
    setIsStreaming(false);
  };

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-8rem)] flex flex-col">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center">
          <Bot className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold">AI Koç</h1>
          <p className="text-xs text-gray-400">YKS hazırlık koçun, her zaman yanında</p>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollContainerRef} className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        {(messages ?? []).length === 0 && !loading && (
          <div className="text-center py-16">
            <Sparkles className="w-10 h-10 text-orange-500 mx-auto mb-4 opacity-50" />
            <p className="text-gray-400 text-sm">AI Koç&apos;a bir soru sor veya aşağıdaki önerilerden birini seç</p>
          </div>
        )}
        {(messages ?? []).map((msg: Message) => (
          <motion.div key={msg.id} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'assistant' && (
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-500 to-orange-700 flex items-center justify-center flex-shrink-0">
                <Bot className="w-4 h-4" />
              </div>
            )}
            <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${msg.role === 'user' ? 'bg-orange-500/20 text-white' : 'glass-card'}`}>
              {msg.content || (isStreaming && msg.role === 'assistant' ? <span className="animate-pulse text-gray-400">Yazıyor...</span> : '')}
            </div>
            {msg.role === 'user' && (
              <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4" />
              </div>
            )}
          </motion.div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Chips */}
      {(messages ?? []).length === 0 && (
        <div className="flex flex-wrap gap-2 mb-4">
          {quickChips.map((chip: string) => (
            <button key={chip} onClick={() => sendMessage(chip)} className="px-3 py-1.5 rounded-full text-xs bg-white/5 hover:bg-orange-500/10 hover:text-orange-500 transition-all border border-white/10">{chip}</button>
          ))}
        </div>
      )}

      {/* Input */}
      <div className="glass-card rounded-2xl p-3 flex items-center gap-3">
        <input value={input} onChange={(e: any) => setInput(e.target.value)} onKeyDown={(e: any) => e.key === 'Enter' && sendMessage(input)} placeholder="AI Koç'a sor..." disabled={isStreaming} className="flex-1 bg-transparent text-sm focus:outline-none placeholder-gray-500 disabled:opacity-50" />
        <button onClick={() => sendMessage(input)} disabled={isStreaming || !input?.trim()} className="p-2 rounded-xl bg-orange-500 hover:bg-orange-600 transition-colors disabled:opacity-30">
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
