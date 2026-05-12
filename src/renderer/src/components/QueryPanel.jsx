import { useEffect, useRef } from 'react'

export default function QueryPanel() {
  const inputRef = useRef(null)

  useEffect(() => {
    // Focus input when panel opens
    if (inputRef.current) {
      inputRef.current.focus()
    }
  }, [])

  return (
    <div
      className="absolute top-0 right-0 flex flex-col gap-3 p-4 rounded-2xl shadow-2xl backdrop-blur-xl animate-in fade-in zoom-in-95 duration-200 pointer-events-auto"
      style={{
        width: '320px',
        height: '200px',
        backgroundColor: 'rgba(15, 15, 15, 0.85)',
        border: '1px solid rgba(42, 42, 42, 0.8)',
      }}
    >
      {/* Header */}
      <div className="flex items-center gap-2 mb-1">
        <div className="w-1.5 h-1.5 rounded-full bg-[#5b6af0]" />
        <span className="text-[11px] font-semibold tracking-widest uppercase text-[#888888]">
          Kamsi
        </span>
      </div>

      {/* Input */}
      <div className="flex-1">
        <textarea
          ref={inputRef}
          placeholder="What reference are you looking for?"
          className="w-full h-full bg-transparent resize-none outline-none text-[14px] leading-relaxed text-[#e8e8e8] placeholder-[#555555]"
          style={{ scrollbarWidth: 'none' }}
        />
      </div>

      {/* Send button */}
      <button
        className="w-full rounded-xl py-2.5 text-sm font-medium transition-all duration-200 hover:bg-[#6b7af8] active:scale-[0.98] group flex items-center justify-center gap-2"
        style={{ backgroundColor: '#5b6af0', color: '#ffffff' }}
      >
        <span>Ask Kamsi</span>
        <svg 
          className="w-4 h-4 opacity-70 group-hover:opacity-100 transition-opacity" 
          fill="none" viewBox="0 0 24 24" stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
        </svg>
      </button>
    </div>
  )
}
