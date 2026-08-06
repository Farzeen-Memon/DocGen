'use client';

import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  LayoutDashboard, 
  FileText, 
  FolderTree, 
  Box, 
  Code2, 
  Webhook, 
  Terminal, 
  Cpu, 
  Download, 
  Printer, 
  Copy, 
  Check, 
  RefreshCw, 
  Search, 
  Sparkles, 
  Eye, 
  Code,
  Loader2
} from 'lucide-react';
import { DocSection, generateDocSection, generateAllDocSections } from '@/lib/api';

interface DocViewerProps {
  sections: DocSection[];
}

const iconMap: Record<string, React.ReactNode> = {
  LayoutDashboard: <LayoutDashboard className="w-4 h-4" />,
  FileText: <FileText className="w-4 h-4" />,
  FolderTree: <FolderTree className="w-4 h-4" />,
  Box: <Box className="w-4 h-4" />,
  Code2: <Code2 className="w-4 h-4" />,
  Webhook: <Webhook className="w-4 h-4" />,
  Terminal: <Terminal className="w-4 h-4" />,
  Cpu: <Cpu className="w-4 h-4" />
};

export const DocViewer: React.FC<DocViewerProps> = ({ sections }) => {
  const [activeSectionId, setActiveSectionId] = useState<string>('overview');
  const [docCache, setDocCache] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isBulkLoading, setIsBulkLoading] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'preview' | 'raw'>('preview');
  const [copied, setCopied] = useState<boolean>(false);
  const [searchTerm, setSearchTerm] = useState<string>('');

  useEffect(() => {
    if (!docCache[activeSectionId]) {
      loadSectionDoc(activeSectionId);
    }
  }, [activeSectionId]);

  const loadSectionDoc = async (sectionId: string) => {
    setIsLoading(true);
    try {
      const markdown = await generateDocSection(sectionId);
      setDocCache(prev => ({ ...prev, [sectionId]: markdown }));
    } catch (err) {
      console.error('Failed to load doc section:', err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateAll = async () => {
    setIsBulkLoading(true);
    try {
      const allDocs = await generateAllDocSections();
      setDocCache(allDocs);
    } catch (err) {
      console.error('Failed bulk generation:', err);
    } finally {
      setIsBulkLoading(false);
    }
  };

  const currentMarkdown = docCache[activeSectionId] || '';

  const handleCopy = () => {
    navigator.clipboard.writeText(currentMarkdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleExportMarkdown = () => {
    const blob = new Blob([currentMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeSectionId}_doc.md`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handlePrintPdf = () => {
    window.print();
  };

  const filteredSections = sections.filter(sec => 
    sec.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start animate-fade-in">
      
      {/* Sidebar Section Navigation */}
      <div className="lg:col-span-3 space-y-4 no-print">
        
        <div className="glass-panel p-4 rounded-3xl border border-docgen-border">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-docgen-secondary">
              Documentation Map
            </h3>
            <span className="px-2 py-0.5 text-[10px] font-mono font-bold bg-docgen-accent/15 text-docgen-accent rounded-md">
              {sections.length} Sections
            </span>
          </div>

          {/* Search Box */}
          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-docgen-secondary" />
            <input
              type="text"
              placeholder="Filter sections..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-2 bg-docgen-bg border border-docgen-border rounded-xl text-xs text-docgen-text placeholder-docgen-secondary/50 focus:outline-none focus:border-docgen-accent"
            />
          </div>

          {/* Sections List */}
          <div className="space-y-1">
            {filteredSections.map(sec => {
              const isActive = activeSectionId === sec.id;
              const isCached = !!docCache[sec.id];

              return (
                <button
                  key={sec.id}
                  onClick={() => setActiveSectionId(sec.id)}
                  className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-docgen-accent text-docgen-bg font-bold shadow-teal-sm'
                      : 'text-docgen-secondary hover:bg-docgen-sidebar hover:text-docgen-text'
                  }`}
                >
                  <div className="flex items-center space-x-2.5 truncate">
                    <span>
                      {iconMap[sec.icon] || <FileText className="w-4 h-4" />}
                    </span>
                    <span className="truncate">{sec.title}</span>
                  </div>
                  {isCached && (
                    <span className="w-1.5 h-1.5 rounded-full bg-accent-emerald shadow-sm flex-shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Bulk Generation Button */}
          <button
            onClick={handleGenerateAll}
            disabled={isBulkLoading}
            className="w-full mt-4 flex items-center justify-center space-x-2 py-3 bg-docgen-bg border border-docgen-accent/40 hover:border-docgen-accent text-docgen-accent font-bold text-xs rounded-xl transition-all"
          >
            {isBulkLoading ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Generating All RAG Sections...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-docgen-accent" />
                <span>Generate Full Repository Doc</span>
              </>
            )}
          </button>
        </div>

      </div>

      {/* Main Documentation Viewer Area */}
      <div className="lg:col-span-9">
        <div className="glass-panel rounded-3xl overflow-hidden min-h-[600px] flex flex-col border border-docgen-border">
          
          {/* Top Bar Actions */}
          <div className="flex flex-wrap items-center justify-between p-4 border-b border-docgen-border bg-docgen-surface/80 gap-3 no-print">
            <div className="flex items-center space-x-3">
              <span className="p-2 rounded-xl bg-docgen-accent/10 text-docgen-accent border border-docgen-accent/30">
                {iconMap[sections.find(s => s.id === activeSectionId)?.icon || ''] || <FileText className="w-4 h-4" />}
              </span>
              <div>
                <h2 className="text-base font-bold text-docgen-text">
                  {sections.find(s => s.id === activeSectionId)?.title || 'Documentation Section'}
                </h2>
                <p className="text-xs text-docgen-secondary">Grounded via BAAI Embeddings & Qdrant RAG Context Engine</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              
              {/* Preview / Raw Toggle */}
              <div className="flex bg-docgen-bg p-1 rounded-xl border border-docgen-border">
                <button
                  onClick={() => setViewMode('preview')}
                  className={`flex items-center space-x-1 px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                    viewMode === 'preview' ? 'bg-docgen-accent text-docgen-bg' : 'text-docgen-secondary hover:text-docgen-text'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>Preview</span>
                </button>
                <button
                  onClick={() => setViewMode('raw')}
                  className={`flex items-center space-x-1 px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                    viewMode === 'raw' ? 'bg-docgen-accent text-docgen-bg' : 'text-docgen-secondary hover:text-docgen-text'
                  }`}
                >
                  <Code className="w-3.5 h-3.5" />
                  <span>Markdown</span>
                </button>
              </div>

              {/* Action Buttons */}
              <button
                onClick={() => loadSectionDoc(activeSectionId)}
                disabled={isLoading}
                title="Regenerate Section"
                className="p-2 rounded-xl bg-docgen-bg border border-docgen-border hover:border-docgen-accent text-docgen-secondary hover:text-docgen-text transition-all"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
              </button>

              <button
                onClick={handleCopy}
                title="Copy Markdown"
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-docgen-bg border border-docgen-border hover:border-docgen-accent text-xs font-medium text-docgen-secondary hover:text-docgen-text transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-accent-emerald" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied!' : 'Copy'}</span>
              </button>

              <button
                onClick={handleExportMarkdown}
                title="Download .md File"
                className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-docgen-bg border border-docgen-border hover:border-docgen-accent text-xs font-medium text-docgen-secondary hover:text-docgen-text transition-all"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export .md</span>
              </button>

              <button
                onClick={handlePrintPdf}
                title="Print / Save PDF"
                className="flex items-center space-x-1.5 px-3.5 py-1.5 rounded-xl bg-docgen-accent hover:opacity-90 text-xs font-bold text-docgen-bg shadow-teal-sm transition-all"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>PDF Export</span>
              </button>

            </div>
          </div>

          {/* Content Render Pane */}
          <div className="p-6 flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="h-96 flex flex-col items-center justify-center space-y-3">
                <Loader2 className="w-8 h-8 text-docgen-accent animate-spin" />
                <p className="text-sm font-medium text-docgen-secondary font-mono">Synthesizing RAG documentation section from Qdrant vector context...</p>
              </div>
            ) : viewMode === 'preview' ? (
              <div className="markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {currentMarkdown}
                </ReactMarkdown>
              </div>
            ) : (
              <pre className="p-4 bg-docgen-bg border border-docgen-border rounded-xl font-mono text-xs text-docgen-secondary whitespace-pre-wrap overflow-x-auto">
                {currentMarkdown}
              </pre>
            )}
          </div>

        </div>
      </div>

    </div>
  );
};
