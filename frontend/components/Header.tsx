'use client';

import React from 'react';
import { 
  Sparkles, 
  FolderGit2, 
  FileText, 
  MessageSquareCode, 
  BarChart3, 
  LayoutDashboard,
  RefreshCw,
  Upload,
  User,
  ShieldCheck
} from 'lucide-react';
import { RepoStatus } from '@/lib/api';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  repoStatus: RepoStatus | null;
  onOpenUploadModal: () => void;
  onOpenAuthModal?: () => void;
  userEmail?: string | null;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  repoStatus,
  onOpenUploadModal,
  onOpenAuthModal,
  userEmail
}) => {
  return (
    <header className="sticky top-0 z-40 border-b border-docgen-border bg-docgen-bg/90 backdrop-blur-xl no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo & Branding */}
          <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActiveTab('dashboard')}>
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-docgen-sidebar via-docgen-surface to-docgen-accent p-0.5 shadow-teal-sm">
              <div className="w-full h-full bg-docgen-bg rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-docgen-accent animate-pulse" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-extrabold tracking-tight text-docgen-text">
                  DocGen <span className="text-docgen-accent">AI</span>
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-docgen-accent/15 text-docgen-accent border border-docgen-accent/30 rounded-full">
                  Gemini 2.5 Flash
                </span>
              </div>
              <p className="text-[11px] text-docgen-secondary hidden sm:block">Tree-sitter AST & Qdrant Code RAG Platform</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex space-x-1 sm:space-x-1.5 bg-docgen-surface/80 p-1 rounded-xl border border-docgen-border">
            
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-docgen-accent text-docgen-bg font-bold shadow-teal-sm'
                  : 'text-docgen-secondary hover:text-docgen-text hover:bg-docgen-sidebar'
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              <span className="hidden md:inline">Dashboard</span>
            </button>

            <button
              onClick={() => setActiveTab('docs')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'docs'
                  ? 'bg-docgen-accent text-docgen-bg font-bold shadow-teal-sm'
                  : 'text-docgen-secondary hover:text-docgen-text hover:bg-docgen-sidebar'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Doc Generator</span>
            </button>

            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'chat'
                  ? 'bg-docgen-accent text-docgen-bg font-bold shadow-teal-sm'
                  : 'text-docgen-secondary hover:text-docgen-text hover:bg-docgen-sidebar'
              }`}
            >
              <MessageSquareCode className="w-4 h-4" />
              <span>Repo Chat</span>
            </button>

            <button
              onClick={() => setActiveTab('insights')}
              className={`flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-all ${
                activeTab === 'insights'
                  ? 'bg-docgen-accent text-docgen-bg font-bold shadow-teal-sm'
                  : 'text-docgen-secondary hover:text-docgen-text hover:bg-docgen-sidebar'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span>Insights</span>
            </button>

          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {repoStatus && repoStatus.is_loaded ? (
              <button
                onClick={onOpenUploadModal}
                className="flex items-center space-x-2 px-3 py-1.5 rounded-xl bg-docgen-surface border border-docgen-border hover:border-docgen-accent/50 transition-all group"
              >
                <FolderGit2 className="w-4 h-4 text-docgen-accent group-hover:scale-110 transition-transform" />
                <div className="text-left hidden lg:block">
                  <div className="text-xs font-semibold text-docgen-text max-w-[120px] truncate">
                    {repoStatus.repo_name}
                  </div>
                  <div className="text-[10px] text-docgen-secondary font-mono">
                    {repoStatus.files_count} files • {repoStatus.total_loc.toLocaleString()} LOC
                  </div>
                </div>
                <RefreshCw className="w-3.5 h-3.5 text-docgen-secondary group-hover:rotate-180 transition-transform duration-500 ml-1" />
              </button>
            ) : (
              <button
                onClick={onOpenUploadModal}
                className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-docgen-accent text-docgen-bg text-xs sm:text-sm font-bold shadow-teal-sm hover:opacity-90 transition-all"
              >
                <Upload className="w-4 h-4" />
                <span>Connect Repo</span>
              </button>
            )}

            {/* Auth Button */}
            <button
              onClick={onOpenAuthModal}
              className="p-2 rounded-xl bg-docgen-surface border border-docgen-border hover:border-docgen-accent/50 text-docgen-secondary hover:text-docgen-accent transition-all flex items-center space-x-1.5 text-xs font-semibold"
              title="Supabase Authentication"
            >
              <User className="w-4 h-4 text-docgen-accent" />
              <span className="hidden sm:inline">{userEmail ? userEmail.split('@')[0] : 'Sign In'}</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
};
