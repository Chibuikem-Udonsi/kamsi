import { useEffect, useRef } from 'react'
import useKamsiStore from '../store/useKamsiStore'

export default function QueryPanel() {
  const inputRef = useRef(null)
  const toggleExpanded = useKamsiStore(state => state.toggleExpanded)

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus()
  }, [])

  const handleClose = () => {
    toggleExpanded()
    window.kamsi.setExpanded(false)
  }

  return (
    <div
      className="absolute top-0 right-0 flex flex-col p-5 rounded-[16px] shadow-[0_8px_30px_rgb(0,0,0,0.08)] bg-white animate-in fade-in zoom-in-95 duration-150 pointer-events-auto"
      style={{
        width: '300px',
        border: '0.5px solid #e5e5e5',
      }}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 rounded-full bg-[#5b6af0]" />
          <span className="text-[13px] font-medium text-gray-800">
            Kamsi
          </span>
        </div>
        <button 
          onClick={handleClose}
          className="w-6 h-6 rounded-full flex items-center justify-center text-gray-300 hover:text-white transition-colors bg-[#2a2a2a] hover:bg-[#1a1a1a]"
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>

      {/* Body: placeholder text */}
      <div className="text-[13px] font-medium text-gray-500 mb-2">
        What do you need?
      </div>

      {/* Input row */}
      <div className="flex items-center gap-2 p-1.5 rounded-xl bg-[#2a2a2a] border border-[#3a3a3a] transition-all">
        <button className="pl-2 pr-1 text-gray-400 hover:text-white transition-colors">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>
        </button>
        <input
          ref={inputRef}
          type="text"
          placeholder="Find me a whip pan transi..."
          className="flex-1 bg-transparent outline-none text-[13px] text-white placeholder-gray-400 min-w-0"
        />
        <button className="w-7 h-7 rounded-lg bg-[#5b6af0] text-white hover:bg-[#4a59e0] transition-colors flex items-center justify-center shadow-sm">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
        </button>
      </div>

      {/* Quick chips */}
      <div className="flex flex-wrap gap-2 mt-4">
        {['color grade', 'transitions', 'sound design', 'motion'].map(chip => (
          <button 
            key={chip}
            className="px-3 py-1.5 text-[11px] font-medium rounded-full bg-[#2a2a2a] text-gray-200 hover:bg-[#3a3a3a] transition-colors"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Footer */}
      <div className="mt-5 pt-3 border-t border-gray-100 flex items-center gap-2">
        <div className="flex items-center gap-1">
          <kbd className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-gray-100 text-gray-500 border border-gray-200">Ctrl</kbd>
          <span className="text-gray-400 text-[10px]">+</span>
          <kbd className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-gray-100 text-gray-500 border border-gray-200">Shift</kbd>
          <span className="text-gray-400 text-[10px]">+</span>
          <kbd className="px-1.5 py-0.5 text-[10px] font-medium rounded bg-gray-100 text-gray-500 border border-gray-200">K</kbd>
        </div>
        <span className="text-[11px] text-gray-400 font-medium">to dismiss</span>
      </div>
    </div>
  )
}
