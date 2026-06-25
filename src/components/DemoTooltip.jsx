export default function DemoTooltip({ message }) {
  if (!message) {
    return null
  }

  return (
    <div className="pointer-events-none fixed left-1/2 top-4 z-50 -translate-x-1/2">
      <div className="rounded-xl border border-[#6d95b7]/45 bg-[#12212e]/95 px-4 py-2 text-sm font-medium text-[#def3f7] shadow-[0_12px_25px_rgba(5,10,16,0.5)] backdrop-blur">
        {message}
      </div>
    </div>
  )
}

