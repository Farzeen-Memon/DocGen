'use client';

import React from 'react';
import { 
  FolderGit2, 
  Upload, 
  Github, 
  Sparkles, 
  MessageSquareCode, 
  FileText, 
  Cpu, 
  TrendingUp, 
  CheckCircle2, 
  Clock, 
  Layers, 
  Zap,
  Activity,
  ArrowRight,
  Database
} from 'lucide-react';
import { RepoStatus, VectorStats } from '@/lib/api';

interface DashboardProps {
  repoStatus: RepoStatus | null;
  vectorStats: VectorStats | null;
  onOpenUpload: () => void;
  onNavigateTab: (tab: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  repoStatus,
  vectorStats,
  onOpenUpload,
  onNavigateTab
}) => {
  const filesCount = repoStatus?.files_count || 18;
  const locCount = repoStatus?.total_loc || 2450;
  const symbolsCount = repoStatus?.ast_symbols_count || 54;
  const chunksCount = repoStatus?.chunks_count || 72;
  const repoName = repoStatus?.repo_name || 'DocGen AI Core Repository';

  const recentActivities = [
    { id: 1, action: 'Tree-sitter AST Parsing', target: repoName, time: '2 mins ago', icon: <Layers className="w-4 h-4 text-docgen-accent" /> },
    { id: 2, action: 'Qdrant Vector Indexing', target: `${chunksCount} code chunks embedded`, time: '5 mins ago', icon: <Database className="w-4 h-4 text-accent-cyan" /> },
    { id: 3, action: 'Documentation Section Generated', target: 'Architecture Overview', time: '12 mins ago', icon: <FileText className="w-4 h-4 text-accent-emerald" /> },
    { id: 4, action: 'Repository RAG Query', target: 'Authentication & JWT Flow', time: '25 mins ago', icon: <MessageSquareCode className="w-4 h-4 text-accent-violet" /> },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header Welcome Banner */}
      <div className="glass-panel p-6 sm:p-8 rounded-3xl relative overflow-hidden bg-gradient-to-r from-docgen-sidebar via-docgen-surface to-docgen-bg border border-docgen-border">
        <div className="absolute right-0 top-0 w-96 h-96 bg-docgen-accent/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-docgen-accent/10 border border-docgen-accent/30 text-docgen-accent text-xs font-mono font-bold">
              <span className="w-2 h-2 rounded-full bg-docgen-accent animate-pulse" />
              <span>Production Code RAG Engine • Gemini 2.5 Flash</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-docgen-text tracking-tight">
              Developer Command Center
            </h1>
            <p className="text-sm text-docgen-secondary max-w-xl">
              Tree-sitter AST parsing, BAAI embeddings, Qdrant vector search, and LangGraph workflow orchestration for your software repositories.
            </p>
          </div>

          {/* Action CTAs */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenUpload}
              className="flex items-center space-x-2 px-5 py-3 rounded-xl bg-docgen-accent text-docgen-bg font-bold text-xs sm:text-sm hover:shadow-teal-md transition-all transform active:scale-95"
            >
              <Upload className="w-4 h-4" />
              <span>Upload ZIP</span>
            </button>

            <button
              onClick={onOpenUpload}
              className="flex items-center space-x-2 px-5 py-3 rounded-xl bg-docgen-surface border border-docgen-accent/40 text-docgen-accent font-bold text-xs sm:text-sm hover:bg-docgen-sidebar transition-all"
            >
              <Github className="w-4 h-4" />
              <span>Connect GitHub</span>
            </button>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="glass-panel p-5 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Repository</span>
            <FolderGit2 className="w-5 h-5 text-docgen-accent" />
          </div>
          <div className="text-lg font-bold text-docgen-text truncate">{repoName}</div>
          <div className="flex items-center space-x-1.5 text-xs text-accent-emerald mt-2 font-mono">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>AST Parsed & Indexed</span>
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Files & Code Chunks</span>
            <Layers className="w-5 h-5 text-accent-cyan" />
          </div>
          <div className="text-2xl font-extrabold text-docgen-text">{filesCount} <span className="text-sm font-normal text-docgen-secondary">files</span></div>
          <div className="text-xs text-docgen-secondary mt-2 font-mono">
            {chunksCount} semantic chunks • {locCount.toLocaleString()} LOC
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">AST Symbols</span>
            <Cpu className="w-5 h-5 text-accent-violet" />
          </div>
          <div className="text-2xl font-extrabold text-docgen-text">{symbolsCount}</div>
          <div className="text-xs text-docgen-secondary mt-2 font-mono">
            Classes, Functions & Methods
          </div>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider">Qdrant Vector DB</span>
            <Database className="w-5 h-5 text-docgen-accent" />
          </div>
          <div className="text-2xl font-extrabold text-docgen-accent">384 <span className="text-xs font-normal text-docgen-secondary">dims</span></div>
          <div className="text-xs text-docgen-secondary mt-2 font-mono">
            BAAI/bge-small-en-v1.5
          </div>
        </div>

      </div>

      {/* Quick Action Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div
          onClick={() => onNavigateTab('docs')}
          className="glass-panel p-6 rounded-2xl border border-docgen-border hover:border-docgen-accent/50 cursor-pointer group transition-all transform hover:-translate-y-1"
        >
          <div className="w-12 h-12 rounded-xl bg-docgen-accent/10 border border-docgen-accent/20 flex items-center justify-center text-docgen-accent mb-4 group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-docgen-text group-hover:text-docgen-accent transition-colors flex items-center justify-between">
            <span>Generate Docs</span>
            <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-xs text-docgen-secondary mt-2 leading-relaxed">
            Auto-synthesize README, API specs, folder architecture, and module descriptions via RAG.
          </p>
        </div>

        <div
          onClick={() => onNavigateTab('chat')}
          className="glass-panel p-6 rounded-2xl border border-docgen-border hover:border-docgen-accent/50 cursor-pointer group transition-all transform hover:-translate-y-1"
        >
          <div className="w-12 h-12 rounded-xl bg-accent-cyan/10 border border-accent-cyan/20 flex items-center justify-center text-accent-cyan mb-4 group-hover:scale-110 transition-transform">
            <MessageSquareCode className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-docgen-text group-hover:text-docgen-accent transition-colors flex items-center justify-between">
            <span>AI Code Chat</span>
            <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-xs text-docgen-secondary mt-2 leading-relaxed">
            Query your codebase in plain English with source file and line-level citations.
          </p>
        </div>

        <div
          onClick={() => onNavigateTab('insights')}
          className="glass-panel p-6 rounded-2xl border border-docgen-border hover:border-docgen-accent/50 cursor-pointer group transition-all transform hover:-translate-y-1"
        >
          <div className="w-12 h-12 rounded-xl bg-accent-violet/10 border border-accent-violet/20 flex items-center justify-center text-accent-violet mb-4 group-hover:scale-110 transition-transform">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-docgen-text group-hover:text-docgen-accent transition-colors flex items-center justify-between">
            <span>Repo Insights</span>
            <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-xs text-docgen-secondary mt-2 leading-relaxed">
            Visual charts for language breakdowns, LOC ratios, largest files, and imports.
          </p>
        </div>

        <div
          onClick={onOpenUpload}
          className="glass-panel p-6 rounded-2xl border border-docgen-border hover:border-docgen-accent/50 cursor-pointer group transition-all transform hover:-translate-y-1"
        >
          <div className="w-12 h-12 rounded-xl bg-accent-emerald/10 border border-accent-emerald/20 flex items-center justify-center text-accent-emerald mb-4 group-hover:scale-110 transition-transform">
            <Upload className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-docgen-text group-hover:text-docgen-accent transition-colors flex items-center justify-between">
            <span>Connect New Repo</span>
            <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
          </h3>
          <p className="text-xs text-docgen-secondary mt-2 leading-relaxed">
            Upload a zip project or connect any GitHub public repository for AST scan.
          </p>
        </div>

      </div>

      {/* RAG Pipeline Status & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* RAG Pipeline Diagram Card */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-docgen-border pb-3">
            <h3 className="text-sm font-bold text-docgen-text flex items-center space-x-2">
              <Zap className="w-4 h-4 text-docgen-accent" />
              <span>Active Code RAG Pipeline Architecture</span>
            </h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-docgen-accent/10 text-docgen-accent rounded">
              Active
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {[
              { step: '1. Ingestion & Scan', desc: 'Clones/extracts repository & parses folder hierarchy.', status: 'Complete' },
              { step: '2. Tree-sitter AST', desc: 'Extracts classes, methods, functions, and docstrings.', status: 'Complete' },
              { step: '3. Semantic Chunking', desc: 'Splits code into class/function semantic blocks.', status: 'Complete' },
              { step: '4. Vector Embedding', desc: 'Generates 384-dim BAAI/bge-small vectors into Qdrant.', status: 'Complete' },
              { step: '5. LangChain RAG', desc: 'Grounds Gemini 2.5 Flash responses in vector context.', status: 'Ready' },
            ].map((st, i) => (
              <div key={i} className="flex items-center justify-between p-3 bg-docgen-surface/60 border border-docgen-border rounded-xl">
                <div>
                  <div className="font-bold text-docgen-text">{st.step}</div>
                  <div className="text-[11px] text-docgen-secondary font-sans">{st.desc}</div>
                </div>
                <span className="px-2.5 py-1 rounded bg-docgen-accent/10 text-docgen-accent font-bold text-[10px]">
                  {st.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Activity Feed */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-docgen-border pb-3">
            <h3 className="text-sm font-bold text-docgen-text flex items-center space-x-2">
              <Activity className="w-4 h-4 text-accent-cyan" />
              <span>Recent Activity Feed</span>
            </h3>
            <span className="text-xs text-docgen-secondary">Live</span>
          </div>

          <div className="space-y-3">
            {recentActivities.map(act => (
              <div key={act.id} className="flex items-start space-x-3 p-3 bg-docgen-surface/40 border border-docgen-border rounded-xl">
                <div className="p-1.5 rounded-lg bg-docgen-sidebar border border-docgen-border flex-shrink-0 mt-0.5">
                  {act.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs font-bold text-docgen-text truncate">{act.action}</div>
                  <div className="text-[11px] text-docgen-secondary truncate">{act.target}</div>
                  <div className="text-[10px] text-docgen-secondary/60 mt-1 flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{act.time}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
