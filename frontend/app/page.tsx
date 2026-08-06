'use client';

import React, { useState, useEffect } from 'react';
import { DocGenLandingScreen } from '@/components/DocGenLandingScreen';
import { Header } from '@/components/Header';
import { Dashboard } from '@/components/Dashboard';
import { RepoUploader } from '@/components/RepoUploader';
import { DocViewer } from '@/components/DocViewer';
import { ChatInterface } from '@/components/ChatInterface';
import { InsightsDashboard } from '@/components/InsightsDashboard';
import { AuthModal } from '@/components/AuthModal';
import { fetchRepoStatus, fetchDocSections, fetchInsights, RepoStatus, DocSection, VectorStats } from '@/lib/api';

export default function Home() {
  const [view, setView] = useState<'landing' | 'app'>('landing');
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [repoStatus, setRepoStatus] = useState<RepoStatus | null>(null);
  const [vectorStats, setVectorStats] = useState<VectorStats | null>(null);
  const [sections, setSections] = useState<DocSection[]>([]);
  const [isUploaderOpen, setIsUploaderOpen] = useState<boolean>(false);
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    if (view === 'app') {
      loadData();
    }
  }, [view]);

  const loadData = async () => {
    try {
      const status = await fetchRepoStatus();
      setRepoStatus(status);
      const secs = await fetchDocSections();
      setSections(secs);
      const insights = await fetchInsights();
      if (insights?.vector_stats) {
        setVectorStats(insights.vector_stats);
      }
    } catch (err) {
      console.error('Failed to load initial data:', err);
    }
  };

  const handleUploadSuccess = () => {
    loadData();
  };

  const handleAuthSuccess = (email: string) => {
    setUserEmail(email);
  };

  // ── Landing page ─────────────────────────────────────────────────────────────
  if (view === 'landing') {
    return (
      <div className="relative bg-docgen-bg">
        <DocGenLandingScreen />

        {/* Workspace Quick Link */}
        <button
          id="switch-to-app"
          onClick={() => setView('app')}
          className="fixed bottom-6 right-6 z-[9999] px-5 py-3 rounded-2xl text-xs font-bold font-mono shadow-teal-lg transition-all hover:scale-105 active:scale-95"
          style={{
            background: 'rgba(6,50,56,0.95)',
            border: '1px solid #37F4B5',
            color: '#37F4B5',
            backdropFilter: 'blur(16px)',
          }}
        >
          → Open Developer Platform Workspace
        </button>
      </div>
    );
  }

  // ── App workspace ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col bg-docgen-bg text-docgen-text selection:bg-docgen-accent selection:text-docgen-bg">
      {/* Landing page toggle */}
      <button
        id="switch-to-landing"
        onClick={() => setView('landing')}
        className="fixed bottom-6 right-6 z-[9999] px-4 py-2 rounded-xl text-xs font-bold font-mono shadow-teal-sm transition-all hover:scale-105"
        style={{
          background: 'rgba(6,50,56,0.95)',
          border: '1px solid rgba(55,244,181,0.3)',
          color: '#37F4B5',
          backdropFilter: 'blur(16px)',
        }}
      >
        ← Landing Page
      </button>

      {/* Navigation Bar */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        repoStatus={repoStatus}
        onOpenUploadModal={() => setIsUploaderOpen(true)}
        onOpenAuthModal={() => setIsAuthOpen(true)}
        userEmail={userEmail}
      />

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            repoStatus={repoStatus}
            vectorStats={vectorStats}
            onOpenUpload={() => setIsUploaderOpen(true)}
            onNavigateTab={setActiveTab}
          />
        )}
        {activeTab === 'docs' && <DocViewer sections={sections} />}
        {activeTab === 'chat' && <ChatInterface />}
        {activeTab === 'insights' && <InsightsDashboard />}
      </main>

      {/* Repository Upload / Connect Modal */}
      <RepoUploader
        isOpen={isUploaderOpen}
        onClose={() => setIsUploaderOpen(false)}
        onSuccess={handleUploadSuccess}
      />

      {/* Supabase Authentication Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />
    </div>
  );
}
