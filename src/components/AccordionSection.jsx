export default function AccordionSection({
  title,
  isOpen,
  onClick,
  children,
}) {
  return (
    <div className="rounded-2xl border border-[#355465] bg-[#12212e]/75 shadow-[0_8px_18px_rgba(5,10,16,0.4)]">
      <button
        type="button"
        onClick={onClick}
        className="flex w-full items-center justify-between px-4 py-3 text-left transition-all duration-300 ease-in-out hover:bg-[#1a2e3d]/60"
      >
        <span className="text-sm font-semibold text-[#d7f0f2]">{title}</span>
        <span
          className={[
            'text-xs text-[#9bb8c3] transition-transform duration-300 ease-in-out',
            isOpen ? 'rotate-90' : '',
          ].join(' ')}
        >
          ▶
        </span>
      </button>

      <div
        className={[
          'overflow-hidden transition-all duration-300 ease-in-out',
          isOpen ? 'max-h-[34rem]' : 'max-h-0',
        ].join(' ')}
      >
        <div className="border-t border-[#2e4657]/70 p-3">
          <div className="max-h-72 overflow-y-auto pr-1">{children}</div>
        </div>
      </div>
    </div>
  )
}

