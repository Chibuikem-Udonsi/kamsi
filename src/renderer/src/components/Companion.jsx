export default function Companion({ expanded }) {
  return (
    <div
      className={`absolute transition-all duration-300 ease-in-out flex items-center justify-center pointer-events-none
        ${expanded ? 'bottom-0 left-0 w-12 h-12' : 'inset-0'}
      `}
    >
      <div className="relative flex items-center justify-center">
        {/* Glow effect behind the dot */}
        <div className="absolute w-4 h-4 rounded-full bg-[#5b6af0] opacity-30 blur-[4px] animate-pulse" />
        {/* Core dot */}
        <div className="w-3 h-3 rounded-full bg-[#5b6af0] shadow-[0_0_8px_rgba(91,106,240,0.8)] z-10" />
      </div>
    </div>
  )
}
