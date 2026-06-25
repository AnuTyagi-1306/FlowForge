import { useEffect, useRef } from 'react'

function styleForType(type) {
  if (type === 'start') {
    return 'text-[#9fd6ff]'
  }
  if (type === 'complete') {
    return 'text-[#9debd8]'
  }
  if (type === 'waiting') {
    return 'text-[#f2d28e]'
  }
  return 'text-[#c8dbe1]'
}

function iconForType(type) {
  if (type === 'start') {
    return '▶'
  }
  if (type === 'complete') {
    return '✔'
  }
  if (type === 'waiting') {
    return '⏳'
  }
  return '•'
}

export default function ExecutionLogPanel({
  logs,
  pauseLogging,
  onPauseLoggingChange,
  onClearLogs,
}) {
  const scrollRef = useRef(null)

  useEffect(() => {
    if (!scrollRef.current) {
      return
    }
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [logs])

  return (
    <section className="flex h-full min-h-0 flex-col rounded-2xl border border-[#355465] bg-[#12212e]/80 p-4 shadow-[0_10px_20px_rgba(5,10,16,0.45)]">
      <div className="mb-3 flex shrink-0 items-center justify-between">
        <div className="text-sm font-semibold text-[#d7f0f2]">Execution Log</div>
        <div className="flex items-center gap-2">
          <label className="flex items-center gap-1.5 rounded-lg border border-[#456174]/45 bg-[#253341]/85 px-2.5 py-1 text-[11px] text-[#d7f0f2]">
            <input
              type="checkbox"
              checked={pauseLogging}
              onChange={(event) => onPauseLoggingChange(event.target.checked)}
              className="h-3.5 w-3.5 accent-[#60cad9]"
            />
            Pause logging
          </label>
          <button
            type="button"
            onClick={onClearLogs}
            className="rounded-lg border border-[#456174]/45 bg-[#253341]/85 px-2.5 py-1 text-[11px] font-semibold text-[#d7f0f2] transition hover:bg-[#2c4154]"
          >
            Clear logs
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="min-h-0 flex-1 overflow-y-auto rounded-xl border border-[#355465] bg-[#0e1822]/85 p-3 font-mono text-xs"
      >
        {logs.length === 0 ? (
          <div className="text-[#7893a0]">No execution events yet.</div>
        ) : (
          logs.map((entry, index) => (
            <div
              key={`${entry.time}-${index}`}
              className={`mb-1.5 leading-relaxed ${styleForType(entry.type)}`}
            >
              <span className="mr-1.5">{iconForType(entry.type)}</span>
              <span className="text-[#95afbb]">[t={entry.time.toFixed(1)}]</span>{' '}
              <span>{entry.message}</span>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

