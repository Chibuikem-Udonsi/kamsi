export default function Companion({ expanded }) {
  return (
    <div className="w-full h-full flex items-center justify-center">
      {/* Floating indicator — visible in both states */}
      <div
        className="w-3 h-3 rounded-full transition-all duration-150"
        style={{ backgroundColor: '#5b6af0' }}
      />
    </div>
  )
}
