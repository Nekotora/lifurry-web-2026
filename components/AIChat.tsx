
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/

import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendMessageToGemini } from '../services/geminiService';
import { ChatMessage, Language } from '../types';

interface AIChatProps {
  lang: Language;
}

const AIChat: React.FC<AIChatProps> = ({ lang }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const placeholders = {
    cn: '你好！我是云狸。想了解关于城里的居民或购票吗？',
    en: 'Hello! I am Yun Li. Ask me anything about residents or entry!',
    jp: 'こんにちは！雲狸です。住民や入街について何でも聞いてください。'
  };

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
     setMessages([{ role: 'model', text: placeholders[lang] }]);
  }, [lang]);

  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      const { scrollHeight, clientHeight } = chatContainerRef.current;
      chatContainerRef.current.scrollTo({ top: scrollHeight - clientHeight, behavior: 'smooth' });
    }
  };

  useEffect(() => { scrollToBottom(); }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMessage: ChatMessage = { role: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    const responseText = await sendMessageToGemini(input, lang);
    setMessages(prev => [...prev, { role: 'model', text: responseText }]);
    setIsLoading(false);
  };

  return (
    <div className="fixed bottom-4 right-4 md:bottom-6 md:right-6 z-[150] flex flex-col items-end pointer-events-auto">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="mb-4 w-[90vw] md:w-96 bg-white/95 backdrop-blur-xl border border-yellow-200 rounded-[2rem] overflow-hidden shadow-2xl shadow-yellow-900/10 flex flex-col"
          >
            {/* Header */}
            <div className="bg-yellow-500 p-5 flex justify-between items-center text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay pointer-events-none"></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-12 h-12 rounded-full border-[3px] border-white/50 overflow-hidden shadow-sm bg-yellow-200">
                   {/* Yun Li Avatar Placeholder */}
                   <img src="https://images.unsplash.com/photo-1542353436-312f0e1f67ff?w=800&q=80" alt="Yun Li" className="w-full h-full object-cover" />
                </div>
                <div>
                  <h3 className="font-bold text-lg leading-tight">云狸</h3>
                  <p className="text-[10px] uppercase tracking-wider opacity-90 font-bold bg-white/20 px-2 py-0.5 rounded-full inline-block mt-1">狸想城客服平台</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white/70 hover:text-white transition-colors relative z-10" data-hover="true">
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Chat Area */}
            <div ref={chatContainerRef} className="h-64 md:h-80 overflow-y-auto p-5 space-y-4 bg-[#fffdf9]">
              {messages.map((msg, idx) => (
                <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${msg.role === 'user' ? 'bg-yellow-500 text-white shadow-md rounded-br-none' : 'bg-white text-emerald-950 border border-yellow-100 shadow-sm rounded-bl-none'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-xs text-yellow-600/50 font-bold pl-2">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce" />
                  <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce delay-75" />
                  <div className="w-2 h-2 bg-yellow-400 rounded-full animate-bounce delay-150" />
                </div>
              )}
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-yellow-100 bg-white relative z-10">
              <div className="flex gap-2 bg-yellow-50 rounded-full px-5 py-1 border border-yellow-100 focus-within:border-yellow-300 transition-colors">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder={lang === 'cn' ? '输入您的问题...' : 'Type a message...'}
                  className="flex-1 bg-transparent text-emerald-950 placeholder-yellow-900/30 text-sm focus:outline-none py-3 font-medium"
                />
                <button onClick={handleSend} disabled={isLoading || !input.trim()} className="text-yellow-500 hover:text-yellow-600 transition-colors"><Send className="w-5 h-5" /></button>
              </div>
              <div className="text-center mt-3">
                <p className="text-[9px] font-black text-yellow-900/20 uppercase tracking-[0.2em]">POWERED BY 次元箱</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-14 h-14 md:w-16 md:h-16 rounded-full bg-yellow-500 flex items-center justify-center shadow-xl border-4 border-white z-[151] shadow-yellow-600/20 text-white"
        data-hover="true"
      >
        {isOpen ? <X /> : <MessageCircle />}
      </motion.button>
    </div>
  );
};

export default AIChat;
