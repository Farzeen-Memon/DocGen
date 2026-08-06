'use client';

import React, { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { 
  Send, 
  Bot, 
  User, 
  Sparkles, 
  FileCode, 
  ChevronDown, 
  ChevronUp, 
  Copy, 
  Check, 
  Loader2,
  HelpCircle,
  ShieldCheck,
  Database
} from 'lucide-react';
import { sendChatQuery, Citation } from '@/lib/api';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  citations?: Citation[];
  timestamp: string;
  grounded?: boolean;
}

export const ChatInterface: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Hello! I am **DocGen AI**, your grounded repository RAG assistant powered by **Gemini 2.5 Flash**. I have extracted Tree-sitter AST nodes and indexed semantic code chunks into **Qdrant**. Ask me any question about the authentication flow, JWT tokens, endpoints, functions, or setup instructions!',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      grounded: true
    }
  ]);
  const [inputQuery, setInputQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [expandedCitationId, setExpandedCitationId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSend = async (queryText?: string) => {
    const query = (queryText || inputQuery).trim();
    if (!query || isLoading) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputQuery('');
    setIsLoading(true);

    try {
      const res = await sendChatQuery(query);
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: res.answer,
        citations: res.citations,
        grounded: res.rag_grounded ?? true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (err) {
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'ai',
        text: 'Sorry, I encountered an issue connecting to the RAG query engine. Please check your backend connection.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCitation = (msgId: string, citIdx: number) => {
    const key = `${msgId}-${citIdx}`;
    setExpandedCitationId(prev => prev === key ? null : key);
  };

  const copyText = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const promptSuggestions = [
    "What does this project do?",
    "Explain the authentication flow.",
    "Where is JWT implemented?",
    "How does vector indexing work?",
    "Which files handle REST endpoints?",
    "How do I run this project locally?"
  ];

  return (
    <div className="glass-panel rounded-3xl overflow-hidden h-[calc(100vh-140px)] flex flex-col border border-docgen-border">
      
      {/* Chat Header */}
      <div className="flex items-center justify-between p-4 border-b border-docgen-border bg-docgen-surface/80">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 rounded-xl bg-docgen-accent/10 text-docgen-accent border border-docgen-accent/30">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-docgen-text flex items-center space-x-2">
              <span>Repository AI Chat Assistant</span>
              <span className="w-2 h-2 rounded-full bg-accent-emerald animate-pulse" />
            </h2>
            <p className="text-xs text-docgen-secondary">Grounded Codebase RAG Query Engine</p>
          </div>
        </div>
        <div className="text-xs text-docgen-accent font-mono font-bold flex items-center space-x-1.5 px-3 py-1 rounded-full bg-docgen-accent/10 border border-docgen-accent/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Gemini 2.5 Flash RAG</span>
        </div>
      </div>

      {/* Messages Scroll Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex items-start space-x-3 max-w-4xl ${
              msg.sender === 'user' ? 'ml-auto flex-row-reverse space-x-reverse' : ''
            }`}
          >
            {/* Avatar */}
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-docgen-bg font-bold text-xs shadow-md ${
                msg.sender === 'user'
                  ? 'bg-docgen-accent'
                  : 'bg-docgen-surface border border-docgen-accent/40 text-docgen-accent'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4 text-docgen-bg" /> : <Bot className="w-4 h-4 text-docgen-accent" />}
            </div>

            {/* Bubble Content */}
            <div className={`space-y-2 max-w-3xl ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}>
              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-docgen-accent text-docgen-bg font-medium shadow-teal-sm rounded-tr-none'
                    : 'bg-docgen-surface border border-docgen-border text-docgen-text rounded-tl-none markdown-body'
                }`}
              >
                {msg.sender === 'user' ? (
                  <p>{msg.text}</p>
                ) : (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {msg.text}
                  </ReactMarkdown>
                )}
              </div>

              {/* Citations Drawer */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="p-3 bg-docgen-bg/90 border border-docgen-border rounded-xl space-y-2 mt-2">
                  <div className="text-[11px] font-mono font-bold text-docgen-accent uppercase tracking-wider flex items-center space-x-1.5">
                    <FileCode className="w-3.5 h-3.5" />
                    <span>Retrieved Code Sources ({msg.citations.length})</span>
                  </div>

                  <div className="space-y-1.5">
                    {msg.citations.map((cit, idx) => {
                      const isExpanded = expandedCitationId === `${msg.id}-${idx}`;
                      return (
                        <div key={idx} className="bg-docgen-surface border border-docgen-border rounded-lg overflow-hidden">
                          <button
                            onClick={() => toggleCitation(msg.id, idx)}
                            className="w-full flex items-center justify-between p-2 text-left text-xs font-mono text-docgen-accent hover:bg-docgen-sidebar transition-colors"
                          >
                            <span className="truncate">
                              📄 {cit.file_path} <span className="text-docgen-secondary">L{cit.start_line}-{cit.end_line}</span>
                            </span>
                            {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>

                          {isExpanded && (
                            <div className="p-3 border-t border-docgen-border bg-black/40 relative">
                              <button
                                onClick={() => copyText(cit.snippet, `${msg.id}-${idx}`)}
                                className="absolute right-2 top-2 p-1 rounded bg-docgen-bg text-docgen-secondary hover:text-docgen-text"
                              >
                                {copiedId === `${msg.id}-${idx}` ? <Check className="w-3 h-3 text-accent-emerald" /> : <Copy className="w-3 h-3" />}
                              </button>
                              <pre className="text-[11px] font-mono text-docgen-secondary whitespace-pre-wrap overflow-x-auto">
                                {cit.snippet}
                              </pre>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className={`text-[10px] text-docgen-secondary/70 ${msg.sender === 'user' ? 'text-right' : 'text-left'}`}>
                {msg.timestamp}
              </div>
            </div>

          </div>
        ))}

        {isLoading && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-xl bg-docgen-surface border border-docgen-accent/40 flex items-center justify-center text-docgen-accent">
              <Bot className="w-4 h-4" />
            </div>
            <div className="p-3.5 bg-docgen-surface border border-docgen-border rounded-2xl rounded-tl-none flex items-center space-x-2 text-xs text-docgen-secondary font-mono">
              <Loader2 className="w-4 h-4 animate-spin text-docgen-accent" />
              <span>Searching Qdrant Vector DB & synthesizing Gemini 2.5 Flash RAG response...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Prompt Badges */}
      <div className="p-3 border-t border-docgen-border bg-docgen-bg/60 overflow-x-auto">
        <div className="flex items-center space-x-2 no-scrollbar">
          <span className="text-[11px] font-semibold text-docgen-secondary flex items-center space-x-1 flex-shrink-0">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>Suggested:</span>
          </span>
          {promptSuggestions.map((prompt, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(prompt)}
              disabled={isLoading}
              className="px-3 py-1 bg-docgen-surface border border-docgen-border hover:border-docgen-accent text-docgen-secondary hover:text-docgen-text rounded-xl text-xs font-medium whitespace-nowrap transition-all flex-shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="p-4 border-t border-docgen-border bg-docgen-surface/80">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="relative flex items-center"
        >
          <input
            type="text"
            value={inputQuery}
            onChange={(e) => setInputQuery(e.target.value)}
            placeholder="Ask a question about authentication, functions, REST endpoints, or vector search..."
            disabled={isLoading}
            className="w-full pl-4 pr-12 py-3.5 bg-docgen-bg border border-docgen-border rounded-xl text-xs sm:text-sm text-docgen-text placeholder-docgen-secondary/50 focus:outline-none focus:border-docgen-accent transition-all"
          />
          <button
            type="submit"
            disabled={isLoading || !inputQuery.trim()}
            className="absolute right-2 p-2.5 rounded-xl bg-docgen-accent text-docgen-bg disabled:opacity-40 transition-all shadow-teal-sm"
          >
            <Send className="w-4 h-4 font-bold" />
          </button>
        </form>
      </div>

    </div>
  );
};
