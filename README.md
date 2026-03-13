# Agent Assistant — Multi-Agent Task Runner

An AI agent that breaks down complex tasks, executes them step-by-step using tools, and visualizes the entire process in real time.

**Live Demo:** [agent-assistant-sable.vercel.app](https://agent-assistant-sable.vercel.app)

## Features

- **Task Decomposition** — Automatically breaks complex tasks into executable steps
- **Tool Calling** — Agent uses web search, calculator, summarizer, and outline generator
- **Real-time Visualization** — Watch the agent think and act step-by-step
- **Final Synthesis** — Combines all tool results into a structured answer

## Tech Stack

- **Frontend:** Next.js 14 (App Router), TypeScript, Tailwind CSS
- **AI:** Claude Haiku via OpenRouter
- **Agent:** OpenAI tool calling (function calling) + multi-step reasoning loop
- **Streaming:** Server-Sent Events (SSE) — real-time step-by-step updates
- **State Management:** React hooks (useState, useReducer)
- **Icons:** Lucide React
- **Deployment:** Vercel

## How It Works
```
User Input → Agent Plans → Tool Calls → Results → Final Answer
                ↓
        Real-time UI updates at each step
```

1. User submits a complex task
2. Agent analyzes and decides which tools to use
3. Each tool call is executed and visualized in the timeline
4. Agent synthesizes all results into a final answer

## Available Tools

| Tool | Description |
|------|-------------|
| `web_search` | Search for current information on any topic |
| `calculate` | Perform mathematical calculations step-by-step |
| `summarize_text` | Condense long text into key bullet points |
| `generate_outline` | Create structured outlines for any topic |

## Getting Started

### Prerequisites
- Node.js 18+
- OpenRouter API key → [openrouter.ai](https://openrouter.ai)

### Installation
```bash
git clone https://github.com/leo0807/agent-assistant
cd agent-assistant
npm install
```

Create `.env.local`:
```
OPENROUTER_API_KEY=your_key_here
```
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Architecture
```
app/
├── api/agent/route.ts     # Agent loop — tool calling + execution
├── page.tsx               # Main page, state management
└── globals.css            # Design tokens
components/
├── TaskInput.tsx          # Task input form
├── AgentTimeline.tsx      # Step-by-step execution visualizer
└── ToolCallCard.tsx       # Individual tool call display
lib/
├── tools.ts               # Tool definitions + execution logic
└── prompts.ts             # Agent system prompt
```

## License

MIT