
import React, { useState, useRef, useEffect } from 'react';
import { X, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { sendMessageToGemini } from '../services/geminiService';
import { ChatMessage } from '../types';

interface AIChatProps {
  isOpen?: boolean;
  onToggle?: (open: boolean) => void;
  hideTrigger?: boolean;
  userAvatar?: string;
}

const AIChat: React.FC<AIChatProps> = ({ isOpen: externalIsOpen, onToggle, hideTrigger, userAvatar }) => {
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

  const initialMessage = '你好！我是云狸。想了解关于城里的居民或购票吗？';

  const [messages, setMessages] = useState<ChatMessage[]>([]);

  useEffect(() => {
    setMessages([{ role: 'model', text: initialMessage }]);
  }, []);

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

    const responseText = await sendMessageToGemini(input, 'cn');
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
              <div className="bg-[#FDB933] h-[100px] relative flex items-center px-4 sm:px-8 justify-between flex-shrink-0">
                {/* Dots Pattern removed */}

                <div className="relative z-10 flex items-center gap-5">

                  <div className="flex flex-col items-start gap-1">
                    <h2 className="text-white font-black tracking-wide" style={{ fontSize: 20 }}>云狸</h2>
                    <span className="bg-[#5c5c5c] text-white font-bold px-1.5 py-0.5 leading-none" style={{ fontSize: 14 }}>狸想城客服系统</span>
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
              <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-4 sm:space-y-6 bg-white">
                {messages.map((msg, idx) => (
                  <div key={idx} className={`flex items-start gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex-shrink-0 border border-gray-100">
                      {msg.role === 'model' ? (
                        <img src="/images/yunli_correct.png" alt="Icon" className="w-full h-full object-cover" />
                      ) : userAvatar ? (
                        <img src={userAvatar} alt="User" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-500 font-bold text-xs">U</div>
                      )}
                    </div>
                    <div style={{ fontFamily: '"Source Han Sans SC", "Noto Sans SC", sans-serif' }} className={`max-w-[80%] sm:max-w-[70%] p-3 sm:p-4 rounded-xl text-[14px] leading-relaxed relative ${msg.role === 'user'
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
                    placeholder="输入您的问题..."
                    className="flex-1 bg-transparent border-none outline-none text-gray-700 placeholder-gray-400 font-medium text-[14px]"
                    style={{ fontFamily: '"Source Han Sans SC", "Noto Sans SC", sans-serif' }}
                  />
                  <button onClick={handleSend} className="hover:opacity-80 transition-opacity">
                    <img src="/images/send_icon.png" alt="发送" className="w-6 h-6 object-contain" />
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
