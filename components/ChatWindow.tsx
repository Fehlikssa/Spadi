
import React, { useRef, useEffect, useState, FormEvent } from 'react';
import type { Message } from '../types';
import { SendIcon, UserIcon, BotIcon } from './icons';

interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  onSendMessage: (text: string) => void;
  limitReached: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isLoading, onSendMessage, limitReached }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [inputText, setInputText] = useState('');

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSendMessage(inputText);
    setInputText('');
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
            {msg.role === 'model' && (
              <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gradient-to-br from-[#02b305] to-emerald-400 flex items-center justify-center text-white">
                <BotIcon className="w-5 h-5" />
              </div>
            )}
            <div
              className={`max-w-xl p-3 rounded-2xl shadow-md transition-colors duration-500 ${
                msg.role === 'user'
                  ? 'bg-green-600 dark:bg-green-700 text-white rounded-br-none'
                  : 'bg-white/80 dark:bg-gray-800/80 rounded-bl-none'
              }`}
            >
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
             {msg.role === 'user' && (
              <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center">
                 <UserIcon className="w-5 h-5" />
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="flex items-start gap-4">
            <div className="w-8 h-8 flex-shrink-0 rounded-full bg-gradient-to-br from-[#02b305] to-emerald-400 flex items-center justify-center text-white">
                 <BotIcon className="w-5 h-5" />
            </div>
            <div className="max-w-xl p-3 rounded-2xl bg-white/80 dark:bg-gray-800/80 rounded-bl-none shadow-md">
              <div className="flex items-center space-x-2">
                <span className="h-2 w-2 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="h-2 w-2 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="h-2 w-2 bg-current rounded-full animate-bounce"></span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white/50 dark:bg-black/50 backdrop-blur-sm">
        <form onSubmit={handleSubmit} className="flex items-center gap-2 max-w-4xl mx-auto">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={limitReached ? "You've reached the guest limit." : "Ask Spadi anything..."}
            disabled={isLoading || limitReached}
            className="w-full px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-[#02b305] transition-all duration-300 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isLoading || !inputText.trim() || limitReached}
            className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-[#016303] to-green-500 dark:from-[#02b305] dark:to-emerald-400 text-white flex items-center justify-center transition-all duration-300 hover:scale-110 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
          >
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
};
