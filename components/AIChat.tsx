
import React, { useState, useRef, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendMessageToGemini } from '../services/geminiService';
import { ChatMessage, Language } from '../types';

interface AIChatProps {
  lang: Language;
  isOpen?: boolean;
  onToggle?: (open: boolean) => void;
  hideTrigger?: boolean;
}

const AIChat: React.FC<AIChatProps> = ({ lang, isOpen: externalIsOpen, onToggle, hideTrigger }) => {
  const [internalIsOpen, setInternalIsOpen] = useState(false);

  const isControlled = externalIsOpen !== undefined;
  const isOpen = isControlled ? externalIsOpen : internalIsOpen;

  const handleClose = () => {
    if (isControlled && onToggle) {
      onToggle(false);
    } else {
      setInternalIsOpen(false);
    }
  };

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
    <>
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center pointer-events-auto">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={handleClose}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal Container */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-[800px] max-w-[90vw] h-[600px] max-h-[85vh] bg-white rounded-xl overflow-hidden shadow-2xl flex flex-col"
            >
              {/* Header */}
              <div className="bg-[#FDB933] h-[100px] relative flex items-center px-8 justify-between flex-shrink-0">
                {/* Dots Pattern Overlay */}
                <div className="absolute inset-0 opacity-30 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 2px, transparent 2.5px)', backgroundSize: '12px 12px' }}></div>

                <div className="relative z-10 flex items-center gap-5">

                  <div className="flex flex-col items-start gap-1">
                    <h2 className="text-white text-3xl font-black tracking-wide">云狸</h2>
                    <span className="bg-[#5c5c5c] text-white text-[10px] font-bold px-1.5 py-0.5 leading-none">理想城客服系统</span>
                  </div>
                </div>

                <button
                  onClick={handleClose}
                  className="relative z-10 text-white/80 hover:text-white transition-colors p-2 hover:bg-white/10 rounded-full"
                >
                  <X className="w-6 h-6 stroke-[3px]" />
                </button>
              </div>

              {/* Chat Body */}
              <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-8 space-y-6 bg-white">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex items-start gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0 border border-gray-100">
                      {msg.role === 'model' ? (
                        <img src="/images/yunli_correct.png" alt="Icon" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-500 font-bold text-xs">U</div>
                      )}
                    </div>
                    <div className={`max-w-[70%] p-4 rounded-xl text-[15px] leading-relaxed relative ${msg.role === 'user'
                      ? 'bg-white border border-gray-200 text-gray-800' // User bubble per design screenshot seems simple
                      : 'bg-white border border-gray-200 text-gray-800'
                      }`}>
                      {/* Note: The design screenshot shows simple speech bubbles. I'm making it clean. */}
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isLoading && (
                  <div className="flex items-center gap-2 pl-14">
                    <span className="text-sm text-gray-400">Thinking...</span>
                  </div>
                )}
              </div>

              {/* Footer / Input Area */}
              <div className="p-6 bg-white border-t border-gray-100 flex-shrink-0">
                <div className="bg-[#F8F5F0] rounded-lg flex items-center px-4 py-3 gap-3 mb-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                    placeholder={lang === 'cn' ? '输入您的问题...' : 'Type your question...'}
                    className="flex-1 bg-transparent border-none outline-none text-gray-700 placeholder-gray-400 font-medium"
                  />
                  <button onClick={handleSend} className="text-gray-400 hover:text-[#FDB933] transition-colors">
                    <Send className="w-5 h-5 -rotate-45 translate-y-[-2px]" />
                  </button>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-gray-300 font-bold tracking-widest uppercase">POWERED BY 次元箱</p>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AIChat;
