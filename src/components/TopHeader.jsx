export default function TopHeader({
  totalTime = null,
  isDagValid = true,
  onRun,
  onReset,
  onAIGenerate,
  disabled = false,
}) {
  return (
    <header className="flex items-center justify-between rounded-2xl border border-[#355465] bg-[#12212e]/80 px-5 py-4 shadow-[0_10px_20px_rgba(5,10,16,0.45)]">
      <div>
        <div className="text-base font-semibold tracking-tight text-[#d7f0f2]">
          Workflow Simulator
        </div>
        <div className="mt-0.5 text-sm text-[#87a7b4]">
          Design your DAG by adding and connecting tasks.
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div
          className={[
            'rounded-xl border px-3 py-2 text-xs font-semibold',
            isDagValid
              ? 'border-[#68c0aa]/30 bg-[#1d3f3b]/70 text-[#9debd8]'
              : 'border-[#c56f62]/30 bg-[#462824]/70 text-[#f3aa9f]',
          ].join(' ')}
        >
          {isDagValid ? 'DAG Valid' : 'Cycle Detected'}
        </div>
        <div className="rounded-xl border border-[#456174]/45 bg-[#253341]/85 px-3 py-2 text-xs">
          <span className="font-medium text-[#87a7b4]">Total Time: </span>
          <span className="font-semibold text-[#d7f0f2]">
            {totalTime ?? '-'}
          </span>
        </div>

        <button
          type="button"
          onClick={onAIGenerate}
          disabled={disabled}
          className="rounded-xl px-3.5 py-2 text-xs font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 shadow-md"
          style={{ backgroundColor: 'rgba(209,141,79,0.9)' }}
        >
          AI Generate
        </button>
        <button
          type="button"
          onClick={onRun}
          disabled={disabled}
          className="rounded-xl bg-[#2b7c8f] px-3.5 py-2 text-xs font-semibold text-[#e7fdff] transition hover:bg-[#3796ac] disabled:cursor-not-allowed disabled:opacity-60"
        >
          Run
        </button>
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl border border-[#456174]/45 bg-[#253341] px-3.5 py-2 text-xs font-semibold text-[#d7f0f2] transition hover:bg-[#2c4154]"
        >
          Reset
        </button>
      </div>
    </header>
  )
}

