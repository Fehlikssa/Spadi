
import React, { useState, useEffect, useCallback } from 'react';
import { useTheme } from './hooks/useTheme';
import { ChatWindow } from './components/ChatWindow';
import { ThemeToggle } from './components/ThemeToggle';
import { AuthModal } from './components/AuthModal';
import { createChatSession, sendMessageToAI } from './services/geminiService';
import type { Message } from './types';
import type { Chat } from '@google/genai';

const GUEST_QUERY_LIMIT = 10;
const INITIAL_MESSAGES: Message[] = [
  {
    id: '1',
    role: 'model',
    text: "Hello! I'm Spadi, your personal study assistant. How can I help you with your assignments or projects today?",
  },
];

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [isLoading, setIsLoading] = useState(false);
  const [chat, setChat] = useState<Chat | null>(null);

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('signup');

  // Guest State
  const [guestQueryCount, setGuestQueryCount] = useState<number>(() =>
    parseInt(localStorage.getItem('guestQueryCount') || '0', 10)
  );
  
  const limitReached = guestQueryCount >= GUEST_QUERY_LIMIT && !isAuthenticated;

  // Effect for initializing user from localStorage
  useEffect(() => {
    const loggedInUser = localStorage.getItem('spadiUser');
    if (loggedInUser) {
      handleLoginSuccess(loggedInUser);
    }
  }, []);

  // Effect for initializing chat session
  useEffect(() => {
    const userHistory = currentUser ? JSON.parse(localStorage.getItem(`spadiHistory_${currentUser}`) || '[]') : [];
    // Convert message format to chat history format
    const formattedHistory = userHistory.map((msg: Message) => ({
        role: msg.role,
        parts: [{ text: msg.text }],
    }));
    const newChat = createChatSession(formattedHistory);
    setChat(newChat);
    
    if (currentUser && userHistory.length > 0) {
      setMessages(userHistory);
    } else {
      setMessages(INITIAL_MESSAGES);
    }
  }, [currentUser]);
  
  // Effect to save messages to localStorage for logged-in user
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      // Don't save the initial welcome message if it's the only one
      if (messages.length > 1) {
        localStorage.setItem(`spadiHistory_${currentUser}`, JSON.stringify(messages));
      }
    }
  }, [messages, isAuthenticated, currentUser]);

  // Effect to show auth modal when guest limit is reached
  useEffect(() => {
    if (limitReached) {
      setAuthMode('signup');
      setShowAuthModal(true);
    }
  }, [limitReached]);
  
  const handleSendMessage = useCallback(async (inputText: string) => {
    if (!inputText.trim() || isLoading || limitReached || !chat) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      text: inputText,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    if (!isAuthenticated) {
      const newCount = guestQueryCount + 1;
      setGuestQueryCount(newCount);
      localStorage.setItem('guestQueryCount', newCount.toString());
    }

    try {
      const responseText = await sendMessageToAI(chat, inputText);
      const modelMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: responseText,
      };
      setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error('Error sending message to AI:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        text: "Sorry, I'm having trouble connecting right now. Please try again later.",
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  }, [isLoading, limitReached, guestQueryCount, isAuthenticated, chat]);

  const handleLoginSuccess = (email: string) => {
    setIsAuthenticated(true);
    setCurrentUser(email);
    localStorage.setItem('spadiUser', email);
    setShowAuthModal(false);
  };
  
  const handleLogout = () => {
    // Save final chat before logging out
    if (currentUser) {
       localStorage.setItem(`spadiHistory_${currentUser}`, JSON.stringify(messages));
    }
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('spadiUser');
    setMessages(INITIAL_MESSAGES); // Reset to welcome message
  };

  const openAuthModal = (mode: 'login' | 'signup') => {
    setAuthMode(mode);
    setShowAuthModal(true);
  };
  
  return (
    <main className="bg-[#cfffcf] dark:bg-black text-[#016303] dark:text-[#02b305] font-sans transition-colors duration-500">
      <div className="flex flex-col h-screen">
        <header className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-800 shadow-sm sticky top-0 bg-white/30 dark:bg-black/30 backdrop-blur-sm z-10">
          <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-[#016303] to-green-500 dark:from-[#02b305] dark:to-emerald-400">
            Spadi
          </h1>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
               <button onClick={handleLogout} className="text-sm font-medium hover:underline">Log Out</button>
            ) : (
              <>
                <button onClick={() => openAuthModal('login')} className="text-sm font-medium hover:underline">Log In</button>
                <button onClick={() => openAuthModal('signup')} className="px-4 py-2 rounded-full bg-gradient-to-br from-[#016303] to-green-500 dark:from-[#02b305] dark:to-emerald-400 text-white text-sm font-bold transition-transform hover:scale-105">Sign Up</button>
              </>
            )}
            <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
          </div>
        </header>

        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          onSendMessage={handleSendMessage}
          limitReached={limitReached}
        />
      </div>
      {showAuthModal && (
        <AuthModal 
          initialMode={authMode} 
          onClose={() => setShowAuthModal(false)}
          onSuccess={handleLoginSuccess}
        />
      )}
    </main>
  );
}
