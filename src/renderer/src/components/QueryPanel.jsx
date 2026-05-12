export default function QueryPanel() {
  return (
    <div
      className="w-full h-full rounded-xl p-3 flex flex-col gap-2"
      style={{ backgroundColor: '#1a1a1a', border: '1px solid #2a2a2a' }}
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: '#5b6af0' }} />
        <span className="text-xs font-medium" style={{ color: '#888888' }}>
          kamsi
        </span>
      </div>

      {/* Input */}
      <input
        type="text"
        placeholder="What are you looking for?"
        className="w-full rounded-lg px-3 py-2 text-sm outline-none"
        style={{
          backgroundColor: '#0f0f0f',
          border: '1px solid #2a2a2a',
          color: '#e8e8e8',
        }}
        autoFocus
      />

      {/* Send button */}
      <button
        className="w-full rounded-lg py-2 text-sm font-medium transition-colors duration-150"
        style={{ backgroundColor: '#5b6af0', color: '#ffffff' }}
      >
        Ask Kamsi
      </button>
    </div>
  )
}
