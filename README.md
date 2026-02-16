# Second Brain OS

A personal knowledge management system that auto-captures information across all apps, uses AI to understand and connect concepts, and enables instant retrieval through natural language search. The system feels like having perfect memory with zero manual organization required.

## Features

- **Auto-Capture**: Automatically saves bookmarks, takes screenshots, and captures highlighted text
- **AI-Powered Search**: Semantic search using Sentence-BERT embeddings
- **Knowledge Graph**: Visual representation of connections between your knowledge
- **Cross-Platform**: Browser extension for Chrome with web interface
- **Privacy First**: All data encrypted and stored securely

## Tech Stack

### Frontend
- React 18 + TypeScript + Vite
- TailwindCSS with custom "Neural Night" design system
- Radix UI components
- Framer Motion for animations
- Lucide React icons

### Backend
- Node.js 20+ with TypeScript
- Fastify framework
- Drizzle ORM with PostgreSQL
- Supabase for authentication and storage

### AI/ML
- @xenova/transformers for embedding generation
- Tesseract.js for OCR
- pgvector for similarity search

## Project Structure

```
second-brain-os/
├── packages/
│   ├── frontend/     # React web interface
│   ├── backend/      # Node.js API server
│   └── extension/    # Chrome extension
├── package.json      # Monorepo root
└── README.md
```

## Getting Started

1. Install dependencies: `npm install`
2. Set up environment variables (see each package for details)
3. Run in development: `npm run dev`

## Development

This is a monorepo managed with npm workspaces. Each package can be developed independently:

- Frontend: `npm run dev --workspace=frontend`
- Backend: `npm run dev --workspace=backend`
- Extension: `npm run dev --workspace=extension`