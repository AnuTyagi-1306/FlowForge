function formatSeconds(value) {
  if (!Number.isFinite(value)) {
    return '-'
  }
  return `${value.toFixed(1)}s`
}

export default function WhatIfPanel({
  baseResult,
  newResult,
  lastChangedNodeLabel,
  changedNodeOnCriticalPath,
  onRunWhatIfAnalysis,
}) {
  const hasBaseline = Boolean(baseResult)
  const hasComparison =
    hasBaseline &&
    Number.isFinite(baseResult.baseTotalTime) &&
    Number.isFinite(newResult.newTotalTime) &&
    baseResult.baseTotalTime > 0

  let timeDifference = 0
  let percentageChange = 0
  let isImprovement = false
  let isWorse = false
  let criticalPathChanged = false

  if (hasComparison) {
    timeDifference = baseResult.baseTotalTime - newResult.newTotalTime
    percentageChange = (timeDifference / baseResult.baseTotalTime) * 100
    isImprovement = timeDifference > 0
    isWorse = timeDifference < 0
    criticalPathChanged =
      JSON.stringify(baseResult.baseCriticalPath) !==
      JSON.stringify(newResult.newCriticalPath)
  }

  return (
    <div className="rounded-xl border border-[#355465]/50 bg-[#12212e]/50 p-3">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-xs font-semibold text-[#d7f0f2]">What-If Simulator</div>
        <button
          type="button"
          onClick={onRunWhatIfAnalysis}
          className="rounded-lg border border-[#456174]/45 bg-[#253341]/85 px-2 py-1 text-[10px] font-semibold text-[#d7f0f2] transition hover:bg-[#2c4154]"
        >
          Run Analysis
        </button>
      </div>

      {!hasBaseline ? (
        <div className="text-[10px] text-[#87a7b4]">
          Set baseline by clicking "Run Analysis" or by editing a task weight.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <div className="rounded-lg border border-[#456174]/45 bg-[#253341]/85 px-2 py-1.5 text-[10px]">
            <div className="text-[#87a7b4]">Original</div>
            <div className="mt-0.5 font-semibold text-[#d7f0f2]">
              {formatSeconds(baseResult.baseTotalTime)}
            </div>
          </div>

          <div className="rounded-lg border border-[#456174]/45 bg-[#253341]/85 px-2 py-1.5 text-[10px]">
            <div className="text-[#87a7b4]">New</div>
            <div className="mt-0.5 font-semibold text-[#d7f0f2]">
              {formatSeconds(newResult.newTotalTime)}
            </div>
          </div>

          <div
            className={[
              'rounded-lg border px-2 py-1.5 text-[10px]',
              isImprovement
                ? 'border-[#4f8e70]/45 bg-[#214437]/70'
                : isWorse
                ? 'border-[#9d6464]/45 bg-[#4a2b2b]/70'
                : 'border-[#456174]/45 bg-[#253341]/85',
            ].join(' ')}
          >
            <div className={isImprovement ? 'text-[#8ec9ad]' : isWorse ? 'text-[#f0b0b0]' : 'text-[#87a7b4]'}>
              Change
            </div>
            <div className="mt-0.5 font-semibold text-[#d7f0f2]">
              {hasComparison ? `${timeDifference >= 0 ? '-' : '+'}${Math.abs(timeDifference).toFixed(1)}s` : '-'}
            </div>
          </div>

          <div
            className={[
              'rounded-lg border px-2 py-1.5 text-[10px]',
              isImprovement
                ? 'border-[#4f8e70]/45 bg-[#214437]/70'
                : isWorse
                ? 'border-[#9d6464]/45 bg-[#4a2b2b]/70'
                : 'border-[#456174]/45 bg-[#253341]/85',
            ].join(' ')}
          >
            <div className={isImprovement ? 'text-[#8ec9ad]' : isWorse ? 'text-[#f0b0b0]' : 'text-[#87a7b4]'}>
              Diff
            </div>
            <div className="mt-0.5 font-semibold text-[#d7f0f2]">
              {hasComparison
                ? isImprovement
                  ? `${Math.abs(percentageChange).toFixed(1)}% faster`
                  : isWorse
                  ? `${Math.abs(percentageChange).toFixed(1)}% slower`
                  : 'No change'
                : '-'}
            </div>
          </div>

          <div className="rounded-lg border border-[#8c6a48]/45 bg-[#4b3928]/65 px-2 py-1.5 text-[10px] col-span-2">
            <div className="text-[#d3a879]">Critical Path Changed? {criticalPathChanged ? 'Yes' : 'No'}</div>
            <div className="mt-0.5 text-[9px] text-[#e7cba9]">
              {newResult.newCriticalPathLabels.join(' -> ') || '-'}
            </div>
          </div>

          {lastChangedNodeLabel ? (
            <div className="rounded-lg border border-[#456174]/45 bg-[#253341]/85 px-2 py-1.5 text-[10px] text-[#d7f0f2] col-span-2">
              <div className="font-semibold text-[#9bb8c3]">Impact</div>
              <div className="mt-0.5 leading-tight">
                {changedNodeOnCriticalPath
                  ? `Changes to "${lastChangedNodeLabel}" directly hit total time.`
                  : `"${lastChangedNodeLabel}" not on critical path.`}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}

