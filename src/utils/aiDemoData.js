export const aiDemoNodes = [
  {
    id: 'ai-fetch-web-data',
    type: 'task',
    position: { x: 80, y: 120 },
    data: { label: 'Fetch Web Data', weight: 2, executionState: 'idle', progress: 0 },
  },
  {
    id: 'ai-fetch-documents',
    type: 'task',
    position: { x: 80, y: 290 },
    data: { label: 'Fetch Documents', weight: 2, executionState: 'idle', progress: 0 },
  },
  {
    id: 'ai-summarize-content',
    type: 'task',
    position: { x: 360, y: 210 },
    data: { label: 'Summarize Content', weight: 3, executionState: 'idle', progress: 0 },
  },
  {
    id: 'ai-extract-insights',
    type: 'task',
    position: { x: 640, y: 210 },
    data: { label: 'Extract Insights', weight: 4, executionState: 'idle', progress: 0 },
  },
  {
    id: 'ai-generate-report',
    type: 'task',
    position: { x: 920, y: 210 },
    data: { label: 'Generate Report', weight: 5, executionState: 'idle', progress: 0 },
  },
  {
    id: 'ai-review-output',
    type: 'task',
    position: { x: 1200, y: 210 },
    data: { label: 'Review Output', weight: 2, executionState: 'idle', progress: 0 },
  },
]

export const aiDemoEdges = [
  { id: 'e-ai-web-summarize', source: 'ai-fetch-web-data', target: 'ai-summarize-content', type: 'smoothstep' },
  { id: 'e-ai-docs-summarize', source: 'ai-fetch-documents', target: 'ai-summarize-content', type: 'smoothstep' },
  { id: 'e-ai-summarize-insights', source: 'ai-summarize-content', target: 'ai-extract-insights', type: 'smoothstep' },
  { id: 'e-ai-insights-report', source: 'ai-extract-insights', target: 'ai-generate-report', type: 'smoothstep' },
  { id: 'e-ai-report-review', source: 'ai-generate-report', target: 'ai-review-output', type: 'smoothstep' },
]

