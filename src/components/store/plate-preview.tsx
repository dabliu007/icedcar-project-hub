export function PlatePreview({ text }: { text: string }) {
  const value = text.trim().toUpperCase() || 'SEUNOME'
  return (
    <div
      className="mx-auto w-full max-w-[260px] overflow-hidden rounded-lg border-2 border-ink bg-white shadow-md"
      aria-label={`Prévia da placa: ${value}`}
      role="img"
    >
      <div className="flex items-center justify-between bg-[#1c3f94] px-2.5 py-1">
        <span className="text-[9px] font-bold tracking-widest text-white/80">BR</span>
        <span className="text-[10px] font-bold tracking-[0.3em] text-white">BRASIL</span>
        <span aria-hidden="true" className="inline-block h-2.5 w-3.5 rounded-[2px] bg-[#009c3b]">
          <span className="mx-auto mt-[2px] block size-1.5 rotate-45 bg-[#ffdf00]" />
        </span>
      </div>
      <p
        className={`py-2 text-center font-mono text-3xl font-black tracking-[0.15em] ${text.trim() ? 'text-ink' : 'text-neutral-300'}`}
      >
        {value}
      </p>
    </div>
  )
}
