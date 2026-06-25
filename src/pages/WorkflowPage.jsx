import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { addEdge } from 'reactflow'

import DemoTooltip from '../components/DemoTooltip.jsx'
import AccordionSection from '../components/AccordionSection.jsx'
import Sidebar from '../components/Sidebar.jsx'
import TopHeader from '../components/TopHeader.jsx'
import DAGEditor from '../components/DAGEditor.jsx'
import PipelineGenerator from '../components/PipelineGenerator.jsx'
import GanttChart from '../components/GanttChart.jsx'
import NodeInspector from '../components/NodeInspector.jsx'
import PerformanceMetrics from '../components/PerformanceMetrics.jsx'
import ResourceControls from '../components/ResourceControls.jsx'
import TimelineScrubber from '../components/TimelineScrubber.jsx'
import ExecutionLogPanel from '../components/ExecutionLogPanel.jsx'
import WhatIfPanel from '../components/WhatIfPanel.jsx'
import { aiDemoEdges, aiDemoNodes } from '../utils/aiDemoData.js'
import { createId } from '../utils/id.js'
import {
  buildExecutionBatches,
  buildGraph,
  computeConstrainedExecutionTime,
  computeCriticalPath,
  computeExecutionTimeline,
  computeSlackTimes,
  hasCycle,
  topoSort,
} from '../utils/graphAlgorithms.js'

const DEFAULT_WEIGHT = 1
const MS_PER_WEIGHT_UNIT = 700
const TOOLTIP_DURATION_MS = 2000
const SCRUBBER_PLAY_SPEED = 1

export default function WorkflowPage() {
  const taskCounterRef = useRef(1)
  const runIdRef = useRef(0)
  const simulationTimeoutIdsRef = useRef([])
  const demoTimeoutIdsRef = useRef([])
  const tooltipTimeoutRef = useRef(null)
  const importInputRef = useRef(null)
  const scrubberRafRef = useRef(null)
  const scrubberPlayStartRef = useRef(0)
  const scrubberStartTimeRef = useRef(0)

  const [nodes, setNodes] = useState(() => [])
  const [edges, setEdges] = useState(() => [])
  const [analysis, setAnalysis] = useState({
    hasCycle: false,
    totalTime: null,
    criticalPath: [],
    criticalPathSet: new Set(),
    slackById: {},
    timeline: [],
  })
  const [status, setStatus] = useState('Idle')
  const [selectedNodeId, setSelectedNodeId] = useState(null)
  const [selectedEdgeId, setSelectedEdgeId] = useState(null)
  const [demoTooltip, setDemoTooltip] = useState('')
  const [demoFocusNodeIds, setDemoFocusNodeIds] = useState(new Set())
  const [parallelFocusNodeIds, setParallelFocusNodeIds] = useState(new Set())
  const [currentTime, setCurrentTime] = useState(0)
  const [isScrubberActive, setIsScrubberActive] = useState(false)
  const [isTimelinePlaying, setIsTimelinePlaying] = useState(false)
  const [resourceConstraintEnabled, setResourceConstraintEnabled] = useState(false)
  const [maxParallelTasks, setMaxParallelTasks] = useState(2)
  const [runningTaskCount, setRunningTaskCount] = useState(0)
  const [queuedTaskCount, setQueuedTaskCount] = useState(0)
  const [logs, setLogs] = useState([])
  const [pauseLogging, setPauseLogging] = useState(false)
  const simulationStartMsRef = useRef(0)
  const [whatIfBase, setWhatIfBase] = useState(null)
  const [lastChangedNodeId, setLastChangedNodeId] = useState(null)
  const [openSidebarSections, setOpenSidebarSections] = useState({
    node: true,
    metrics: false,
    resource: false,
  })
  const [showGenerator, setShowGenerator] = useState(false)
  const [reactFlowInstance, setReactFlowInstance] = useState(null)

  const clearRunningTimers = useCallback(() => {
    for (const timeoutId of simulationTimeoutIdsRef.current) {
      clearTimeout(timeoutId)
    }
    simulationTimeoutIdsRef.current = []
  }, [])

  const clearDemoTimers = useCallback(() => {
    for (const timeoutId of demoTimeoutIdsRef.current) {
      clearTimeout(timeoutId)
    }
    demoTimeoutIdsRef.current = []
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current)
      tooltipTimeoutRef.current = null
    }
    setDemoTooltip('')
    setDemoFocusNodeIds(new Set())
    setParallelFocusNodeIds(new Set())
  }, [])

  const showDemoTooltip = useCallback((message) => {
    setDemoTooltip(message)
    if (tooltipTimeoutRef.current) {
      clearTimeout(tooltipTimeoutRef.current)
    }
    tooltipTimeoutRef.current = setTimeout(() => {
      setDemoTooltip('')
      tooltipTimeoutRef.current = null
    }, TOOLTIP_DURATION_MS)
  }, [])

  const resetExecutionState = useCallback((nextNodes) => {
    return nextNodes.map((node) => ({
      ...node,
      data: {
        ...node.data,
        executionState: 'idle',
        progress: 0,
        isQueued: false,
      },
    }))
  }, [])

  const getSimulationTime = useCallback(() => {
    if (!simulationStartMsRef.current) {
      return 0
    }
    const elapsedMs = Date.now() - simulationStartMsRef.current
    return elapsedMs / MS_PER_WEIGHT_UNIT
  }, [])

  const appendLog = useCallback(
    (message, type = 'system') => {
      if (pauseLogging) {
        return
      }
      const time = getSimulationTime()
      setLogs((prev) => [...prev, { time, message, type }])
    },
    [getSimulationTime, pauseLogging],
  )

  const recomputeAnalysis = useCallback((nextNodes, nextEdges) => {
    if (hasCycle(nextNodes, nextEdges)) {
      setAnalysis({
        hasCycle: true,
        totalTime: null,
        criticalPath: [],
        criticalPathSet: new Set(),
        slackById: {},
        timeline: [],
      })
      return
    }

    const { totalTime, criticalPath } = computeCriticalPath(nextNodes, nextEdges)
    const criticalPathSet = new Set(criticalPath)
    const timeline = computeExecutionTimeline(nextNodes, nextEdges).map((item) => ({
      ...item,
      isCritical: criticalPathSet.has(item.id),
    }))
    const slackById = computeSlackTimes(nextNodes, nextEdges)

    setAnalysis({
      hasCycle: false,
      totalTime,
      criticalPath,
      criticalPathSet,
      slackById,
      timeline,
    })
  }, [])

  const decorateNodes = useCallback(
    (baseNodes) =>
      baseNodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          isCritical: analysis.criticalPathSet.has(node.id),
          isDemoFocus: demoFocusNodeIds.has(node.id),
          isParallelFocus: parallelFocusNodeIds.has(node.id),
          executionState: isScrubberActive
            ? (() => {
                const timelineEntry = analysis.timeline.find((item) => item.id === node.id)
                if (!timelineEntry) {
                  return 'pending'
                }
                if (currentTime < timelineEntry.start) {
                  return 'pending'
                }
                if (currentTime >= timelineEntry.end) {
                  return 'completed'
                }
                return 'running'
              })()
            : node.data.executionState,
          progress: isScrubberActive
            ? (() => {
                const timelineEntry = analysis.timeline.find((item) => item.id === node.id)
                if (!timelineEntry) {
                  return 0
                }
                if (currentTime < timelineEntry.start) {
                  return 0
                }
                if (currentTime >= timelineEntry.end) {
                  return 100
                }
                const elapsed = currentTime - timelineEntry.start
                return Math.max(
                  0,
                  Math.min(100, (elapsed / Math.max(timelineEntry.duration, 0.001)) * 100),
                )
              })()
            : node.data.progress,
          slack: analysis.slackById[node.id] ?? 0,
        },
      })),
    [
      analysis.criticalPathSet,
      analysis.slackById,
      analysis.timeline,
      currentTime,
      demoFocusNodeIds,
      isScrubberActive,
      parallelFocusNodeIds,
    ],
  )

  const decoratedEdges = useMemo(() => {
    return edges.map((edge) => {
      const isCriticalEdge = analysis.criticalPathSet.has(edge.source) && analysis.criticalPathSet.has(edge.target)
      return {
        ...edge,
        style: isCriticalEdge
          ? { stroke: 'rgba(209,141,79,0.95)', strokeWidth: 3.5 }
          : { stroke: 'rgba(95,129,149,0.65)', strokeWidth: 2 },
      }
    })
  }, [analysis.criticalPathSet, edges])

  useEffect(() => {
    return () => {
      clearRunningTimers()
      clearDemoTimers()
    }
  }, [clearDemoTimers, clearRunningTimers])

  useEffect(() => {
    recomputeAnalysis(nodes, edges)
  }, [edges, nodes, recomputeAnalysis])

  useEffect(() => {
    if (!isTimelinePlaying || !isScrubberActive) {
      return
    }
    const total = Number.isFinite(analysis.totalTime) ? analysis.totalTime : 0
    if (total <= 0) {
      setIsTimelinePlaying(false)
      return
    }

    const tick = (nowMs) => {
      const elapsedUnits =
        ((nowMs - scrubberPlayStartRef.current) / MS_PER_WEIGHT_UNIT) *
        SCRUBBER_PLAY_SPEED
      const nextTime = Math.min(total, scrubberStartTimeRef.current + elapsedUnits)

      setCurrentTime(nextTime)

      if (nextTime >= total - 1e-6) {
        setIsTimelinePlaying(false)
        scrubberRafRef.current = null
        return
      }
      scrubberRafRef.current = requestAnimationFrame(tick)
    }

    scrubberRafRef.current = requestAnimationFrame(tick)

    return () => {
      if (scrubberRafRef.current) {
        cancelAnimationFrame(scrubberRafRef.current)
        scrubberRafRef.current = null
      }
    }
  }, [analysis.totalTime, isScrubberActive, isTimelinePlaying])

  const addNode = useCallback(() => {
    const taskNumber = taskCounterRef.current++
    const id = createId('task')
    setStatus('Idle')
    setSelectedNodeId(id)
    setSelectedEdgeId(null)
    setWhatIfBase(null)
    setLastChangedNodeId(null)
    setIsScrubberActive(false)
    setIsTimelinePlaying(false)
    setCurrentTime(0)
    clearDemoTimers()
    runIdRef.current += 1
    clearRunningTimers()

    setNodes((prev) => {
      const randomX = 100 + Math.floor(Math.random() * 700)
      const randomY = 80 + Math.floor(Math.random() * 420)
      const nextNodes = [
        ...prev,
        {
          id,
          type: 'task',
          position: { x: randomX, y: randomY },
          data: {
            label: `Task ${taskNumber}`,
            weight: DEFAULT_WEIGHT,
            executionState: 'idle',
            progress: 0,
          },
        },
      ]
      recomputeAnalysis(nextNodes, edges)
      return nextNodes
    })
  }, [clearDemoTimers, clearRunningTimers, edges, recomputeAnalysis])

  const updateSelectedNodeWeight = useCallback(
    (nextWeight) => {
      if (!selectedNodeId || !Number.isFinite(nextWeight)) {
        return
      }

      const normalizedWeight = Math.max(1, Math.floor(nextWeight))
      if (!whatIfBase) {
        const labelMap = Object.fromEntries(
          nodes.map((node) => [node.id, node.data?.label ?? node.id]),
        )
        setWhatIfBase({
          baseTotalTime: analysis.totalTime,
          baseCriticalPath: analysis.criticalPath,
          baseCriticalPathLabels: analysis.criticalPath.map(
            (nodeId) => labelMap[nodeId] ?? nodeId,
          ),
          baseTotalWork: nodes.reduce(
            (sum, node) => sum + Math.max(0, Number(node.data?.weight ?? 0)),
            0,
          ),
        })
      }

      setNodes((prev) => {
        const nextNodes = prev.map((node) =>
          node.id === selectedNodeId
            ? { ...node, data: { ...node.data, weight: normalizedWeight } }
            : node,
        )
        setLastChangedNodeId(selectedNodeId)
        recomputeAnalysis(nextNodes, edges)
        return nextNodes
      })
    },
    [
      analysis.criticalPath,
      analysis.totalTime,
      edges,
      nodes,
      recomputeAnalysis,
      selectedNodeId,
      whatIfBase,
    ],
  )

  const updateSelectedNodeName = useCallback(
    (nextName) => {
      if (!selectedNodeId) {
        return
      }
      const normalizedName = nextName.trimStart()
      setNodes((prev) => {
        const nextNodes = prev.map((node) =>
          node.id === selectedNodeId
            ? {
                ...node,
                data: { ...node.data, label: normalizedName },
              }
            : node,
        )
        recomputeAnalysis(nextNodes, edges)
        return nextNodes
      })
    },
    [edges, recomputeAnalysis, selectedNodeId],
  )

  const resetSimulation = useCallback(() => {
    runIdRef.current += 1
    clearRunningTimers()
    clearDemoTimers()
    setStatus('Idle')
    setSelectedEdgeId(null)
    setWhatIfBase(null)
    setLastChangedNodeId(null)
    setIsScrubberActive(false)
    setIsTimelinePlaying(false)
    setCurrentTime(0)
    setNodes((prev) => resetExecutionState(prev))
    appendLog('Simulation reset', 'system')
  }, [appendLog, clearDemoTimers, clearRunningTimers, resetExecutionState])

  const startDemoHighlights = useCallback(
    (criticalPathSet) => {
      clearDemoTimers()

      const schedule = (delay, fn) => {
        const timeoutId = setTimeout(fn, delay)
        demoTimeoutIdsRef.current.push(timeoutId)
      }

      schedule(500, () => {
        setParallelFocusNodeIds(
          new Set(['ai-fetch-web-data', 'ai-fetch-documents']),
        )
        setDemoFocusNodeIds(new Set(['ai-fetch-web-data', 'ai-fetch-documents']))
        showDemoTooltip('Parallel AI agents fetching data')
      })

      schedule(2500, () => {
        setParallelFocusNodeIds(new Set())
        setDemoFocusNodeIds(new Set(['ai-summarize-content']))
        showDemoTooltip('Data merged and summarized')
      })

      schedule(4500, () => {
        setDemoFocusNodeIds(new Set(['ai-extract-insights']))
        showDemoTooltip('AI extracting key insights')
      })

      schedule(6500, () => {
        setDemoFocusNodeIds(new Set(['ai-generate-report']))
        showDemoTooltip('Generating final report')
      })

      schedule(8500, () => {
        setDemoFocusNodeIds(new Set(['ai-review-output']))
        showDemoTooltip('Final review stage')
      })

      schedule(10000, () => {
        setParallelFocusNodeIds(new Set())
        setDemoFocusNodeIds(new Set(criticalPathSet))
        showDemoTooltip('Critical path determines total execution time')
      })
    },
    [clearDemoTimers, showDemoTooltip],
  )

  const runSimulation = useCallback(async (options = {}) => {
    const { isDemo = false } = options
    if (isScrubberActive) {
      window.alert('Pause/disable timeline scrubber before running simulation.')
      return
    }
    const currentRunId = runIdRef.current + 1
    runIdRef.current = currentRunId
    simulationStartMsRef.current = Date.now()
    clearRunningTimers()
    appendLog('Simulation started', 'system')

    if (analysis.hasCycle) {
      setStatus('Idle')
      setNodes((prev) => resetExecutionState(prev))
      window.alert('Cycle detected! DAG invalid')
      return
    }

    const order = topoSort(nodes, edges)

    setStatus(isDemo ? 'AI Agents Running...' : 'Running...')
    setNodes((prev) => resetExecutionState(prev))
    setRunningTaskCount(0)
    setQueuedTaskCount(0)

    const nodeWeightMap = Object.fromEntries(
      nodes.map((node) => [node.id, Number(node.data?.weight ?? 1)]),
    )

    if (resourceConstraintEnabled) {
      const { adjacencyList, inDegree } = buildGraph(nodes, edges)
      const readyQueue = []
      for (const nodeId of Object.keys(inDegree)) {
        if (inDegree[nodeId] === 0) {
          readyQueue.push(nodeId)
        }
      }

      setQueuedTaskCount(readyQueue.length)
      setNodes((prev) =>
        prev.map((node) =>
          readyQueue.includes(node.id)
            ? { ...node, data: { ...node.data, executionState: 'queued', progress: 0 } }
            : node,
        ),
      )

      await new Promise((resolve) => {
        let running = 0
        let completed = 0
        const maxK = Math.max(1, Math.floor(maxParallelTasks))

        const launchAvailableTasks = () => {
          if (runIdRef.current !== currentRunId) {
            resolve()
            return
          }

          while (running < maxK && readyQueue.length > 0) {
            const nodeId = readyQueue.shift()
            running += 1
            setRunningTaskCount(running)
            setQueuedTaskCount(readyQueue.length)
            appendLog(`${nodes.find((node) => node.id === nodeId)?.data?.label ?? nodeId} started`, 'start')

            setNodes((prev) =>
              prev.map((node) =>
                node.id === nodeId
                  ? {
                      ...node,
                      data: { ...node.data, executionState: 'running', progress: 100 },
                    }
                  : node,
              ),
            )

            const durationMs = Math.max(
              250,
              Math.floor((nodeWeightMap[nodeId] || 1) * MS_PER_WEIGHT_UNIT),
            )

            const timeoutId = setTimeout(() => {
              if (runIdRef.current !== currentRunId) {
                resolve()
                return
              }

              running -= 1
              completed += 1
              setRunningTaskCount(running)

              setNodes((prev) =>
                prev.map((node) =>
                  node.id === nodeId
                    ? {
                        ...node,
                        data: { ...node.data, executionState: 'completed', progress: 100 },
                      }
                    : node,
                ),
              )
              appendLog(
                `${nodes.find((node) => node.id === nodeId)?.data?.label ?? nodeId} completed`,
                'complete',
              )

              for (const neighborId of adjacencyList[nodeId] ?? []) {
                inDegree[neighborId] -= 1
                if (inDegree[neighborId] === 0) {
                  readyQueue.push(neighborId)
                  if (running >= maxK) {
                    appendLog(
                      `${nodes.find((node) => node.id === neighborId)?.data?.label ?? neighborId} waiting due to resource constraint`,
                      'waiting',
                    )
                  }
                  setNodes((prev) =>
                    prev.map((node) =>
                      node.id === neighborId
                        ? {
                            ...node,
                            data: { ...node.data, executionState: 'queued', progress: 0 },
                          }
                        : node,
                    ),
                  )
                }
              }

              setQueuedTaskCount(readyQueue.length)

              if (completed >= nodes.length) {
                resolve()
                return
              }
              if (isDemo) {
                setStatus('Processing...')
              }
              launchAvailableTasks()
            }, durationMs)

            simulationTimeoutIdsRef.current.push(timeoutId)
          }
        }

        launchAvailableTasks()
      })

      if (runIdRef.current !== currentRunId) {
        return
      }

      setStatus('Completed')
      setRunningTaskCount(0)
      setQueuedTaskCount(0)
      appendLog('Simulation completed', 'system')
      console.log('Topological order:', order)
      console.log('Total execution time:', analysis.totalTime)
      return
    }

    const batches = buildExecutionBatches(nodes, edges)

    const runNode = (nodeId) =>
      new Promise((resolve) => {
        if (runIdRef.current !== currentRunId) {
          resolve()
          return
        }

        setNodes((prev) =>
          prev.map((node) =>
            node.id === nodeId
              ? {
                  ...node,
                  data: { ...node.data, executionState: 'running', progress: 100 },
                }
              : node,
          ),
        )
        appendLog(`${nodes.find((node) => node.id === nodeId)?.data?.label ?? nodeId} started`, 'start')

        const durationMs = Math.max(
          250,
          Math.floor((nodeWeightMap[nodeId] || 1) * MS_PER_WEIGHT_UNIT),
        )

        const timeoutId = setTimeout(() => {
          if (runIdRef.current !== currentRunId) {
            resolve()
            return
          }

          setNodes((prev) =>
            prev.map((node) =>
              node.id === nodeId
                ? {
                    ...node,
                    data: { ...node.data, executionState: 'completed', progress: 100 },
                  }
                : node,
            ),
          )
          appendLog(`${nodes.find((node) => node.id === nodeId)?.data?.label ?? nodeId} completed`, 'complete')
          resolve()
        }, durationMs)

        simulationTimeoutIdsRef.current.push(timeoutId)
      })

    for (let index = 0; index < batches.length; index += 1) {
      const batch = batches[index]
      if (runIdRef.current !== currentRunId) {
        return
      }
      if (isDemo && index > 0) {
        setStatus('Processing...')
      }
      await Promise.all(batch.map((nodeId) => runNode(nodeId)))
    }

    if (runIdRef.current !== currentRunId) {
      return
    }

    setStatus('Completed')
    setRunningTaskCount(0)
    setQueuedTaskCount(0)
    appendLog('Simulation completed', 'system')

    console.log('Topological order:', order)
    console.log('Total execution time:', analysis.totalTime)
  }, [
    analysis.hasCycle,
    analysis.totalTime,
    appendLog,
    clearRunningTimers,
    edges,
    maxParallelTasks,
    nodes,
    resetExecutionState,
    resourceConstraintEnabled,
  ])

  const loadAIDemoGraph = useCallback(() => {
    const demoNodes = aiDemoNodes.map((node) => ({
      ...node,
      position: { ...node.position },
      data: { ...node.data, executionState: 'idle', progress: 0 },
    }))
    const demoEdges = aiDemoEdges.map((edge) => ({ ...edge }))

    runIdRef.current += 1
    clearRunningTimers()
    clearDemoTimers()
    setSelectedNodeId(null)
    setSelectedEdgeId(null)
    setWhatIfBase(null)
    setLastChangedNodeId(null)
    setStatus('Demo Loaded')
    appendLog('AI demo graph loaded', 'system')
    setIsScrubberActive(false)
    setIsTimelinePlaying(false)
    setCurrentTime(0)
    setNodes(demoNodes)
    setEdges(demoEdges)

    const demoOrder = topoSort(demoNodes, demoEdges)
    const { totalTime, criticalPath } = computeCriticalPath(demoNodes, demoEdges)
    const criticalPathSet = new Set(criticalPath)

    console.log('AI Demo topological order:', demoOrder)
    console.log('AI Demo critical path:', criticalPath)
    console.log('AI Demo total execution time:', totalTime)

    startDemoHighlights(criticalPathSet)

    const autoRunId = setTimeout(() => {
      runSimulation({ isDemo: true })
    }, 1000)
    demoTimeoutIdsRef.current.push(autoRunId)
  }, [appendLog, clearDemoTimers, clearRunningTimers, runSimulation, startDemoHighlights])

  const handleConnect = useCallback(
    (connection) => {
      runIdRef.current += 1
      clearRunningTimers()
      setStatus('Idle')
      setWhatIfBase(null)
      setLastChangedNodeId(null)
      setIsScrubberActive(false)
      setIsTimelinePlaying(false)
      setCurrentTime(0)
      clearDemoTimers()

      setEdges((prevEdges) => {
        const nextEdges = addEdge({ ...connection, type: 'smoothstep' }, prevEdges)
        recomputeAnalysis(nodes, nextEdges)
        return nextEdges
      })
      setSelectedEdgeId(null)
    },
    [clearDemoTimers, clearRunningTimers, nodes, recomputeAnalysis],
  )

  const handleNodesChange = useCallback(
    (updater) => {
      setNodes((prevNodes) => {
        const nextNodes =
          typeof updater === 'function' ? updater(prevNodes) : updater

        if (selectedNodeId && !nextNodes.some((node) => node.id === selectedNodeId)) {
          setSelectedNodeId(null)
        }

        recomputeAnalysis(nextNodes, edges)
        setWhatIfBase(null)
        setLastChangedNodeId(null)
        clearDemoTimers()
        setStatus('Idle')
        setIsScrubberActive(false)
        setIsTimelinePlaying(false)
        setCurrentTime(0)
        return nextNodes
      })
    },
    [clearDemoTimers, edges, recomputeAnalysis, selectedNodeId],
  )

  const handleEdgesChange = useCallback(
    (updater) => {
      setEdges((prevEdges) => {
        const nextEdges =
          typeof updater === 'function' ? updater(prevEdges) : updater
        recomputeAnalysis(nodes, nextEdges)
        setWhatIfBase(null)
        setLastChangedNodeId(null)
        clearDemoTimers()
        setStatus('Idle')
        setIsScrubberActive(false)
        setIsTimelinePlaying(false)
        setCurrentTime(0)
        return nextEdges
      })
    },
    [clearDemoTimers, nodes, recomputeAnalysis],
  )

  const deleteSelectedNode = useCallback(() => {
    if (!selectedNodeId) {
      return
    }
    setNodes((prev) => {
      const nextNodes = prev.filter((node) => node.id !== selectedNodeId)
      return nextNodes
    })
    setEdges((prev) => {
      const nextEdges = prev.filter(
        (edge) => edge.source !== selectedNodeId && edge.target !== selectedNodeId,
      )
      return nextEdges
    })
    setSelectedNodeId(null)
    setSelectedEdgeId(null)
    setWhatIfBase(null)
    setLastChangedNodeId(null)
    clearDemoTimers()
    setStatus('Idle')
    setIsScrubberActive(false)
    setIsTimelinePlaying(false)
    setCurrentTime(0)
  }, [clearDemoTimers, selectedNodeId])

  const deleteSelectedEdge = useCallback(() => {
    if (!selectedEdgeId) {
      return
    }
    setEdges((prev) => prev.filter((edge) => edge.id !== selectedEdgeId))
    setSelectedEdgeId(null)
    setWhatIfBase(null)
    setLastChangedNodeId(null)
    clearDemoTimers()
    setStatus('Idle')
    setIsScrubberActive(false)
    setIsTimelinePlaying(false)
    setCurrentTime(0)
  }, [clearDemoTimers, selectedEdgeId])

  const exportGraph = useCallback(() => {
    const payload = {
      nodes,
      edges,
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = 'flowforge-graph.json'
    anchor.click()
    URL.revokeObjectURL(url)
  }, [edges, nodes])

  const triggerImport = useCallback(() => {
    importInputRef.current?.click()
  }, [])

  const importGraph = useCallback(
    async (event) => {
      const file = event.target.files?.[0]
      if (!file) {
        return
      }

      try {
        const text = await file.text()
        const parsed = JSON.parse(text)

        if (!Array.isArray(parsed.nodes) || !Array.isArray(parsed.edges)) {
          throw new Error('JSON must contain nodes[] and edges[]')
        }

        const normalizedNodes = parsed.nodes.map((node, index) => ({
          id: String(node.id ?? createId('task')),
          type: 'task',
          position: node.position ?? { x: 120 + index * 25, y: 100 + index * 18 },
          data: {
            label: node.data?.label ?? `Task ${index + 1}`,
            weight: Math.max(1, Number(node.data?.weight ?? DEFAULT_WEIGHT)),
            executionState: 'idle',
            progress: 0,
          },
        }))

        const normalizedEdges = parsed.edges.map((edge) => ({
          ...edge,
          id: String(edge.id ?? createId('edge')),
          source: String(edge.source),
          target: String(edge.target),
          type: edge.type ?? 'smoothstep',
        }))

        runIdRef.current += 1
        clearRunningTimers()
        setStatus('Idle')
        setSelectedNodeId(null)
        setSelectedEdgeId(null)
        setWhatIfBase(null)
        setLastChangedNodeId(null)
        clearDemoTimers()
        setIsScrubberActive(false)
        setIsTimelinePlaying(false)
        setCurrentTime(0)
        setNodes(normalizedNodes)
        setEdges(normalizedEdges)
        recomputeAnalysis(normalizedNodes, normalizedEdges)
      } catch (error) {
        window.alert(`Invalid JSON import: ${error.message}`)
      } finally {
        event.target.value = ''
      }
    },
    [clearDemoTimers, clearRunningTimers, recomputeAnalysis],
  )

  const selectedNode = useMemo(
    () => decorateNodes(nodes).find((node) => node.id === selectedNodeId) ?? null,
    [decorateNodes, nodes, selectedNodeId],
  )

  const metrics = useMemo(() => {
    const totalWork = nodes.reduce(
      (sum, node) => sum + Math.max(0, Number(node.data?.weight ?? 0)),
      0,
    )
    const unconstrainedTime = Number.isFinite(analysis.totalTime)
      ? analysis.totalTime
      : null
    const constrainedTime =
      resourceConstraintEnabled && nodes.length > 0
        ? computeConstrainedExecutionTime(nodes, edges, maxParallelTasks)
        : unconstrainedTime
    const minExecutionTime = constrainedTime
    const parallelismGain =
      Number.isFinite(minExecutionTime) && minExecutionTime > 0
        ? totalWork / minExecutionTime
        : null

    const nodeLabelMap = Object.fromEntries(
      nodes.map((node) => [node.id, node.data?.label ?? node.id]),
    )
    const criticalPathLabels = analysis.criticalPath.map(
      (nodeId) => nodeLabelMap[nodeId] ?? nodeId,
    )

    return {
      totalWork,
      minExecutionTime,
      parallelismGain,
      criticalPathLabels,
    }
  }, [
    analysis.criticalPath,
    analysis.totalTime,
    edges,
    maxParallelTasks,
    nodes,
    resourceConstraintEnabled,
  ])

  const runWhatIfAnalysis = useCallback(() => {
    setWhatIfBase({
      baseTotalTime: metrics.minExecutionTime,
      baseCriticalPath: analysis.criticalPath,
      baseCriticalPathLabels: metrics.criticalPathLabels,
      baseTotalWork: metrics.totalWork,
    })
  }, [analysis.criticalPath, metrics.criticalPathLabels, metrics.minExecutionTime, metrics.totalWork])

  const whatIfCurrent = useMemo(
    () => ({
      newTotalTime: metrics.minExecutionTime,
      newCriticalPath: analysis.criticalPath,
      newCriticalPathLabels: metrics.criticalPathLabels,
      newTotalWork: metrics.totalWork,
    }),
    [analysis.criticalPath, metrics.criticalPathLabels, metrics.minExecutionTime, metrics.totalWork],
  )

  const lastChangedNodeLabel = useMemo(() => {
    if (!lastChangedNodeId) {
      return null
    }
    return nodes.find((node) => node.id === lastChangedNodeId)?.data?.label ?? null
  }, [lastChangedNodeId, nodes])

  const changedNodeOnCriticalPath = useMemo(() => {
    if (!lastChangedNodeId) {
      return false
    }
    return analysis.criticalPathSet.has(lastChangedNodeId)
  }, [analysis.criticalPathSet, lastChangedNodeId])

  const handlePipelineGenerated = useCallback((newNodes, newEdges) => {
    setNodes(newNodes)
    setEdges(newEdges)
    setShowGenerator(false)
    setTimeout(() => {
      if (reactFlowInstance) {
        reactFlowInstance.fitView({ padding: 0.2 })
      }
      recomputeAnalysis(newNodes, newEdges)
    }, 100)
  }, [reactFlowInstance, recomputeAnalysis])

  const handleTimelineChange = useCallback((nextTime) => {
    const total = Number.isFinite(analysis.totalTime) ? analysis.totalTime : 0
    const clamped = Math.max(0, Math.min(total, nextTime))
    setCurrentTime(clamped)
    scrubberStartTimeRef.current = clamped
    scrubberPlayStartRef.current = performance.now()
    setIsScrubberActive(true)
  }, [analysis.totalTime])

  const handleTimelinePlayPause = useCallback(() => {
    const total = Number.isFinite(analysis.totalTime) ? analysis.totalTime : 0
    if (total <= 0) {
      return
    }
    if (!isScrubberActive) {
      setIsScrubberActive(true)
    }
    setIsTimelinePlaying((prev) => {
      const next = !prev
      if (next) {
        const restartFrom = currentTime >= total - 1e-6 ? 0 : currentTime
        setCurrentTime(restartFrom)
        scrubberStartTimeRef.current = restartFrom
        scrubberPlayStartRef.current = performance.now()
      }
      return next
    })
  }, [analysis.totalTime, currentTime, isScrubberActive])

  const shell = useMemo(() => {
    return (
      <div className="h-full min-h-screen w-full bg-[#0b1016] text-[#d7f0f2]">
        <DemoTooltip message={demoTooltip} />
        <div className="flex h-full min-h-screen">
          <Sidebar
            onAddNode={addNode}
            onExport={exportGraph}
            onImport={triggerImport}
            onRunAIDemo={loadAIDemoGraph}
          >
            <AccordionSection
              title="Node Inspector"
              isOpen={openSidebarSections.node}
              onClick={() =>
                setOpenSidebarSections((prev) => ({
                  ...prev,
                  node: !prev.node,
                }))
              }
            >
              <NodeInspector
                selectedNode={selectedNode}
                selectedEdgeId={selectedEdgeId}
                onNameChange={updateSelectedNodeName}
                onWeightChange={updateSelectedNodeWeight}
                onDeleteNode={deleteSelectedNode}
                onDeleteEdge={deleteSelectedEdge}
                disabled={status === 'Running...'}
              />
            </AccordionSection>

            <AccordionSection
              title="Performance Metrics"
              isOpen={openSidebarSections.metrics}
              onClick={() =>
                setOpenSidebarSections((prev) => ({
                  ...prev,
                  metrics: !prev.metrics,
                }))
              }
            >
              <div className="space-y-3">
                <PerformanceMetrics
                  totalWork={metrics.totalWork}
                  minExecutionTime={metrics.minExecutionTime}
                  parallelismGain={metrics.parallelismGain}
                  criticalPathLabels={metrics.criticalPathLabels}
                />
                <WhatIfPanel
                  baseResult={whatIfBase}
                  newResult={whatIfCurrent}
                  lastChangedNodeLabel={lastChangedNodeLabel}
                  changedNodeOnCriticalPath={changedNodeOnCriticalPath}
                  onRunWhatIfAnalysis={runWhatIfAnalysis}
                />
              </div>
            </AccordionSection>

            <AccordionSection
              title="Resource Constraint"
              isOpen={openSidebarSections.resource}
              onClick={() =>
                setOpenSidebarSections((prev) => ({
                  ...prev,
                  resource: !prev.resource,
                }))
              }
            >
              <ResourceControls
                enabled={resourceConstraintEnabled}
                maxParallelTasks={maxParallelTasks}
                onEnabledChange={(enabled) => {
                  setResourceConstraintEnabled(enabled)
                  setStatus('Idle')
                }}
                onMaxParallelTasksChange={(value) => {
                  setMaxParallelTasks(
                    Math.max(1, Number.isFinite(value) ? Math.floor(value) : 1),
                  )
                  setStatus('Idle')
                }}
                runningTasks={runningTaskCount}
                queuedTasks={queuedTaskCount}
              />
            </AccordionSection>
          </Sidebar>
          <input
            ref={importInputRef}
            type="file"
            accept="application/json"
            onChange={importGraph}
            className="hidden"
          />

          <main className="flex flex-1 flex-col gap-4 p-4 h-screen max-h-screen overflow-hidden">
            <TopHeader
              totalTime={metrics.minExecutionTime}
              isDagValid={!analysis.hasCycle}
              onRun={runSimulation}
              onReset={resetSimulation}
              onAIGenerate={() => setShowGenerator(true)}
              disabled={status === 'Running...' || isScrubberActive}
            />

            <section className="min-h-[300px] flex-1 shrink-0 relative overflow-hidden">
              <DAGEditor
                nodes={decorateNodes(nodes)}
                edges={decoratedEdges}
                onNodesChange={handleNodesChange}
                onEdgesChange={handleEdgesChange}
                onConnect={handleConnect}
                onNodeSelect={(nodeId) => {
                  setSelectedNodeId(nodeId)
                  setSelectedEdgeId(null)
                }}
                onEdgeSelect={(edgeId) => {
                  setSelectedEdgeId(edgeId)
                  setSelectedNodeId(null)
                }}
                onPaneClick={() => {
                  setSelectedNodeId(null)
                  setSelectedEdgeId(null)
                }}
                onInit={setReactFlowInstance}
              />
            </section>

            <div className="grid h-[46vh] min-h-[360px] grid-cols-[1fr_420px] gap-4 xl:grid-cols-[1fr_470px]">
              <section className="h-full overflow-hidden">
                <GanttChart
                  data={analysis.timeline}
                  currentTime={isScrubberActive ? currentTime : null}
                />
              </section>

              <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden">
                <section className="shrink-0">
                  <TimelineScrubber
                    totalTime={analysis.totalTime ?? 0}
                    currentTime={currentTime}
                    isPlaying={isTimelinePlaying}
                    onTimeChange={handleTimelineChange}
                    onPlayPause={handleTimelinePlayPause}
                    disabled={status === 'Running...'}
                  />
                </section>
                <section className="min-h-0 flex-1 overflow-hidden">
                  <ExecutionLogPanel
                    logs={logs}
                    pauseLogging={pauseLogging}
                    onPauseLoggingChange={setPauseLogging}
                    onClearLogs={() => setLogs([])}
                  />
                </section>
              </div>
            </div>
          </main>
        
        {showGenerator && (
          <PipelineGenerator
            onPipelineGenerated={handlePipelineGenerated}
            onClose={() => setShowGenerator(false)}
          />
        )}
        </div>
      </div>
    )
  }, [
    addNode,
    analysis.timeline,
    analysis.totalTime,
    analysis.hasCycle,
    metrics.criticalPathLabels,
    metrics.minExecutionTime,
    metrics.parallelismGain,
    metrics.totalWork,
    logs,
    currentTime,
    clearDemoTimers,
    demoTooltip,
    decorateNodes,
    decoratedEdges,
    deleteSelectedEdge,
    deleteSelectedNode,
    exportGraph,
    handleConnect,
    handleEdgesChange,
    handleNodesChange,
    handleTimelineChange,
    handleTimelinePlayPause,
    importGraph,
    isScrubberActive,
    isTimelinePlaying,
    openSidebarSections,
    changedNodeOnCriticalPath,
    lastChangedNodeLabel,
    pauseLogging,
    loadAIDemoGraph,
    nodes,
    resetSimulation,
    runSimulation,
    selectedNode,
    selectedEdgeId,
    status,
    triggerImport,
    updateSelectedNodeName,
    updateSelectedNodeWeight,
    runWhatIfAnalysis,
    whatIfBase,
    whatIfCurrent,
    showGenerator,
    handlePipelineGenerated,
  ])

  return shell
}

