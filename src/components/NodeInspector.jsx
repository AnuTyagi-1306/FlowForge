export default function NodeInspector({
  selectedNode,
  selectedEdgeId,
  onNameChange,
  onWeightChange,
  onDeleteNode,
  onDeleteEdge,
  disabled = false,
}) {
  if (!selectedNode) {
    return (
      <div className="text-sm text-[#7f9eab]">
        Click a node to edit properties.
        {selectedEdgeId ? (
          <button
            type="button"
            onClick={onDeleteEdge}
            className="mt-3 w-full rounded-xl border border-[#c56f62]/30 bg-[#462824]/70 px-3 py-2 text-xs font-semibold text-[#f3aa9f] transition hover:bg-[#56302a]"
          >
            Delete Selected Edge
          </button>
        ) : null}
      </div>
    )
  }

  const { label, weight = 1, slack = 0, executionState = 'idle' } = selectedNode.data ?? {}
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
    <div>
      <div className="mb-2 text-[11px] text-[#87a7b4]">{label}</div>
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="col-span-2 rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-2">
          <div className="text-[#87a7b4]">Status</div>
          <div
            className={[
              'mt-1 inline-flex rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.08em]',
              statusClass,
            ].join(' ')}
          >
            {statusLabel}
          </div>
        </div>

        <div className="rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-2">
          <div className="text-[#87a7b4]">Slack</div>
          <div className="mt-1 font-semibold text-[#d7f0f2]">{slack}</div>
        </div>
        <div className="rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-2">
          <div className="text-[#87a7b4]">Node ID</div>
          <div className="mt-1 truncate font-semibold text-[#d7f0f2]">{selectedNode.id}</div>
        </div>
      </div>

      <div className="mt-4">
        <label className="mb-2 block text-xs font-medium text-[#b3d0d8]">
          Task Name
        </label>
        <input
          type="text"
          value={label}
          disabled={disabled}
          onChange={(event) => onNameChange(event.target.value)}
          className="w-full rounded-lg border border-[#456174]/45 bg-[#253341]/90 px-3 py-2 text-sm text-[#d7f0f2] outline-none transition focus:border-[#6ad4e6]/70 disabled:opacity-60"
        />
      </div>

      <div className="mt-4">
        <label className="mb-2 block text-xs font-medium text-[#b3d0d8]">
          Execution Time (Weight)
        </label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={1}
            max={20}
            step={1}
            value={weight}
            disabled={disabled}
            onChange={(event) => onWeightChange(Number(event.target.value))}
            className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#243847] accent-[#60cad9] disabled:cursor-not-allowed disabled:opacity-60"
          />
          <input
            type="number"
            min={1}
            max={20}
            step={1}
            value={weight}
            disabled={disabled}
            onChange={(event) => onWeightChange(Number(event.target.value))}
            className="w-16 rounded-lg border border-[#456174]/45 bg-[#253341]/90 px-2 py-1.5 text-sm text-[#d7f0f2] outline-none transition focus:border-[#6ad4e6]/70 disabled:opacity-60"
          />
        </div>
      </div>

      <button
        type="button"
        onClick={onDeleteNode}
        className="mt-4 w-full rounded-xl border border-[#c56f62]/30 bg-[#462824]/70 px-3 py-2 text-xs font-semibold text-[#f3aa9f] transition hover:bg-[#56302a]"
      >
        Delete Node
      </button>
    </div>
  )
}

