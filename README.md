<div align="center">

# FlowForge

### Where workflows come alive.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-flowforge1306.netlify.app-0ea5e9?style=for-the-badge&logo=netlify)](https://flowforge1306.netlify.app/)
[![React](https://img.shields.io/badge/React-19.2.4-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8.0.8-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev)
[![ReactFlow](https://img.shields.io/badge/ReactFlow-11.11.4-ff0072?style=for-the-badge)](https://reactflow.dev)
[![Groq](https://img.shields.io/badge/Groq-Llama%203.1-F55036?style=for-the-badge)](https://groq.com)

**[Try it live →](https://flowforge1306.netlify.app/)**

</div>

---

## Overview

FlowForge is an interactive DAG workflow orchestration simulator built with React and ReactFlow. It lets you design, analyze, and simulate Directed Acyclic Graphs — data pipelines, CI/CD workflows, task schedulers — with real-time critical path analysis, Gantt timeline visualization, and AI-powered pipeline generation via Groq.

---

## Screenshot

![FlowForge UI](screenshot.png)

---

## Architecture

```mermaid
flowchart TD
  subgraph CLIENT["Frontend — React 19 + Vite"]
    direction LR
    EDITOR["DAG Editor\nReactFlow canvas"]:::blue
    INSPECTOR["Node Inspector\nweight · slack · status"]:::blue
    TIMELINE["Execution Timeline\nGantt + scrubber"]:::blue
    METRICS["Performance Metrics\nparallelization · utilization"]:::blue
    LOG["Execution Log\nlive task lifecycle"]:::blue
  end

  subgraph ALGO["Graph Algorithms — graphAlgorithms.js"]
    direction LR
    TOPO["Kahn's Algorithm\ntopological sort"]:::purple
    CP["Critical Path\ndynamic programming"]:::purple
    SLACK["Slack Time\nES · LS · EF · LF"]:::purple
    CYCLE["Cycle Detection\nDAG validation"]:::purple
    SIM["Execution Simulator\nresource-constrained scheduling"]:::purple
  end

  subgraph AI["AI Pipeline Generation"]
    GROQ["Groq API\nLlama 3.1 8B Instant"]:::coral
  end

  EDITOR -->|"nodes + edges"| ALGO
  ALGO -->|"critical path · slack"| EDITOR
  ALGO -->|"schedule"| TIMELINE
  ALGO -->|"stats"| METRICS
  GROQ -->|"JSON DAG structure"| EDITOR
  EDITOR -->|"NL prompt"| GROQ

  classDef blue   fill:#0e1e35,stroke:#1e4a7a,color:#60a5fa
  classDef purple fill:#1e1535,stroke:#4a3d7a,color:#c4b5fd
  classDef coral  fill:#2e1510,stroke:#7a3520,color:#fb923c
```

---

## Features

### DAG Editor
- Drag-and-drop node creation with custom task names and execution weights
- Real-time edge connections — draw dependencies with drag gestures
- Cycle detection — instant validation feedback if the graph is no longer a DAG
- Export and import workflows as JSON
- Delete nodes and edges via keyboard (Delete / Backspace)

### Graph Analysis
- **Critical Path** — identifies the longest weighted path (the bottleneck), highlighted in the canvas
- **Slack Time** — per-node flexibility window (ES, LS, EF, LF computed via dynamic programming)
- **Topological Sort** — Kahn's algorithm determines optimal execution order
- **DAG Validity** — live status badge confirms the graph is cycle-free before running

### Execution Simulator
- Animated step-by-step execution across the DAG
- Resource-constrained scheduling — set max parallel tasks and watch the queue
- Real-time execution log with timestamps per task lifecycle event
- Timeline scrubber — play, pause, and seek through execution simulation

### Execution Timeline (Gantt)
- Recharts-powered Gantt chart — task start and end times rendered as horizontal bars
- Live updates as the simulation progresses
- Color-coded by task status (Completed, Running, Pending)

### AI Pipeline Generation
- Natural language input — describe a workflow in plain English
- Groq (Llama 3.1 8B Instant) generates a valid JSON DAG with 4-9 nodes, weighted edges, and no cycles
- Auto-injected into the canvas — customize from there
- Temperature 0.7, max 2000 tokens, OpenAI-compatible endpoint

### Performance Metrics
- Total execution time
- Parallelization efficiency
- Resource utilization
- Per-node weight and slack breakdown

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19.2.4, Vite 8.0.8 |
| Graph visualization | ReactFlow 11.11.4 |
| Charts | Recharts 3.8.1 |
| Styling | TailwindCSS 4.2.2 |
| AI generation | Groq API — Llama 3.1 8B Instant (`llama-3.1-8b-instant`) |
| Algorithms | Custom JS — Kahn's, critical path DP, slack time, cycle detection |
| Deployment | Netlify |

---

## Graph Algorithms

All implemented in `src/utils/graphAlgorithms.js`:

| Algorithm | Purpose |
|-----------|---------|
| Kahn's Algorithm | Topological sort — determines valid execution order |
| Critical Path (DP) | Finds the longest weighted path — the true bottleneck |
| Slack Time | Computes ES, LS, EF, LF per node — identifies flexible tasks |
| Cycle Detection | Validates DAG structure before any analysis runs |
| Execution Simulator | Resource-constrained scheduling with configurable parallelism |

A C++ reference implementation is also included in `dag_algorithms.cpp`.

---

## Running Locally

```bash
# Clone
git clone https://github.com/AnuTyagi-1306/FlowForge.git
cd FlowForge/flowforge

# Install dependencies
npm install

# Add your Groq API key
echo "VITE_GROQ_API_KEY=your_key_here" > .env

# Start dev server
npm run dev
# → http://localhost:5173
```

### Getting a Groq API Key
1. Go to [console.groq.com](https://console.groq.com)
2. Sign up and create an API key
3. Paste it into `.env` as `VITE_GROQ_API_KEY`

---

## Usage

**Build a workflow manually**
1. Click "Add Node" to create tasks
2. Set execution weight per node via the Node Inspector slider
3. Drag between nodes to connect dependencies
4. Click "Run" to simulate — critical path highlights in the canvas

**Generate with AI**
1. Click "AI Generate"
2. Describe your workflow — e.g. "ETL pipeline for customer analytics"
3. Groq generates a valid DAG and injects it into the canvas
4. Customize weights and connections as needed

**Analyze**
- Check the Gantt chart for task scheduling
- Use the timeline scrubber to step through execution
- Review slack time per node in the Node Inspector
- Set resource constraints to simulate limited parallelism

---

## Deployment

Live at [flowforge1306.netlify.app](https://flowforge1306.netlify.app/)

To deploy your own:
```bash
npm run build
npx netlify deploy --prod --dir=dist
```

---

## Project Structure

```
FlowForge/
├── flowforge/
│   ├── src/
│   │   ├── components/          # React UI components
│   │   ├── utils/
│   │   │   └── graphAlgorithms.js   # All graph algorithm implementations
│   │   └── App.jsx              # Root component
│   ├── dag_algorithms.cpp       # C++ reference implementation
│   ├── .env                     # VITE_GROQ_API_KEY (not committed)
│   └── vite.config.js
└── README.md
```

---

## Roadmap

| Feature | Status |
|---------|--------|
| DAG editor + critical path | Done |
| Gantt timeline + scrubber | Done |
| AI pipeline generation (Groq) | Done |
| Resource-constrained simulation | Done |
| What-if scenario comparison | Planned |
| Collaborative editing | Planned |
| Export as image / PDF | Planned |
| Backend persistence | Planned |

---

<div align="center">

Visualize, analyze, and optimize your workflows

[flowforge1306.netlify.app](https://flowforge1306.netlify.app) · [github.com/AnuTyagi-1306](https://github.com/AnuTyagi-1306)

</div>
