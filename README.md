# DocGen AI

AI-powered repository documentation generator built using Tree-sitter, LangChain, LangGraph, Retrieval-Augmented Generation (RAG), and Google Gemini.

## Overview

DocGen AI is an AI-powered developer productivity platform that automatically analyzes software repositories and generates structured documentation. Developers can upload a ZIP project or connect a GitHub repository to understand the codebase, generate documentation, and ask repository-specific questions using an AI assistant.

The platform combines Tree-sitter AST parsing, semantic code chunking, vector embeddings, Qdrant, LangChain, LangGraph, and Google Gemini to build a repository-aware Retrieval-Augmented Generation (RAG) system.

---

## Features

- GitHub Repository Integration
- ZIP Project Upload
- Tree-sitter AST Parsing
- Semantic Code Chunking
- Retrieval-Augmented Generation (RAG)
- Qdrant Vector Database
- Repository AI Chat
- Automatic Documentation Generation
- README Generation
- Module Documentation
- Function Documentation
- Class Documentation
- API Documentation
- Markdown Export
- PDF Export

---

## Architecture

```
Developer
      │
      ▼
Upload GitHub Repository / ZIP
      │
      ▼
FastAPI Backend
      │
      ▼
Repository Processing
      │
      ├── Clone Repository
      ├── Tree-sitter AST Parsing
      ├── Semantic Chunking
      ├── Embedding Generation
      └── Store Embeddings in Qdrant
                     │
                     ▼
              LangChain RAG Pipeline
                     │
                     ▼
               LangGraph Workflow
                     │
      ┌──────────────┼──────────────┐
      ▼              ▼              ▼
Documentation    AI Chat      Repository Summary
                     │
                     ▼
            Google Gemini 2.5 Flash
                     │
                     ▼
              Generated Response
```

---

## RAG Pipeline

### Repository Indexing

```
Repository
     │
     ▼
Tree-sitter AST Parser
     │
     ▼
Extract Code Structure
     │
     ▼
Semantic Chunking
     │
     ▼
Embedding Model
     │
     ▼
Qdrant Vector Database
```

### Query Pipeline

```
User Question
      │
      ▼
Generate Query Embedding
      │
      ▼
Semantic Search
      │
      ▼
Retrieve Top Relevant Chunks
      │
      ▼
LangChain Prompt Builder
      │
      ▼
Gemini 2.5 Flash
      │
      ▼
Repository-specific Response
```

---

## Technology Stack

### Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Framer Motion

### Backend

- FastAPI
- Python

### AI Framework

- LangChain
- LangGraph

### Large Language Models

- Google Gemini 2.5 Flash
- Groq (Optional)

### Repository Parsing

- Tree-sitter

### Embeddings

- BAAI/bge-small-en-v1.5

### Vector Database

- Qdrant

### Database

- Supabase PostgreSQL

### Authentication

- Supabase Auth

---

## Documentation Generated

The platform can automatically generate:

- Project Overview
- README
- Installation Guide
- Configuration Guide
- Folder Structure
- Module Documentation
- Class Documentation
- Function Documentation
- API Documentation
- Dependency Overview

---

## Repository AI Chat

Example questions:

- Explain this repository.
- How does authentication work?
- Explain this function.
- Where is JWT implemented?
- How do I run this project?
- Explain the folder structure.
- Which module handles user management?

---

## Project Structure

```
DocGen-AI
│
├── frontend
│
├── backend
│   ├── app
│   │   ├── api
│   │   ├── parsers
│   │   ├── rag
│   │   ├── workflows
│   │   ├── embeddings
│   │   ├── services
│   │   └── main.py
│
├── docs
├── architecture
├── scripts
├── README.md
└── docker-compose.yml
```

---

## Getting Started

### Clone Repository

```bash
git clone https://github.com/<username>/DocGen-AI.git

cd DocGen-AI
```

### Frontend

```bash
cd frontend

npm install

npm run dev
```

### Backend

```bash
cd backend

python -m venv venv

source venv/bin/activate

pip install -r requirements.txt

uvicorn app.main:app --reload
```

---

## Roadmap

- Project Setup
- GitHub Repository Integration
- Tree-sitter AST Parsing
- Semantic Code Chunking
- Embedding Generation
- Qdrant Integration
- LangChain RAG Pipeline
- LangGraph Workflow
- Documentation Generator
- Repository AI Chat
- Markdown Export
- PDF Export
- Deployment

---

## Future Enhancements

- AI Code Review
- Security Scanner
- Architecture Visualization
- Multi-Repository Support
- Incremental Repository Indexing
- Team Collaboration
- Local LLM Support

---

## Author

Farzeen E. Memon

B.E. Computer Engineering

AI & Full Stack Developer
