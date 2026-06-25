function formatSeconds(value) {
  if (!Number.isFinite(value)) {
    return '-'
  }
  return `${value}s`
}

export default function PerformanceMetrics({
  totalWork,
  minExecutionTime,
  parallelismGain,
  criticalPathLabels,
}) {
  return (
    <div className="grid grid-cols-2 gap-3">
      <div className="rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-3">
        <div className="text-xs text-[#87a7b4]">Min Execution Time</div>
        <div className="mt-1 text-lg font-semibold text-[#d7f0f2]">
          {formatSeconds(minExecutionTime)}
        </div>
      </div>

      <div className="rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-3">
        <div className="text-xs text-[#87a7b4]">Total Work</div>
        <div className="mt-1 text-lg font-semibold text-[#d7f0f2]">
          {formatSeconds(totalWork)}
        </div>
      </div>

      <div className="rounded-xl border border-[#4f8e70]/45 bg-[#214437]/70 px-3 py-3">
        <div className="text-xs text-[#8ec9ad]">Parallelism Gain</div>
        <div className="mt-1 text-lg font-semibold text-[#a6f0ca]">
          {Number.isFinite(parallelismGain) ? `${parallelismGain.toFixed(2)}x` : '-'}
        </div>
      </div>

      <div className="rounded-xl border border-[#8c6a48]/45 bg-[#4b3928]/65 px-3 py-3">
        <div className="text-xs text-[#d3a879]">Critical Path</div>
        <div className="mt-1 text-sm font-semibold text-[#f1ba82]">
          {criticalPathLabels.length > 0 ? criticalPathLabels.join(' -> ') : '-'}
        </div>
      </div>
    </div>
  )
}

