
import React, { useState, FormEvent } from 'react';
import { CloseIcon } from './icons';

interface AuthModalProps {
  initialMode: 'login' | 'signup';
  onClose: () => void;
  onSuccess: (email: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ initialMode, onClose, onSuccess }) => {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const isLogin = mode === 'login';

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setError('');
    // --- MOCK AUTH ---
    // In a real app, this would involve an API call.
    // For this demo, we'll just simulate a successful login/signup.
    // We can also store a mock user list in localStorage.
    if (isLogin) {
        const existingUser = localStorage.getItem(`spadiPassword_${email}`);
        if (existingUser === password) {
            onSuccess(email);
        } else {
            setError('Invalid email or password.');
        }
    } else { // Sign up
        const existingUser = localStorage.getItem(`spadiPassword_${email}`);
        if (existingUser) {
            setError('An account with this email already exists.');
        } else {
            localStorage.setItem(`spadiPassword_${email}`, password);
            onSuccess(email);
        }
    }
  };

  const toggleMode = () => {
    setError('');
    setMode(isLogin ? 'signup' : 'login');
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-[#cfffcf] dark:bg-gray-900 text-[#016303] dark:text-[#02b305] p-8 rounded-2xl shadow-2xl max-w-md w-full mx-4 border-2 border-green-500/50 dark:border-[#02b305]/50 relative">
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-gray-500 hover:text-gray-800 dark:hover:text-gray-200 transition-colors"
          aria-label="Close authentication form"
        >
          <CloseIcon className="w-6 h-6" />
        </button>

        <h2 className="text-3xl font-bold mb-4 text-center">{isLogin ? 'Welcome Back!' : 'Create Your Account'}</h2>
        <p className="text-center mb-6 text-sm text-gray-600 dark:text-gray-400">
          {isLogin ? "Log in to access your chat history." : "Sign up for unlimited queries and saved history."}
        </p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address"
            className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#02b305] transition-all duration-300"
          />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Password"
            className="w-full px-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 focus:outline-none focus:ring-2 focus:ring-[#02b305] transition-all duration-300"
          />
          
          {error && <p className="text-red-500 text-sm text-center">{error}</p>}

          <button type="submit" className="w-full px-6 py-3 rounded-full bg-gradient-to-br from-[#016303] to-green-500 dark:from-[#02b305] dark:to-emerald-400 text-white font-bold text-lg transition-transform duration-300 hover:scale-105">
            {isLogin ? 'Log In' : 'Sign Up'}
          </button>
        </form>

         <p className="w-full mt-4 text-sm text-center text-gray-600 dark:text-gray-400">
          {isLogin ? "Don't have an account?" : "Already have an account?"}
          <button onClick={toggleMode} className="font-bold hover:underline ml-1">
            {isLogin ? "Sign Up" : "Log In"}
          </button>
        </p>
      </div>
    </div>
  );
};
