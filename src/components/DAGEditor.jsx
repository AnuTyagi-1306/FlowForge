import { useCallback, useMemo } from 'react'
import ReactFlow, {
  Background,
  Controls,
  addEdge,
  applyEdgeChanges,
  applyNodeChanges,
} from 'reactflow'
import 'reactflow/dist/style.css'

import TaskNode from './nodes/TaskNode.jsx'

export default function DAGEditor({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  onConnect,
  onNodeSelect,
  onEdgeSelect,
  onPaneClick,
  onInit,
}) {
  const nodeTypes = useMemo(() => ({ task: TaskNode }), [])

  const handleNodesChange = useCallback(
    (changes) => {
      onNodesChange((prev) => applyNodeChanges(changes, prev))
    },
    [onNodesChange],
  )

  const handleEdgesChange = useCallback(
    (changes) => {
      onEdgesChange((prev) => applyEdgeChanges(changes, prev))
    },
    [onEdgesChange],
  )

  const handleConnect = useCallback(
    (connection) => {
      if (onConnect) {
        onConnect(connection)
        return
      }
      onEdgesChange((prev) =>
        addEdge({ ...connection, type: 'smoothstep' }, prev),
      )
    },
    [onConnect, onEdgesChange],
  )

  return (
    <div className="h-full w-full overflow-hidden rounded-2xl border border-white/10 bg-zinc-950/30 shadow-sm">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={handleNodesChange}
        onEdgesChange={handleEdgesChange}
        onConnect={handleConnect}
        onNodeClick={(_, node) => onNodeSelect?.(node.id)}
        onEdgeClick={(_, edge) => onEdgeSelect?.(edge.id)}
        onPaneClick={() => onPaneClick?.()}
        onInit={onInit}
        deleteKeyCode={['Backspace', 'Delete']}
        fitView
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{ type: 'smoothstep', animated: false }}
      >
        <Background gap={18} size={1} color="rgba(255,255,255,0.07)" />
        <Controls
          position="bottom-right"
          className="!rounded-xl !border !border-white/10 !bg-zinc-950/60 !shadow-sm"
        />
      </ReactFlow>
    </div>
  )
}

