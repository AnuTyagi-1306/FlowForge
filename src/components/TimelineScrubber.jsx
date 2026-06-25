export default function TimelineScrubber({
  totalTime = 0,
  currentTime = 0,
  isPlaying = false,
  onTimeChange,
  onPlayPause,
  disabled = false,
}) {
  const safeTotal = Number.isFinite(totalTime) ? Math.max(0, totalTime) : 0
  const safeCurrent = Number.isFinite(currentTime)
    ? Math.min(Math.max(0, currentTime), safeTotal)
    : 0

  return (
    <section className="rounded-2xl border border-[#355465] bg-[#12212e]/80 p-4 shadow-[0_10px_20px_rgba(5,10,16,0.45)]">
      <div className="mb-3 flex items-center justify-between">
        <div className="text-sm font-semibold text-[#d7f0f2]">Timeline</div>
        <div className="text-xs font-semibold text-[#9bb8c3]">
          {safeCurrent.toFixed(1)}s / {safeTotal.toFixed(1)}s
        </div>
      </div>

      <div className="flex items-center">
        <input
          type="range"
          min={0}
          max={safeTotal}
          step={0.1}
          value={safeCurrent}
          onChange={(event) => onTimeChange(Number(event.target.value))}
          disabled={disabled || safeTotal <= 0}
          className="h-2 w-full cursor-pointer appearance-none rounded-lg bg-[#243847] accent-[#60cad9] disabled:cursor-not-allowed disabled:opacity-60"
        />
      </div>
    </section>
  )
}

