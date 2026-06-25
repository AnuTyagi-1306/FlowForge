export default function ResourceControls({
  enabled,
  maxParallelTasks,
  onEnabledChange,
  onMaxParallelTasksChange,
  runningTasks,
  queuedTasks,
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <label className="col-span-2 flex items-center gap-2 rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-2 text-xs text-[#d7f0f2]">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(event) => onEnabledChange(event.target.checked)}
          className="h-4 w-4 accent-[#60cad9]"
        />
        Enable Resource Constraint
      </label>

      <div className="rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-2 text-xs">
        <div className="mb-1 text-[#87a7b4]">Max Parallel Tasks (K)</div>
        <input
          type="number"
          min={1}
          value={maxParallelTasks}
          onChange={(event) => onMaxParallelTasksChange(Number(event.target.value))}
          className="w-full rounded-lg border border-[#456174]/45 bg-[#1c2a36] px-2 py-1.5 text-sm text-[#d7f0f2] outline-none transition focus:border-[#6ad4e6]/70"
        />
      </div>

      <div className="rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-2 text-xs">
        <div className="text-[#87a7b4]">Running Tasks</div>
        <div className="mt-1 text-sm font-semibold text-[#d7f0f2]">
          {runningTasks} / {enabled ? maxParallelTasks : 'Unlimited'}
        </div>
      </div>

      <div className="col-span-2 rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-2 text-xs">
        <div className="text-[#87a7b4]">Queued Tasks</div>
        <div className="mt-1 text-sm font-semibold text-[#d7f0f2]">{queuedTasks}</div>
      </div>
    </div>
  )
}

