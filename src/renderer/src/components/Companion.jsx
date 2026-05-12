export default function Companion({ expanded }) {
  if (expanded) return null

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      pointerEvents: 'none',
    }}>
      <div style={{
        width: '20px',
        height: '20px',
        borderRadius: '50%',
        background: '#5b6af0',
        boxShadow: '0 0 0 4px rgba(91, 106, 240, 0.18)',
        transition: 'all 0.2s ease',
      }} />
    </div>
  )
}