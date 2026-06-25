# 🌊 FlowForge

> Where workflows come alive — visualize, analyze, and optimize your DAGs with the power of interactive graph theory.

![FlowForge](https://img.shields.io/badge/React-19.2.4-blue) ![Vite](https://img.shields.io/badge/Vite-8.0.8-purple) ![ReactFlow](https://img.shields.io/badge/ReactFlow-11.11.4-green) ![License](https://img.shields.io/badge/license-MIT-orange)

## ✨ What is FlowForge?

FlowForge is a sophisticated workflow visualization and analysis tool that transforms complex Directed Acyclic Graphs (DAGs) into interactive, explorable experiences. Whether you're designing data pipelines, CI/CD workflows, or task scheduling systems, FlowForge gives you the power to see the big picture while diving deep into the details.

Think of it as your workflow laboratory — where you can experiment with different scenarios, analyze performance bottlenecks, and understand the intricate dance of dependencies that make modern systems work.

## 🚀 Key Features

### 🎨 Interactive DAG Editor
- **Drag-and-drop node creation** — Build your workflow visually
- **Real-time edge connections** — Define dependencies with intuitive drag gestures
- **Dynamic node weights** — Assign execution times and watch the timeline adapt
- **Cycle detection** — Get instant feedback if your workflow has circular dependencies

### 📊 Advanced Analytics
- **Critical Path Analysis** — Identify the longest path through your workflow (the bottleneck)
- **Slack Time Calculation** — Discover which tasks have flexibility and which are time-critical
- **Topological Sorting** — Automatically determine optimal execution order
- **Performance Metrics** — Real-time statistics on execution time, parallelization efficiency, and resource utilization

### ⏱️ Timeline Visualization
- **Gantt Chart** — See your workflow unfold over time
- **Timeline Scrubber** — Play, pause, and scrub through execution simulation
- **Resource Constraints** — Simulate limited resources and watch tasks queue up
- **Execution Logging** — Detailed logs of every task's lifecycle

### 🔮 What-If Analysis
- **Scenario Testing** — Modify node weights and see immediate impact on total execution time
- **Resource Simulation** — Experiment with different parallel task limits
- **Baseline Comparison** — Compare different configurations side-by-side

### 🤖 AI-Powered Pipeline Generation
- **Natural Language Input** — Describe your workflow in plain English
- **Automatic DAG Generation** — Let AI create optimized workflow structures
- **Smart Edge Creation** — Dependencies are inferred and connected automatically

## 🛠️ Tech Stack

- **Frontend**: React 19.2.4 with Vite 8.0.8
- **Visualization**: ReactFlow 11.11.4 for interactive graph rendering
- **Styling**: TailwindCSS 4.2.2 for modern, responsive UI
- **Charts**: Recharts 3.8.1 for beautiful data visualization
- **Algorithms**: Custom implementations of graph algorithms (topological sort, critical path, etc.)
- **Build**: Vite with HMR for lightning-fast development

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/AnuTyagi-1306/FlowForge.git
cd FlowForge/flowforge

# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) to see FlowForge in action.

## 🎯 Usage Guide

### Creating Your First Workflow

1. **Add Nodes**: Click the "Add Node" button to create tasks
2. **Define Weights**: Set execution time (weight) for each node
3. **Connect Edges**: Drag from one node to another to create dependencies
4. **Run Analysis**: Click "Run" to execute the workflow and see results

### Understanding the Analysis

- **Critical Path**: Highlighted in red — this is your bottleneck
- **Slack Time**: Nodes with slack can be delayed without affecting total time
- **Timeline**: Watch tasks execute in real-time with the timeline scrubber

### Resource Constraints

Enable resource constraints to simulate real-world limitations:
- Set maximum parallel tasks
- Watch tasks queue when resources are full
- See how this impacts total execution time

### What-If Scenarios

1. Click "What-If" in the sidebar
2. Modify node weights or resource limits
3. Compare with baseline to see impact

### AI Pipeline Generation

1. Click "Generate Pipeline" 
2. Describe your workflow (e.g., "ETL data pipeline for customer analytics")
3. Let AI create an optimized DAG structure
4. Customize as needed

## 🏗️ Build for Production

```bash
npm run build
```

The optimized production build will be in the `dist/` directory.

## 🌐 Deployment

FlowForge is deployed on Netlify: [https://flowforge-1306.netlify.app](https://flowforge-1306.netlify.app)

To deploy your own version:

```bash
# Using Netlify CLI
npx netlify deploy --prod --dir=dist
```

## 🧮 Graph Algorithms

FlowForge implements several fundamental graph algorithms:

- **Kahn's Algorithm**: Topological sorting for determining execution order
- **Dynamic Programming**: Critical path calculation with weighted nodes
- **Slack Time Analysis**: Identifying flexible vs. critical tasks
- **Cycle Detection**: Ensuring valid DAG structure
- **Execution Timeline**: Computing optimal task scheduling

See `src/utils/graphAlgorithms.js` for implementation details, or `dag_algorithms.cpp` for a C++ reference implementation.

## 🎨 Customization

### Environment Variables

Create a `.env` file for AI pipeline generation:

```env
VITE_GROQ_API_KEY=your_api_key_here
```

### Styling

FlowForge uses TailwindCSS — customize the theme in `tailwind.config.js`.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 📝 License

This project is open source and available under the MIT License.

## 🙏 Acknowledgments

- Built with [React](https://react.dev/)
- Graph visualization powered by [ReactFlow](https://reactflow.dev/)
- Charts by [Recharts](https://recharts.org/)
- Styled with [TailwindCSS](https://tailwindcss.com/)

---

**Ready to forge your workflows?** Start exploring and see your pipelines come alive! 🚀
