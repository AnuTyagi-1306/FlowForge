import { Handle, Position } from 'reactflow'

export default function TaskNode({ data, selected }) {
  const {
    label,
    weight,
    slack = 0,
    isCritical,
    isParallelFocus,
    isDemoFocus,
    executionState = 'idle',
    progress = 0,
  } = data ?? {}
  const isRunning = executionState === 'running'
  const isCompleted = executionState === 'completed'
  const isQueued = executionState === 'queued'
  const normalizedState = executionState === 'idle' ? 'pending' : executionState
  const statusLabel =
    normalizedState.charAt(0).toUpperCase() + normalizedState.slice(1)
  const statusClass =
    normalizedState === 'running'
      ? 'border-[#f79aa0]/50 bg-[#7a2f3d]/45 text-[#ffd0d4]'
      : normalizedState === 'completed'
      ? 'border-[#71b89f]/45 bg-[#1f4b42]/55 text-[#b7edd8]'
      : 'border-[#5f8195]/45 bg-[#243847]/65 text-[#b7d0db]'

  return (
    <div
      className={[
        'min-w-44 rounded-2xl border bg-[#132231]/95 px-3.5 py-3 shadow-[0_8px_18px_rgba(5,10,16,0.4)] backdrop-blur',
        'transition-all duration-300 ease-out',
        isRunning
          ? 'scale-[1.02] border-[#f79aa0]/90 bg-[#7a2f3d]/40 ring-2 ring-[#ffc0c4]/35 shadow-[0_0_20px_rgba(247,154,160,0.45)]'
          : isQueued
          ? 'opacity-70 border-[#5f6b75]/70 bg-[#27313a]/55'
          : isParallelFocus
          ? 'border-[#8f7aff]/90 bg-[#4d3d90]/35 ring-2 ring-[#b0a2ff]/35 shadow-[0_0_20px_rgba(143,122,255,0.4)]'
          : isDemoFocus
          ? 'border-[#7db8d1]/90 bg-[#2a4d61]/45 ring-2 ring-[#98d3ea]/35'
          : isCritical
          ? 'border-[#d18d4f]/85 bg-[#6b4c33]/35 ring-2 ring-[#f1ba82]/35 shadow-[0_0_24px_rgba(209,141,79,0.4)]'
          : isCompleted
          ? 'border-[#71b89f]/60 bg-[#1f4b42]/45'
          : selected
          ? 'border-[#86b9cb]/70 ring-2 ring-[#81ccdd]/25'
          : 'border-[#3b5363] hover:border-[#5f8195] hover:bg-[#162b3d]',
        isCritical ? 'outline outline-1 outline-[#d18d4f]/80' : '',
      ].join(' ')}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="!h-2.5 !w-2.5 !border-0 !bg-[#65c6d6]"
      />
      <Handle
        type="source"
        position={Position.Right}
        className="!h-2.5 !w-2.5 !border-0 !bg-[#65c6d6]"
      />

      <div className="flex items-start justify-between gap-2">
        <div className="text-sm font-semibold text-[#e4f5f8]">{label}</div>
        <div
          className={[
            'rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]',
            statusClass,
          ].join(' ')}
        >
          {statusLabel}
        </div>
      </div>
      <div className="mt-1 text-xs text-[#90afbc]">
        Weight:{' '}
        <span className="font-semibold tabular-nums text-[#d1e7ec]">
          {weight}
        </span>
      </div>
      <div className="mt-1 text-xs text-[#90afbc]">
        Slack:{' '}
        <span className="font-semibold tabular-nums text-[#d1e7ec]">
          {slack}
        </span>
      </div>

      <div className="mt-2">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#243847]">
          <div
            className={[
              'h-full rounded-full transition-all duration-500',
              isRunning
                ? 'animate-pulse bg-[#ff9da5]'
                : isCompleted
                ? 'bg-[#77bca4]'
                : isQueued
                ? 'bg-[#7f8b95]'
                : 'bg-[#3d5b6d]',
            ].join(' ')}
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  )
}

