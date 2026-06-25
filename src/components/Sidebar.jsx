export default function Sidebar({
  onAddNode,
  onExport,
  onImport,
  onRunAIDemo,
  children,
}) {
  return (
    <aside className="flex h-screen w-80 shrink-0 flex-col gap-4 overflow-y-auto border-r border-[#2b3b46] bg-[#0f1822]/80 p-4 backdrop-blur">
      <div className="group shrink-0 rounded-2xl border border-[#355465] bg-[#12212e]/90 p-4 shadow-[0_10px_20px_rgba(5,10,16,0.45)] transition-all duration-300 hover:border-[#4e7084] hover:shadow-[0_12px_24px_rgba(5,10,16,0.5)]">
        <div
          className="text-xl tracking-[0.16em]"
          style={{ fontFamily: 'Inter, Sora, system-ui, sans-serif' }}
        >
          <span className="font-semibold text-[#e8f8ff]">FLOW</span>
          <span className="mx-1.5 text-[#7dc7d8]">/</span>
          <span className="bg-gradient-to-r from-[#bb8fb8] to-[#d9a8c1] bg-clip-text font-bold text-transparent drop-shadow-[0_0_7px_rgba(187,143,184,0.24)] transition-all duration-300 group-hover:drop-shadow-[0_0_10px_rgba(217,168,193,0.32)]">
            FORGE
          </span>
        </div>
        <div className="mt-1.5 text-[11px] uppercase tracking-[0.08em] text-[#86a8b5]">
          AI Workflow Orchestration Simulator
        </div>
      </div>

      <div className="flex shrink-0 flex-col gap-3 rounded-2xl border border-[#355465] bg-[#12212e]/75 p-4 shadow-[0_10px_20px_rgba(5,10,16,0.45)]">
        <button
          type="button"
          onClick={onAddNode}
          className="rounded-xl bg-[#2b7c8f] px-4 py-2.5 text-left text-sm font-medium text-[#e7fdff] shadow-sm ring-1 ring-[#89d3df]/25 transition hover:bg-[#3796ac] focus:outline-none focus:ring-2 focus:ring-[#6ad4e6]/70"
        >
          Add Node
        </button>
        <button
          type="button"
          onClick={onExport}
          className="rounded-xl bg-[#253341] px-4 py-2.5 text-left text-sm font-medium text-[#d5ebee] shadow-sm ring-1 ring-[#456174]/40 transition hover:bg-[#2c4154] focus:outline-none focus:ring-2 focus:ring-[#7298b3]/60"
        >
          Export JSON
        </button>
        <button
          type="button"
          onClick={onImport}
          className="rounded-xl bg-[#253341] px-4 py-2.5 text-left text-sm font-medium text-[#d5ebee] shadow-sm ring-1 ring-[#456174]/40 transition hover:bg-[#2c4154] focus:outline-none focus:ring-2 focus:ring-[#7298b3]/60"
        >
          Import JSON
        </button>
        <button
          type="button"
          onClick={onRunAIDemo}
          className="rounded-xl bg-gradient-to-r from-[#8f5d84] via-[#a86f93] to-[#7b4f74] px-4 py-2.5 text-left text-sm font-semibold text-[#fff3fb] shadow-sm ring-1 ring-[#c793b9]/35 transition hover:brightness-110 focus:outline-none focus:ring-2 focus:ring-[#c793b9]/60"
        >
          Run AI Demo
        </button>
        <div className="text-xs text-[#6d8c9b]">
          Use Delete/Backspace to remove selected nodes or edges.
        </div>
      </div>

      {children ? (
        <div className="min-h-0 flex-1 pb-2">
          <div className="flex flex-col gap-4 pr-1">{children}</div>
        </div>
      ) : null}
    </aside>
  )
}

