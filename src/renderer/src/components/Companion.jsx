export default function Companion({ expanded }) {
  return (
    <div
      className={`absolute transition-all duration-150 ease-out flex items-center justify-center pointer-events-none
        ${expanded ? 'bottom-0 left-0 w-12 h-12' : 'inset-0'}
      `}
    >
      <div 
        className="rounded-full bg-[#5b6af0] flex items-center justify-center"
        style={{
          width: '20px',
          height: '20px',
          boxShadow: '0 0 0 4px rgba(91, 106, 240, 0.18)'
        }}
      >
        {/* Optional inner dot if we wanted a ring, but user requested "small circle, 20px, color #5b6af0 with a soft glow ring". A solid circle with shadow matches perfectly. */}
      </div>
    </div>
  )
}
