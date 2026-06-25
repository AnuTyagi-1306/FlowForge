import { useState } from 'react'

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || ""
const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"

const SYSTEM_PROMPT = `You are a workflow architect. Given a task goal, return ONLY a valid JSON object with no markdown, no backticks, no explanation — raw JSON only.

Schema:
{
  "nodes": [
    { "id": "1", "label": "Step Name", "weight": 3 }
  ],
  "edges": [
    { "source": "1", "target": "2" }
  ],
  "metadata": {
    "title": "Pipeline Name",
    "description": "One line description"
  }
}

Rules:
- 4 to 9 nodes only
- weight = estimated duration in minutes, integer between 1 and 10
- edges must form a valid DAG with absolutely no cycles
- node ids must be unique strings: "1", "2", "3" etc
- every node must be reachable from at least one edge
- raw JSON only, no markdown fences, no extra text`

const EXAMPLES = [
  "ETL data pipeline",
  "ML model training workflow", 
  "Content moderation system",
  "CI/CD deployment pipeline"
]

export default function PipelineGenerator({ onPipelineGenerated, onClose }) {
  const [goalText, setGoalText] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')

  const generatePipeline = async () => {
    if (!goalText.trim()) return

    setIsLoading(true)
    setError('')

    try {
      const requestBody = JSON.stringify({
        model: "llama-3.1-8b-instant",
        messages: [
          {
            role: "system",
            content: SYSTEM_PROMPT
          },
          {
            role: "user",
            content: `User goal: ${goalText}`
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
      
      console.log('API URL:', GROQ_URL)
      console.log('Request body:', requestBody)
      
      const response = await fetch(GROQ_URL, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${GROQ_API_KEY}`
        },
        body: requestBody
      })

      console.log('Response status:', response.status)
      console.log('Response headers:', response.headers)

      if (!response.ok) {
        const errorText = await response.text()
        console.log('Error response body:', errorText)
        
        if (response.status === 429) {
          throw new Error('API quota exceeded. Please check your Groq account limits.')
        }
        throw new Error(`API request failed with status ${response.status}: ${errorText}`)
      }

      const data = await response.json()
      
      if (!data.choices?.[0]?.message?.content) {
        throw new Error('Invalid API response')
      }

      let raw = data.choices[0].message.content.trim()
      raw = raw.replace(/```json|```/g, "").trim()
      
      console.log('Raw API response:', raw)
      
      const parsed = JSON.parse(raw)
      console.log('Parsed JSON:', parsed)

      // Validate structure
      if (!parsed.nodes || !parsed.edges || !Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
        throw new Error('Invalid pipeline structure')
      }

      // Step A: Compute layers via topological sort
      const layers = computeLayers(parsed.nodes, parsed.edges)
      
      // Step B: Convert to ReactFlow nodes
      const reactFlowNodes = convertToReactFlowNodes(parsed.nodes, layers)
      
      // Step C: Convert to ReactFlow edges
      const reactFlowEdges = convertToReactFlowEdges(parsed.edges)

      onPipelineGenerated(reactFlowNodes, reactFlowEdges)

    } catch (err) {
      console.error('Pipeline generation error:', err)
      setError('Failed to generate. Try rephrasing your goal.')
    } finally {
      setIsLoading(false)
    }
  }

  const computeLayers = (nodes, edges) => {
    // Build adjacency list and in-degree map
    const adjacencyList = {}
    const inDegree = {}
    const layers = {}

    for (const node of nodes) {
      adjacencyList[node.id] = []
      inDegree[node.id] = 0
      layers[node.id] = 0
    }

    for (const edge of edges) {
      adjacencyList[edge.source].push(edge.target)
      inDegree[edge.target]++
    }

    // Kahn's algorithm for topological sort with layer calculation
    const queue = []
    const order = []

    for (const nodeId of Object.keys(inDegree)) {
      if (inDegree[nodeId] === 0) {
        queue.push(nodeId)
        layers[nodeId] = 0 // Nodes with no parents = layer 0
      }
    }

    let head = 0
    while (head < queue.length) {
      const current = queue[head]
      head += 1
      order.push(current)

      for (const neighbor of adjacencyList[current]) {
        inDegree[neighbor]--
        
        // Calculate layer: max(layer of all parents) + 1
        layers[neighbor] = Math.max(layers[neighbor], layers[current] + 1)
        
        if (inDegree[neighbor] === 0) {
          queue.push(neighbor)
        }
      }
    }

    // Count nodes in each layer for positioning
    const layerCounts = {}
    for (const nodeId of Object.keys(layers)) {
      const layer = layers[nodeId]
      layerCounts[layer] = (layerCounts[layer] || 0) + 1
    }

    // Assign indices within each layer
    const layerIndices = {}
    const currentIndices = {}
    for (const nodeId of order) {
      const layer = layers[nodeId]
      currentIndices[layer] = (currentIndices[layer] || 0)
      layerIndices[nodeId] = currentIndices[layer]
      currentIndices[layer]++
    }

    return { layers, layerIndices, layerCounts }
  }

  const convertToReactFlowNodes = (nodes, { layers, layerIndices }) => {
    return nodes.map((node) => ({
      id: node.id,
      data: { 
        label: node.label, 
        weight: node.weight,
        executionState: 'idle',
        progress: 0
      },
      position: {
        x: layers[node.id] * 220 + 60,
        y: layerIndices[node.id] * 120 + 60
      },
      type: "task"
    }))
  }

  const convertToReactFlowEdges = (edges) => {
    return edges.map((edge) => ({
      id: `e-${edge.source}-${edge.target}`,
      source: edge.source,
      target: edge.target,
      type: "smoothstep",
      animated: false,
      markerEnd: { type: "arrowclosed" }
    }))
  }

  const handleExampleClick = (example) => {
    setGoalText(example)
    setError('')
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: 'rgba(0, 0, 0, 0.25)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)' }}>
      <div className="bg-white/10 dark:bg-white/5 backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl w-full max-w-2xl mx-4">
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold text-white dark:text-white">AI Pipeline Generator</h2>
          <button
            onClick={onClose}
            className="text-white/70 hover:text-white/90 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          <div className="mb-4">
            <label className="block text-sm font-medium text-white/90 mb-2">
              Describe your workflow goal
            </label>
            <textarea
              value={goalText}
              onChange={(e) => {
                setGoalText(e.target.value)
                setError('')
              }}
              placeholder="Describe your workflow goal…"
              className="bg-white/5 border border-white/15 rounded-xl p-3 w-full resize-y text-inherit placeholder-white/30 focus:outline-none focus:border-orange-400/60 focus:ring-2 focus:ring-orange-400/20"
              rows={4}
              disabled={isLoading}
            />
          </div>

          <div className="mb-6">
            <p className="text-sm text-white/70 mb-2">Examples:</p>
            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((example) => (
                <button
                  key={example}
                  onClick={() => handleExampleClick(example)}
                  disabled={isLoading}
                  className="bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm hover:bg-white/20 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {example}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}

          <div className="flex justify-end gap-3">
            <button
              onClick={onClose}
              disabled={isLoading}
              className="bg-white/10 border border-white/20 rounded-xl px-5 py-2.5 hover:bg-white/20 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Cancel
            </button>
            <button
              onClick={generatePipeline}
              disabled={isLoading || !goalText.trim()}
              className="bg-gradient-to-br from-orange-400 to-orange-600 text-white font-semibold px-6 py-2.5 rounded-xl shadow-lg shadow-orange-500/30 hover:opacity-90 hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
            >
              {isLoading ? 'Generating pipeline…' : 'Generate Pipeline'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
