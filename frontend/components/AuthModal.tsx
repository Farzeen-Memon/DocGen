'use client';

import React, { useState } from 'react';
import { X, Lock, Mail, Github, Sparkles, User, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (email: string) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, onSuccess }) => {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/signup';
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';
      const res = await fetch(`${API_BASE}${endpoint.replace('/api', '')}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, full_name: fullName })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.detail || 'Authentication failed');
      }

      setIsLoading(false);
      onSuccess(email);
      onClose();
    } catch (err: any) {
      setIsLoading(false);
      setError(err.message || 'Authentication request failed');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in no-print">
      <div className="relative w-full max-w-md bg-docgen-surface border border-docgen-border rounded-3xl shadow-2xl p-6 glass-panel">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-docgen-border">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-xl bg-docgen-accent/10 border border-docgen-accent/30 text-docgen-accent">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-docgen-text">Supabase Authentication</h3>
              <p className="text-xs text-docgen-secondary">Sign in to sync your repository RAG workspace</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg text-docgen-secondary hover:text-docgen-text hover:bg-docgen-sidebar">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="flex bg-docgen-bg p-1 rounded-xl border border-docgen-border my-4">
          <button
            onClick={() => setMode('login')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === 'login' ? 'bg-docgen-accent text-docgen-bg' : 'text-docgen-secondary hover:text-docgen-text'
            }`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode('signup')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${
              mode === 'signup' ? 'bg-docgen-accent text-docgen-bg' : 'text-docgen-secondary hover:text-docgen-text'
            }`}
          >
            Create Account
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center space-x-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'signup' && (
            <div>
              <label className="block text-xs font-medium text-docgen-secondary mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 absolute left-3 top-3 text-docgen-secondary" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jane Developer"
                  className="w-full pl-9 pr-3 py-2.5 bg-docgen-bg border border-docgen-border rounded-xl text-xs text-docgen-text placeholder-docgen-secondary/50 focus:outline-none focus:border-docgen-accent"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-docgen-secondary mb-1">Developer Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute left-3 top-3 text-docgen-secondary" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="developer@company.com"
                required
                className="w-full pl-9 pr-3 py-2.5 bg-docgen-bg border border-docgen-border rounded-xl text-xs text-docgen-text placeholder-docgen-secondary/50 focus:outline-none focus:border-docgen-accent"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-docgen-secondary mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 absolute left-3 top-3 text-docgen-secondary" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                required
                className="w-full pl-9 pr-3 py-2.5 bg-docgen-bg border border-docgen-border rounded-xl text-xs text-docgen-text placeholder-docgen-secondary/50 focus:outline-none focus:border-docgen-accent"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3 rounded-xl bg-docgen-accent text-docgen-bg font-bold text-xs shadow-teal-sm hover:opacity-95 disabled:opacity-50 transition-all flex items-center justify-center space-x-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating with Supabase...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>{mode === 'login' ? 'Sign In to Workspace' : 'Create Supabase Developer Account'}</span>
              </>
            )}
          </button>
        </form>

      </div>
    </div>
  );
};
