'use client';

import React, { useState, useEffect } from 'react';

// ─── Sub-components ───────────────────────────────────────────────────────────

const GridBackground = () => (
  <div
    className="fixed inset-0 pointer-events-none z-0"
    style={{
      backgroundImage:
        'linear-gradient(to right, rgba(55,244,181,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(55,244,181,0.03) 1px, transparent 1px)',
      backgroundSize: '32px 32px',
    }}
  />
);

const AIPulseDot = ({ className = '' }: { className?: string }) => (
  <span
    className={`inline-block rounded-full bg-docgen-accent ${className}`}
    style={{ animation: 'aiPulseGlow 2s ease-in-out infinite' }}
  />
);

const MatIcon = ({
  name,
  filled = false,
  className = '',
  style,
}: {
  name: string;
  filled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}) => (
  <span
    className={`material-symbols-outlined ${className}`}
    style={{
      fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' 400, 'GRAD' 0, 'opsz' 24`,
      fontFamily: 'Material Symbols Outlined',
      lineHeight: 1,
      ...style,
    }}
  >
    {name}
  </span>
);

// ─── NavBar ───────────────────────────────────────────────────────────────────

const NavBar = () => {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300 ${
        scrolled ? 'shadow-teal-sm' : ''
      }`}
      style={{
        background: 'rgba(2,31,33,0.85)',
        backdropFilter: 'blur(24px)',
        WebkitBackdropFilter: 'blur(24px)',
        borderBottom: '1px solid rgba(55,244,181,0.18)',
      }}
    >
      <div className="max-w-[1440px] mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
        {/* Logo + Nav links */}
        <div className="flex items-center gap-10">
          <span className="text-2xl font-bold font-inter text-docgen-accent tracking-tight">
            DocGen AI
          </span>

          <div className="hidden md:flex items-center gap-7">
            {[
              { label: 'RAG Pipeline', active: true },
              { label: 'AST Parser', active: false },
              { label: 'Vector Store', active: false },
              { label: 'GitHub', active: false },
            ].map(({ label, active }) => (
              <a
                key={label}
                href="#"
                className="text-sm font-medium transition-colors duration-200"
                style={{
                  color: active ? '#37F4B5' : '#9FD6D8',
                  borderBottom: active ? '2px solid #37F4B5' : '2px solid transparent',
                  paddingBottom: '2px',
                }}
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        {/* CTA buttons */}
        <div className="flex items-center gap-4">
          <button
            className="text-sm font-medium transition-colors duration-200"
            style={{ color: '#9FD6D8' }}
          >
            Sign In
          </button>
          <button className="px-5 py-2.5 rounded-xl text-sm font-bold bg-docgen-accent text-docgen-bg hover:opacity-90 shadow-teal-sm transition-all">
            Get Started
          </button>
        </div>
      </div>
    </nav>
  );
};

// ─── Hero Section ─────────────────────────────────────────────────────────────

const HeroSection = () => (
  <section className="max-w-[1440px] mx-auto px-6 md:px-12 pt-40 pb-20">
    {/* Badge + Headline */}
    <div className="text-center max-w-4xl mx-auto mb-14">
      {/* AI badge */}
      <div
        className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-7"
        style={{
          background: 'rgba(6,50,56,0.8)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(55,244,181,0.3)',
        }}
      >
        <AIPulseDot className="w-2 h-2" />
        <span
          className="text-xs font-bold uppercase tracking-widest font-mono"
          style={{ color: '#37F4B5' }}
        >
          Powered by Gemini 2.5 Flash RAG
        </span>
      </div>

      {/* Headline */}
      <h1
        className="text-5xl md:text-6xl font-extrabold leading-tight tracking-tight font-inter mb-6"
        style={{ color: '#E6FEFF', letterSpacing: '-0.04em' }}
      >
        Generate Codebase Documentation for Any{' '}
        <span style={{ color: '#37F4B5' }}>GitHub Repository</span> with AI RAG
      </h1>

      <p className="text-base md:text-lg leading-relaxed max-w-2xl mx-auto" style={{ color: '#9FD6D8' }}>
        The developer platform for your codebase. DocGen AI parses Tree-sitter ASTs, embeds code into Qdrant, and orchestrates Gemini 2.5 Flash RAG workflows.
      </p>

      {/* CTAs */}
      <div className="mt-10 flex flex-col sm:flex-row justify-center gap-4">
        <button className="px-8 py-4 rounded-xl text-base font-bold bg-docgen-accent text-docgen-bg hover:opacity-90 shadow-teal-lg transition-all">
          Start Free Trial
        </button>
        <button
          className="flex items-center justify-center gap-2 px-8 py-4 rounded-xl text-base font-bold bg-docgen-surface border border-docgen-accent/40 text-docgen-accent hover:bg-docgen-sidebar transition-all"
        >
          <MatIcon name="play_circle" className="text-xl" />
          View Pipeline Demo
        </button>
      </div>
    </div>

    {/* Dashboard Mockup */}
    <DashboardMockup />
  </section>
);

// ─── Dashboard Mockup ─────────────────────────────────────────────────────────

const DashboardMockup = () => (
  <div
    className="stitch-glass-card w-full relative overflow-hidden rounded-3xl border border-docgen-border"
    style={{ aspectRatio: '16/9', padding: '24px', background: 'rgba(6,50,56,0.6)' }}
  >
    <div
      className="absolute inset-0 pointer-events-none"
      style={{
        background: 'radial-gradient(circle at 30% 20%, rgba(55,244,181,0.08) 0%, transparent 60%)',
      }}
    />

    <div className="relative flex h-full gap-6">
      <MockupSidebar />
      <MockupMainContent />
    </div>
  </div>
);

const MockupSidebar = () => (
  <aside
    className="hidden lg:flex flex-col w-64 flex-shrink-0 rounded-2xl p-3"
    style={{
      background: '#014751',
      border: '1px solid rgba(55,244,181,0.2)',
    }}
  >
    <div
      className="p-3 flex items-center gap-3"
      style={{ borderBottom: '1px solid rgba(55,244,181,0.15)' }}
    >
      <div
        className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
        style={{ background: 'rgba(55,244,181,0.15)' }}
      >
        <MatIcon name="folder" filled className="text-base" style={{ color: '#37F4B5' }} />
      </div>
      <div>
        <div
          className="text-[10px] uppercase tracking-wider font-bold font-mono"
          style={{ color: '#9FD6D8' }}
        >
          Repository
        </div>
        <div className="text-sm font-bold font-inter" style={{ color: '#E6FEFF' }}>
          fastapi-backend
        </div>
      </div>
    </div>

    <div className="p-2 space-y-1 mt-2">
      {[
        { icon: 'auto_awesome', label: 'RAG Chat', active: true },
        { icon: 'description', label: 'Documentation', active: false },
        { icon: 'manage_search', label: 'Qdrant Vectors', active: false },
        { icon: 'bar_chart', label: 'AST Insights', active: false },
      ].map(({ icon, label, active }) => (
        <div
          key={label}
          className="flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-semibold cursor-pointer transition-colors"
          style={{
            color: active ? '#021F21' : '#9FD6D8',
            background: active ? '#37F4B5' : 'transparent',
          }}
        >
          <MatIcon name={icon} className="text-base" />
          <span className="font-mono uppercase tracking-wider">{label}</span>
        </div>
      ))}
    </div>
  </aside>
);

const MockupMainContent = () => (
  <div className="flex-1 flex flex-col gap-5 min-w-0">
    <div className="flex justify-between items-center">
      <div className="flex items-center gap-3">
        <span className="font-bold text-base font-inter" style={{ color: '#E6FEFF' }}>
          Documentation Preview
        </span>
        <span
          className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded font-mono"
          style={{
            color: '#37F4B5',
            background: 'rgba(55,244,181,0.15)',
            border: '1px solid rgba(55,244,181,0.3)',
          }}
        >
          Gemini 2.5 Flash RAG
        </span>
      </div>

      <div className="flex gap-2">
        {[1, 2].map((i) => (
          <div
            key={i}
            className="h-8 w-8 rounded-full"
            style={{
              background: '#014751',
              border: '1px solid rgba(55,244,181,0.2)',
            }}
          />
        ))}
      </div>
    </div>

    <div className="grid grid-cols-12 gap-4 flex-1 min-h-0">
      <div
        className="col-span-8 rounded-2xl p-5 relative overflow-hidden font-mono text-xs leading-relaxed"
        style={{
          background: '#001112',
          border: '1px solid rgba(55,244,181,0.18)',
        }}
      >
        <pre style={{ color: '#37F4B5', margin: 0 }}>
          <code>
            <span style={{ color: '#9FD6D8' }}>{`# Architecture & Auth Flow\n\n`}</span>
            <span style={{ color: '#E6FEFF' }}>
              {`This repository implements `}
            </span>
            <span style={{ color: '#37F4B5' }}>Tree-sitter AST</span>
            <span style={{ color: '#E6FEFF' }}>
              {` parsing and **Qdrant Vector DB** indexing.\n\n`}
            </span>
            <span style={{ color: '#9FD6D8' }}>{`## Vector Stats\n\n`}</span>
            <span style={{ color: 'rgba(55,244,181,0.8)' }}>
              {`BAAI/bge-small-en-v1.5 embeddings: 384 dims\n`}
            </span>
          </code>
        </pre>
      </div>

      <div className="col-span-4 flex flex-col gap-3">
        {[
          { label: 'Files Scanned', value: '142', icon: 'insert_drive_file', color: '#37F4B5' },
          { label: 'Qdrant Vectors', value: '512', icon: 'database', color: '#9FD6D8' },
          { label: 'AST Symbols', value: '1,240', icon: 'bolt', color: '#37F4B5' },
        ].map(({ label, value, icon, color }) => (
          <div
            key={label}
            className="rounded-2xl p-4 flex items-center gap-3"
            style={{
              background: '#063238',
              border: '1px solid rgba(55,244,181,0.2)',
            }}
          >
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: 'rgba(55,244,181,0.15)' }}
            >
              <MatIcon name={icon} className="text-base" style={{ color }} />
            </div>
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider" style={{ color: '#9FD6D8' }}>
                {label}
              </div>
              <div className="text-lg font-bold font-inter" style={{ color }}>
                {value}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ─── Features Section ─────────────────────────────────────────────────────────

const features = [
  {
    icon: 'auto_awesome',
    title: 'Tree-sitter AST Parsing',
    desc: 'Deep syntax parsing for Python, JS, TS, Go, Java, and Rust. Extracts classes, methods, functions, docstrings, and imports.',
  },
  {
    icon: 'code',
    title: 'Semantic Code Chunking',
    desc: 'Instead of arbitrary line splits, chunking preserves full semantic blocks (classes, functions) with rich metadata.',
  },
  {
    icon: 'bolt',
    title: 'Qdrant Vector Database',
    desc: 'Stores 384-dim BAAI/bge-small-en-v1.5 embeddings for instant cosine similarity search across your repository.',
  },
  {
    icon: 'forum',
    title: 'Gemini 2.5 Flash RAG Chat',
    desc: 'Query your codebase in natural language. Answers are strictly grounded in retrieved code context with file line citations.',
  },
  {
    icon: 'manage_search',
    title: 'LangGraph Orchestration',
    desc: 'StateGraph workflow manages intent detection, routing between documentation, chat, and repository summary generators.',
  },
  {
    icon: 'sync',
    title: 'Multi-Format Export',
    desc: 'Export generated documentation to clean Markdown or high-resolution PDF for publishing and sharing.',
  },
];

const FeaturesSection = () => (
  <section className="max-w-[1440px] mx-auto px-6 md:px-12 py-24">
    <div className="text-center mb-16">
      <h2 className="text-3xl md:text-4xl font-bold font-inter mb-4" style={{ color: '#E6FEFF', letterSpacing: '-0.02em' }}>
        Built for Production <span style={{ color: '#37F4B5' }}>AI Engineering</span>
      </h2>
      <p className="text-base max-w-xl mx-auto" style={{ color: '#9FD6D8' }}>
        Combining Tree-sitter, BAAI embeddings, Qdrant, LangChain, LangGraph, and Gemini 2.5 Flash.
      </p>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {features.map(({ icon, title, desc }) => (
        <div
          key={title}
          className="glass-panel p-6 rounded-3xl border border-docgen-border cursor-default transition-all hover:border-docgen-accent/50"
        >
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
            style={{ background: 'rgba(55,244,181,0.15)', border: '1px solid rgba(55,244,181,0.3)' }}
          >
            <MatIcon name={icon} className="text-2xl" style={{ color: '#37F4B5' }} />
          </div>
          <h3 className="text-base font-bold font-inter mb-2" style={{ color: '#E6FEFF' }}>
            {title}
          </h3>
          <p className="text-sm leading-relaxed" style={{ color: '#9FD6D8' }}>
            {desc}
          </p>
        </div>
      ))}
    </div>
  </section>
);

// ─── CTA Banner ───────────────────────────────────────────────────────────────

const CTABanner = () => (
  <section className="max-w-[1440px] mx-auto px-6 md:px-12 pb-28">
    <div className="glass-panel relative overflow-hidden text-center py-20 px-8 rounded-3xl border border-docgen-border">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, rgba(55,244,181,0.12) 0%, transparent 65%)',
        }}
      />
      <div className="relative z-10">
        <AIPulseDot className="w-3 h-3 mx-auto mb-6" />
        <h2
          className="text-4xl md:text-5xl font-extrabold font-inter mb-4"
          style={{ color: '#E6FEFF', letterSpacing: '-0.03em' }}
        >
          Start Documenting Software Repositories
        </h2>
        <p className="text-base mb-10 max-w-lg mx-auto" style={{ color: '#9FD6D8' }}>
          Connect your GitHub repository or upload a zip archive to generate grounded documentation in seconds.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          <button className="px-8 py-4 rounded-xl text-base font-bold bg-docgen-accent text-docgen-bg shadow-teal-lg transition-all hover:opacity-90">
            Start Free Trial
          </button>
        </div>
      </div>
    </div>
  </section>
);

// ─── Footer ───────────────────────────────────────────────────────────────────

const Footer = () => (
  <footer className="border-t border-docgen-border">
    <div className="max-w-[1440px] mx-auto px-6 md:px-12 py-10 flex flex-col md:flex-row justify-between items-center gap-4">
      <span className="text-xl font-bold font-inter text-docgen-accent">
        DocGen AI
      </span>
      <p className="text-sm text-docgen-secondary">
        © {new Date().getFullYear()} DocGen AI Platform. All rights reserved.
      </p>
    </div>
  </footer>
);

// ─── Main Export ──────────────────────────────────────────────────────────────

export function DocGenLandingScreen() {
  return (
    <div
      className="min-h-screen relative font-inter"
      style={{ background: '#021F21', color: '#E6FEFF' }}
    >
      <GridBackground />
      <NavBar />
      <main className="relative z-10">
        <HeroSection />
        <FeaturesSection />
        <CTABanner />
      </main>
      <Footer />
    </div>
  );
}

export default DocGenLandingScreen;
