'use client';

import React, { useState } from 'react';
import { 
  Upload, 
  Github, 
  Sparkles, 
  X, 
  FileCode, 
  CheckCircle2, 
  AlertCircle,
  Loader2,
  FolderArchive,
  Layers,
  Database,
  Cpu
} from 'lucide-react';
import { uploadRepoZip, connectGithubRepo, loadSampleRepo } from '@/lib/api';

interface RepoUploaderProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export const RepoUploader: React.FC<RepoUploaderProps> = ({ isOpen, onClose, onSuccess }) => {
  const [activeTab, setActiveTab] = useState<'zip' | 'github' | 'sample'>('github');
  const [githubUrl, setGithubUrl] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [stepText, setStepText] = useState('Parsing AST & Indexing Vector DB...');

  if (!isOpen) return null;

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (droppedFile.name.endsWith('.zip')) {
        setFile(droppedFile);
        setError(null);
      } else {
        setError('Please drop a valid .zip repository file.');
      }
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setError(null);
    }
  };

  const simulateProgressSteps = () => {
    setStepText('Stage 1/5: Scanning repository files & language detection...');
    setTimeout(() => setStepText('Stage 2/5: Tree-sitter AST symbol extraction (classes, functions)...'), 1200);
    setTimeout(() => setStepText('Stage 3/5: Semantic chunking into code blocks...'), 2400);
    setTimeout(() => setStepText('Stage 4/5: Generating BAAI/bge-small-en-v1.5 384-dim embeddings...'), 3600);
    setTimeout(() => setStepText('Stage 5/5: Indexing vectors into Qdrant & initializing LangGraph...'), 4800);
  };

  const handleSubmitZip = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    simulateProgressSteps();
    try {
      await uploadRepoZip(file);
      setIsLoading(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setIsLoading(false);
      setError(err.message || 'Failed to upload zip file');
    }
  };

  const handleSubmitGithub = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!githubUrl.trim()) return;
    setIsLoading(true);
    setError(null);
    simulateProgressSteps();
    try {
      await connectGithubRepo(githubUrl);
      setIsLoading(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setIsLoading(false);
      setError(err.message || 'Failed to connect GitHub repository');
    }
  };

  const handleLoadSample = async () => {
    setIsLoading(true);
    setError(null);
    simulateProgressSteps();
    try {
      await loadSampleRepo();
      setIsLoading(false);
      onSuccess();
      onClose();
    } catch (err: any) {
      setIsLoading(false);
      setError(err.message || 'Failed to load sample repository');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in no-print">
      <div className="relative w-full max-w-xl bg-docgen-surface border border-docgen-border rounded-3xl shadow-2xl overflow-hidden glass-panel">
        
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-docgen-border">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-docgen-accent/10 border border-docgen-accent/30 text-docgen-accent">
              <FolderArchive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-docgen-text">Connect Repository to Code RAG</h3>
              <p className="text-xs text-docgen-secondary">Tree-sitter AST Parsing • BAAI Embeddings • Qdrant Vector DB</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-docgen-secondary hover:text-docgen-text hover:bg-docgen-sidebar transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-docgen-border bg-docgen-bg/60 p-1.5 gap-1">
          <button
            onClick={() => setActiveTab('github')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'github'
                ? 'bg-docgen-accent text-docgen-bg shadow-teal-sm'
                : 'text-docgen-secondary hover:text-docgen-text hover:bg-docgen-sidebar'
            }`}
          >
            <Github className="w-4 h-4" />
            <span>GitHub Repository</span>
          </button>

          <button
            onClick={() => setActiveTab('zip')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'zip'
                ? 'bg-docgen-accent text-docgen-bg shadow-teal-sm'
                : 'text-docgen-secondary hover:text-docgen-text hover:bg-docgen-sidebar'
            }`}
          >
            <Upload className="w-4 h-4" />
            <span>ZIP Upload</span>
          </button>

          <button
            onClick={() => setActiveTab('sample')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 text-xs font-bold rounded-xl transition-all ${
              activeTab === 'sample'
                ? 'bg-docgen-accent text-docgen-bg shadow-teal-sm'
                : 'text-docgen-secondary hover:text-docgen-text hover:bg-docgen-sidebar'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Demo Sample Repo</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 flex items-center space-x-2 p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl text-xs">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Progress Indicator */}
          {isLoading && (
            <div className="mb-6 p-4 rounded-2xl bg-docgen-bg border border-docgen-accent/30 space-y-3">
              <div className="flex items-center space-x-3 text-docgen-accent text-xs font-bold font-mono">
                <Loader2 className="w-4 h-4 animate-spin text-docgen-accent" />
                <span>{stepText}</span>
              </div>
              <div className="w-full h-1.5 bg-docgen-sidebar rounded-full overflow-hidden">
                <div className="h-full bg-docgen-accent rounded-full animate-pulse w-3/4" />
              </div>
            </div>
          )}

          {/* GitHub Tab */}
          {activeTab === 'github' && (
            <form onSubmit={handleSubmitGithub} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-docgen-secondary mb-1.5">
                  GitHub Public Repository URL
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-docgen-secondary">
                    <Github className="w-4 h-4" />
                  </div>
                  <input
                    type="url"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    required
                    className="w-full pl-10 pr-4 py-3 bg-docgen-bg border border-docgen-border rounded-xl text-sm text-docgen-text placeholder-docgen-secondary/50 focus:outline-none focus:border-docgen-accent transition-all"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs text-docgen-secondary pt-1">
                <span className="text-docgen-secondary/70">Quick try:</span>
                <button
                  type="button"
                  onClick={() => setGithubUrl('https://github.com/fastapi/fastapi')}
                  className="px-2.5 py-1 rounded-lg bg-docgen-bg border border-docgen-border hover:border-docgen-accent text-docgen-accent font-mono transition-colors"
                >
                  fastapi/fastapi
                </button>
                <button
                  type="button"
                  onClick={() => setGithubUrl('https://github.com/vercel/next.js')}
                  className="px-2.5 py-1 rounded-lg bg-docgen-bg border border-docgen-border hover:border-docgen-accent text-docgen-accent font-mono transition-colors"
                >
                  vercel/next.js
                </button>
              </div>

              <button
                type="submit"
                disabled={isLoading || !githubUrl.trim()}
                className="w-full mt-4 flex items-center justify-center space-x-2 py-3.5 bg-docgen-accent text-docgen-bg disabled:opacity-50 font-bold text-sm rounded-xl shadow-teal-sm hover:opacity-90 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Fetch, Parse AST & Build Vector Knowledge Base</span>
              </button>
            </form>
          )}

          {/* ZIP Upload Tab */}
          {activeTab === 'zip' && (
            <div className="space-y-4">
              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                className={`relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-2xl transition-all ${
                  dragActive
                    ? 'border-docgen-accent bg-docgen-accent/10'
                    : file
                    ? 'border-accent-emerald bg-accent-emerald/5'
                    : 'border-docgen-border hover:border-docgen-accent/50 bg-docgen-bg/60'
                }`}
              >
                <input
                  type="file"
                  accept=".zip"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                />

                {file ? (
                  <div className="flex flex-col items-center text-center">
                    <CheckCircle2 className="w-10 h-10 text-accent-emerald mb-2" />
                    <span className="text-sm font-bold text-docgen-text">{file.name}</span>
                    <span className="text-xs text-docgen-secondary mt-1">
                      {(file.size / (1024 * 1024)).toFixed(2)} MB • Ready for Tree-sitter AST scanning
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center">
                    <div className="p-3 rounded-full bg-docgen-accent/10 text-docgen-accent mb-3">
                      <Upload className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-semibold text-docgen-text">
                      Drag & drop your codebase <code className="text-docgen-accent font-mono">.zip</code> archive
                    </p>
                    <p className="text-xs text-docgen-secondary mt-1">Supports Python, JS, TS, Go, Java, Rust, etc.</p>
                  </div>
                )}
              </div>

              <button
                onClick={handleSubmitZip}
                disabled={isLoading || !file}
                className="w-full flex items-center justify-center space-x-2 py-3.5 bg-docgen-accent text-docgen-bg disabled:opacity-50 font-bold text-sm rounded-xl shadow-teal-sm hover:opacity-90 transition-all"
              >
                <FileCode className="w-4 h-4" />
                <span>Upload & Parse Repository AST</span>
              </button>
            </div>
          )}

          {/* Sample Tab */}
          {activeTab === 'sample' && (
            <div className="space-y-4 text-center py-2">
              <div className="p-4 rounded-2xl bg-docgen-bg border border-docgen-border text-left space-y-2">
                <h4 className="text-sm font-bold text-docgen-accent flex items-center space-x-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Pre-Configured DocGen AI Core Demo</span>
                </h4>
                <p className="text-xs text-docgen-secondary leading-relaxed">
                  Loads Python/FastAPI + TypeScript source code with authentication services, JWT handlers, Qdrant vector indexer, and Tree-sitter AST symbols ready for instant exploration.
                </p>
              </div>

              <button
                onClick={handleLoadSample}
                disabled={isLoading}
                className="w-full flex items-center justify-center space-x-2 py-3.5 bg-docgen-accent text-docgen-bg disabled:opacity-50 font-bold text-sm rounded-xl shadow-teal-sm hover:opacity-90 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Load Full Demo Sample Repository</span>
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
