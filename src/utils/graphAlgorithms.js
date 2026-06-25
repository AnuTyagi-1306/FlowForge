/**
 * Build an adjacency list + in-degree map from React Flow nodes/edges.
 * Returns only the graph primitives required by Kahn's algorithm.
 */
export function buildGraph(nodes, edges) {
  const adjacencyList = {}
  const inDegree = {}

  for (const node of nodes) {
    adjacencyList[node.id] = []
    inDegree[node.id] = 0
  }

  for (const edge of edges) {
    const { source, target } = edge

    // Ignore malformed edges that reference missing nodes.
    if (!(source in adjacencyList) || !(target in adjacencyList)) {
      continue
    }

    adjacencyList[source].push(target)
    inDegree[target] += 1
  }

  return { adjacencyList, inDegree }
}

/**
 * Kahn's algorithm:
 * - If all nodes are processed, returns a valid topological order.
 * - If some nodes remain, graph contains a cycle.
 */
export function topoSort(nodes, edges) {
  const { adjacencyList, inDegree } = buildGraph(nodes, edges)
  const queue = []
  const order = []
  let head = 0

  for (const nodeId of Object.keys(inDegree)) {
    if (inDegree[nodeId] === 0) {
      queue.push(nodeId)
    }
  }

  while (head < queue.length) {
    const current = queue[head]
    head += 1
    order.push(current)

    for (const neighbor of adjacencyList[current]) {
      inDegree[neighbor] -= 1
      if (inDegree[neighbor] === 0) {
        queue.push(neighbor)
      }
    }
  }

  return order
}

/**
 * Graph has a cycle when Kahn's algorithm cannot consume all nodes.
 */
export function hasCycle(nodes, edges) {
  const order = topoSort(nodes, edges)
  return order.length !== nodes.length
}

/**
 * Build execution batches (levels) where each inner array can run in parallel.
 * Example: [[A, B], [C], [D, E]]
 */
export function buildExecutionBatches(nodes, edges) {
  const { adjacencyList, inDegree } = buildGraph(nodes, edges)
  const batches = []
  const queue = []

  for (const nodeId of Object.keys(inDegree)) {
    if (inDegree[nodeId] === 0) {
      queue.push(nodeId)
    }
  }

  let head = 0
  while (head < queue.length) {
    const levelSize = queue.length - head
    const batch = []

    for (let i = 0; i < levelSize; i += 1) {
      const current = queue[head]
      head += 1
      batch.push(current)

      for (const neighbor of adjacencyList[current]) {
        inDegree[neighbor] -= 1
        if (inDegree[neighbor] === 0) {
          queue.push(neighbor)
        }
      }
    }

    batches.push(batch)
  }

  return batches
}

/**
 * Compute longest weighted path in a DAG in O(V + E):
 * - Uses topological order (Kahn)
 * - DP transition: dist[v] = max(dist[v], dist[u] + weight(v))
 */
export function computeCriticalPath(nodes, edges) {
  const order = topoSort(nodes, edges)
  const nodeCount = nodes.length

  if (order.length !== nodeCount) {
    return {
      totalTime: 0,
      criticalPath: [],
    }
  }

  const { adjacencyList, inDegree } = buildGraph(nodes, edges)
  const nodeById = {}
  const dist = {}
  const parent = {}

  for (const node of nodes) {
    nodeById[node.id] = node
    dist[node.id] = Number.NEGATIVE_INFINITY
    parent[node.id] = null
  }

  // Source nodes start with their own execution time.
  for (const nodeId of order) {
    if (inDegree[nodeId] === 0) {
      const weight = Number(nodeById[nodeId]?.data?.weight ?? 0)
      dist[nodeId] = Number.isFinite(weight) ? weight : 0
    }
  }

  for (const nodeId of order) {
    if (dist[nodeId] === Number.NEGATIVE_INFINITY) {
      continue
    }

    for (const nextId of adjacencyList[nodeId]) {
      const nextWeight = Number(nodeById[nextId]?.data?.weight ?? 0)
      const safeWeight = Number.isFinite(nextWeight) ? nextWeight : 0
      const candidate = dist[nodeId] + safeWeight

      if (candidate > dist[nextId]) {
        dist[nextId] = candidate
        parent[nextId] = nodeId
      }
    }
  }

  let endNodeId = null
  let totalTime = 0

  for (const nodeId of order) {
    if (dist[nodeId] > totalTime || endNodeId === null) {
      totalTime = dist[nodeId]
      endNodeId = nodeId
    }
  }

  const criticalPath = []
  let current = endNodeId

  while (current) {
    criticalPath.push(current)
    current = parent[current]
  }

  criticalPath.reverse()

  return {
    totalTime,
    criticalPath,
  }
}

/**
 * Compute earliest start/end schedule for each task in a DAG.
 * This is useful for timeline/Gantt visualizations and runs in O(V + E).
 */
export function computeExecutionTimeline(nodes, edges) {
  const order = topoSort(nodes, edges)
  if (order.length !== nodes.length) {
    return []
  }

  const { adjacencyList } = buildGraph(nodes, edges)
  const incoming = {}
  const nodeById = {}

  for (const node of nodes) {
    incoming[node.id] = []
    nodeById[node.id] = node
  }

  for (const edge of edges) {
    if (incoming[edge.target]) {
      incoming[edge.target].push(edge.source)
    }
  }

  const start = {}
  const end = {}

  for (const nodeId of order) {
    const predecessors = incoming[nodeId] ?? []
    const earliestStart = predecessors.reduce(
      (maxEnd, predecessorId) => Math.max(maxEnd, end[predecessorId] ?? 0),
      0,
    )

    const rawWeight = Number(nodeById[nodeId]?.data?.weight ?? 0)
    const duration = Number.isFinite(rawWeight) ? Math.max(0, rawWeight) : 0

    start[nodeId] = earliestStart
    end[nodeId] = earliestStart + duration
  }

  return order.map((nodeId) => ({
    id: nodeId,
    label: nodeById[nodeId]?.data?.label ?? nodeId,
    start: start[nodeId],
    end: end[nodeId],
    duration: end[nodeId] - start[nodeId],
    outgoingCount: (adjacencyList[nodeId] ?? []).length,
  }))
}

/**
 * Compute node slack (float time) in O(V + E).
 * Slack = latestStart - earliestStart.
 */
export function computeSlackTimes(nodes, edges) {
  const order = topoSort(nodes, edges)
  if (order.length !== nodes.length) {
    return {}
  }

  const { adjacencyList } = buildGraph(nodes, edges)
  const timeline = computeExecutionTimeline(nodes, edges)
  const earliestStart = {}
  const duration = {}
  let projectDuration = 0

  for (const item of timeline) {
    earliestStart[item.id] = item.start
    duration[item.id] = item.duration
    projectDuration = Math.max(projectDuration, item.end)
  }

  const latestStart = {}
  const latestFinish = {}
  const reverseOrder = [...order].reverse()

  for (const nodeId of reverseOrder) {
    const successors = adjacencyList[nodeId] ?? []

    if (successors.length === 0) {
      latestFinish[nodeId] = projectDuration
    } else {
      latestFinish[nodeId] = successors.reduce(
        (minStart, successorId) => Math.min(minStart, latestStart[successorId]),
        Number.POSITIVE_INFINITY,
      )
    }

    latestStart[nodeId] = latestFinish[nodeId] - (duration[nodeId] ?? 0)
  }

  const slackById = {}
  for (const nodeId of order) {
    slackById[nodeId] = (latestStart[nodeId] ?? 0) - (earliestStart[nodeId] ?? 0)
  }

  return slackById
}

/**
 * Estimate makespan with resource cap K using list scheduling in O(V + E).
 * This does not change dependency constraints; it only limits concurrent tasks.
 */
export function computeConstrainedExecutionTime(nodes, edges, maxParallelTasks) {
  const k = Math.max(1, Math.floor(Number(maxParallelTasks) || 1))
  const { adjacencyList, inDegree } = buildGraph(nodes, edges)
  const nodeWeight = Object.fromEntries(
    nodes.map((node) => [node.id, Math.max(0, Number(node.data?.weight ?? 0))]),
  )

  const readyQueue = []
  for (const nodeId of Object.keys(inDegree)) {
    if (inDegree[nodeId] === 0) {
      readyQueue.push(nodeId)
    }
  }

  let head = 0
  let completed = 0
  let currentTime = 0
  const running = []

  const launchReadyTasks = () => {
    while (running.length < k && head < readyQueue.length) {
      const nodeId = readyQueue[head]
      head += 1
      running.push({
        id: nodeId,
        endTime: currentTime + (nodeWeight[nodeId] ?? 0),
      })
    }
  }

  launchReadyTasks()

  while (running.length > 0) {
    running.sort((a, b) => a.endTime - b.endTime)
    const nextFinishedTime = running[0].endTime
    currentTime = nextFinishedTime

    const finishedNow = running.filter((item) => item.endTime === nextFinishedTime)
    for (const task of finishedNow) {
      completed += 1
      for (const neighbor of adjacencyList[task.id] ?? []) {
        inDegree[neighbor] -= 1
        if (inDegree[neighbor] === 0) {
          readyQueue.push(neighbor)
        }
      }
    }

    const remaining = running.filter((item) => item.endTime !== nextFinishedTime)
    running.length = 0
    running.push(...remaining)
    launchReadyTasks()
  }

  // If not all tasks complete, graph is cyclic or malformed.
  if (completed !== nodes.length) {
    return 0
  }

  return currentTime
}

