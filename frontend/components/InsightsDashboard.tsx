'use client';

import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  FileCode, 
  Code2, 
  Layers, 
  Package, 
  FolderTree, 
  Loader2,
  TrendingUp,
  Cpu,
  Database,
  CheckCircle2
} from 'lucide-react';
import { fetchInsights, InsightsData } from '@/lib/api';

export const InsightsDashboard: React.FC = () => {
  const [data, setData] = useState<InsightsData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    setIsLoading(true);
    try {
      const res = await fetchInsights();
      setData(res);
    } catch (err) {
      console.error('Failed to load insights:', err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="glass-panel rounded-3xl h-[500px] flex flex-col items-center justify-center space-y-3 border border-docgen-border">
        <Loader2 className="w-8 h-8 text-docgen-accent animate-spin" />
        <p className="text-xs text-docgen-secondary font-mono">Computing Tree-sitter AST metrics & vector index stats...</p>
      </div>
    );
  }

  if (!data) return null;

  const { summary, language_percentages, folder_breakdown, top_largest_files, dependencies, vector_stats } = data;

  const getLanguageColor = (lang: string): string => {
    const colors: Record<string, string> = {
      Python: '#37F4B5',
      TypeScript: '#3178C6',
      JavaScript: '#F1E05A',
      HTML: '#E34C26',
      CSS: '#563D7C',
      Go: '#00ADD8',
      Java: '#B07219',
      JSON: '#9FD6D8'
    };
    return colors[lang] || '#37F4B5';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        
        <div className="glass-panel p-4 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-2">
            <span className="text-xs font-semibold">Total Files</span>
            <FileCode className="w-4 h-4 text-docgen-accent" />
          </div>
          <div className="text-xl font-extrabold text-docgen-text">{summary.total_files}</div>
          <div className="text-[10px] text-docgen-secondary mt-1 font-mono">Source files scanned</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-2">
            <span className="text-xs font-semibold">Lines of Code</span>
            <TrendingUp className="w-4 h-4 text-accent-cyan" />
          </div>
          <div className="text-xl font-extrabold text-docgen-text">{summary.total_loc.toLocaleString()}</div>
          <div className="text-[10px] text-docgen-secondary mt-1 font-mono">Total LOC count</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-2">
            <span className="text-xs font-semibold">Classes</span>
            <Layers className="w-4 h-4 text-accent-violet" />
          </div>
          <div className="text-xl font-extrabold text-docgen-text">{summary.classes_count}</div>
          <div className="text-[10px] text-docgen-secondary mt-1 font-mono">AST Class definitions</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-2">
            <span className="text-xs font-semibold">Functions</span>
            <Code2 className="w-4 h-4 text-accent-emerald" />
          </div>
          <div className="text-xl font-extrabold text-docgen-text">{summary.functions_count}</div>
          <div className="text-[10px] text-docgen-secondary mt-1 font-mono">AST Functions & methods</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-2">
            <span className="text-xs font-semibold">Code Chunks</span>
            <Database className="w-4 h-4 text-docgen-accent" />
          </div>
          <div className="text-xl font-extrabold text-docgen-accent">{vector_stats?.total_chunks || summary.total_files * 3}</div>
          <div className="text-[10px] text-docgen-secondary mt-1 font-mono">Qdrant vector points</div>
        </div>

        <div className="glass-panel p-4 rounded-2xl border border-docgen-border hover:border-docgen-accent/40 transition-all">
          <div className="flex items-center justify-between text-docgen-secondary mb-2">
            <span className="text-xs font-semibold">Imports</span>
            <Package className="w-4 h-4 text-accent-amber" />
          </div>
          <div className="text-xl font-extrabold text-docgen-text">{summary.imports_count}</div>
          <div className="text-[10px] text-docgen-secondary mt-1 font-mono">Dependencies & modules</div>
        </div>

      </div>

      {/* Main Charts & Breakdown Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Language Breakdown */}
        <div className="lg:col-span-6 glass-panel p-6 rounded-3xl border border-docgen-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-docgen-text flex items-center space-x-2">
              <Cpu className="w-4 h-4 text-docgen-accent" />
              <span>Language Distribution</span>
            </h3>
            <span className="text-xs text-docgen-secondary font-mono">{Object.keys(language_percentages).length} Languages</span>
          </div>

          {/* Bar Chart Representation */}
          <div className="h-4 w-full bg-docgen-bg rounded-full overflow-hidden flex">
            {Object.entries(language_percentages).map(([lang, pct]) => (
              <div
                key={lang}
                style={{ width: `${pct}%`, backgroundColor: getLanguageColor(lang) }}
                className="h-full first:rounded-l-full last:rounded-r-full hover:opacity-80 transition-opacity"
                title={`${lang}: ${pct}%`}
              />
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            {Object.entries(language_percentages).map(([lang, pct]) => (
              <div key={lang} className="flex items-center justify-between p-2.5 bg-docgen-bg/60 border border-docgen-border rounded-xl">
                <div className="flex items-center space-x-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: getLanguageColor(lang) }}
                  />
                  <span className="text-xs font-semibold text-docgen-text">{lang}</span>
                </div>
                <span className="text-xs font-mono font-bold text-docgen-accent">{pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Directory Folder Breakdown */}
        <div className="lg:col-span-6 glass-panel p-6 rounded-3xl border border-docgen-border space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-docgen-text flex items-center space-x-2">
              <FolderTree className="w-4 h-4 text-accent-cyan" />
              <span>Directory File Distribution</span>
            </h3>
            <span className="text-xs text-docgen-secondary font-mono">Folder Structure</span>
          </div>

          <div className="space-y-2.5">
            {Object.entries(folder_breakdown).slice(0, 6).map(([folder, count]) => {
              const maxCount = Math.max(...Object.values(folder_breakdown));
              const widthPct = Math.round((count / maxCount) * 100);
              return (
                <div key={folder} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono text-docgen-text">📁 {folder}/</span>
                    <span className="font-semibold text-docgen-secondary">{count} files</span>
                  </div>
                  <div className="h-2 w-full bg-docgen-bg rounded-full overflow-hidden">
                    <div
                      style={{ width: `${widthPct}%` }}
                      className="h-full bg-docgen-accent rounded-full"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Vector Store Stats & Dependencies Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Vector DB Stats */}
        <div className="lg:col-span-7 glass-panel p-6 rounded-3xl border border-docgen-border space-y-4">
          <h3 className="text-sm font-bold text-docgen-text flex items-center space-x-2">
            <Database className="w-4 h-4 text-docgen-accent" />
            <span>Qdrant Vector Database Metadata</span>
          </h3>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3.5 bg-docgen-bg border border-docgen-border rounded-xl">
              <div className="text-[11px] text-docgen-secondary uppercase font-mono">Embedding Model</div>
              <div className="text-xs font-bold text-docgen-accent font-mono mt-1">{vector_stats?.embedding_model || 'BAAI/bge-small-en-v1.5'}</div>
            </div>

            <div className="p-3.5 bg-docgen-bg border border-docgen-border rounded-xl">
              <div className="text-[11px] text-docgen-secondary uppercase font-mono">Vector Dimension</div>
              <div className="text-xs font-bold text-docgen-accent font-mono mt-1">384 Float32</div>
            </div>

            <div className="p-3.5 bg-docgen-bg border border-docgen-border rounded-xl">
              <div className="text-[11px] text-docgen-secondary uppercase font-mono">Distance Metric</div>
              <div className="text-xs font-bold text-docgen-text font-mono mt-1">Cosine Similarity</div>
            </div>

            <div className="p-3.5 bg-docgen-bg border border-docgen-border rounded-xl">
              <div className="text-[11px] text-docgen-secondary uppercase font-mono">Qdrant Connection</div>
              <div className="text-xs font-bold text-accent-emerald font-mono mt-1 flex items-center space-x-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{vector_stats?.qdrant_connected ? 'Connected' : 'In-Memory Store'}</span>
              </div>
            </div>
          </div>

          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold text-docgen-text">Top Largest Source Files:</h4>
            {top_largest_files.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2.5 bg-docgen-bg border border-docgen-border rounded-xl"
              >
                <div className="flex items-center space-x-2 truncate">
                  <span className="text-xs font-mono font-bold text-docgen-secondary">#{idx + 1}</span>
                  <span className="text-xs font-mono text-docgen-text truncate">{file.path}</span>
                </div>
                <span className="px-2 py-0.5 bg-docgen-accent/10 border border-docgen-accent/30 text-docgen-accent rounded text-xs font-mono font-bold">
                  {file.loc} LOC
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Extracted Dependencies */}
        <div className="lg:col-span-5 glass-panel p-6 rounded-3xl border border-docgen-border space-y-4">
          <h3 className="text-sm font-bold text-docgen-text flex items-center space-x-2">
            <Package className="w-4 h-4 text-accent-amber" />
            <span>Extracted Package Dependencies</span>
          </h3>

          <div className="flex flex-wrap gap-2 pt-1">
            {dependencies.length > 0 ? (
              dependencies.map((dep, idx) => (
                <span
                  key={idx}
                  className="px-3 py-1.5 bg-docgen-bg border border-docgen-border hover:border-docgen-accent text-docgen-text text-xs font-mono rounded-xl transition-colors"
                >
                  📦 {dep}
                </span>
              ))
            ) : (
              <p className="text-xs text-docgen-secondary">No external dependencies detected in parsed AST imports.</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
