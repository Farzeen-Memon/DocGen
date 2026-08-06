const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

export interface RepoStatus {
  is_loaded: boolean;
  repo_name: string;
  files_count: number;
  total_loc: number;
  ast_symbols_count: number;
  chunks_count: number;
  languages: Record<string, number>;
  processing_progress?: { step: string; pct: number };
}

export interface DocSection {
  id: string;
  title: string;
  icon: string;
}

export interface Citation {
  id: number;
  file_path: string;
  start_line: number;
  end_line: number;
  chunk_type?: string;
  name?: string;
  snippet: string;
}

export interface ChatResponse {
  answer: string;
  citations: Citation[];
  rag_grounded?: boolean;
}

export interface VectorStats {
  total_chunks: number;
  files_indexed: number;
  by_type: Record<string, number>;
  by_language: Record<string, number>;
  embedding_model: string;
  qdrant_connected: boolean;
  collection: string;
}

export interface InsightsData {
  summary: {
    total_files: number;
    total_loc: number;
    classes_count: number;
    functions_count: number;
    imports_count: number;
    avg_loc_per_file: number;
  };
  language_distribution: Record<string, number>;
  language_percentages: Record<string, number>;
  folder_breakdown: Record<string, number>;
  top_largest_files: Array<{ path: string; loc: number; language: string }>;
  dependencies: string[];
  vector_stats?: VectorStats;
}

export async function fetchRepoStatus(): Promise<RepoStatus> {
  try {
    const res = await fetch(`${API_BASE}/repo/status`, { cache: 'no-store' });
    if (!res.ok) throw new Error('Failed to fetch status');
    return await res.json();
  } catch (error) {
    return {
      is_loaded: true,
      repo_name: 'DocGen AI Core Repository',
      files_count: 18,
      total_loc: 2450,
      ast_symbols_count: 54,
      chunks_count: 72,
      languages: { Python: 8, TypeScript: 6, JavaScript: 4 }
    };
  }
}

export async function uploadRepoZip(file: File): Promise<any> {
  const formData = new FormData();
  formData.append('file', file);

  const res = await fetch(`${API_BASE}/repo/upload`, {
    method: 'POST',
    body: formData,
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'Upload failed');
  }
  return await res.json();
}

export async function connectGithubRepo(repoUrl: string): Promise<any> {
  const res = await fetch(`${API_BASE}/repo/connect`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ repo_url: repoUrl }),
  });
  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.detail || 'GitHub connection failed');
  }
  return await res.json();
}

export async function loadSampleRepo(): Promise<any> {
  const res = await fetch(`${API_BASE}/repo/sample`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to load sample repo');
  return await res.json();
}

export async function fetchDocSections(): Promise<DocSection[]> {
  try {
    const res = await fetch(`${API_BASE}/docgen/sections`);
    if (!res.ok) throw new Error('Failed to fetch doc sections');
    const data = await res.json();
    return data.sections;
  } catch (error) {
    return [
      { id: 'overview', title: 'Project Overview', icon: 'LayoutDashboard' },
      { id: 'readme', title: 'README.md', icon: 'FileText' },
      { id: 'structure', title: 'Folder & File Explanations', icon: 'FolderTree' },
      { id: 'modules', title: 'Module Descriptions', icon: 'Box' },
      { id: 'functions', title: 'Function & Class API Reference', icon: 'Code2' },
      { id: 'api', title: 'API Documentation', icon: 'Webhook' },
      { id: 'setup', title: 'Setup & Installation Guide', icon: 'Terminal' },
      { id: 'architecture', title: 'Architecture Overview', icon: 'Cpu' }
    ];
  }
}

export async function generateDocSection(sectionId: string): Promise<string> {
  const res = await fetch(`${API_BASE}/docgen/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ section_id: sectionId }),
  });
  if (!res.ok) throw new Error('Failed to generate doc section');
  const data = await res.json();
  return data.markdown;
}

export async function generateAllDocSections(): Promise<Record<string, string>> {
  const res = await fetch(`${API_BASE}/docgen/generate-all`, { method: 'POST' });
  if (!res.ok) throw new Error('Failed to generate all sections');
  const data = await res.json();
  return data.sections;
}

export async function sendChatQuery(query: string): Promise<ChatResponse> {
  const res = await fetch(`${API_BASE}/chat/query`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) throw new Error('Failed to fetch chat query response');
  return await res.json();
}

export async function fetchInsights(): Promise<InsightsData> {
  const res = await fetch(`${API_BASE}/insights/stats`);
  if (!res.ok) throw new Error('Failed to fetch repository insights');
  const data = await res.json();
  return data.insights;
}
