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
    <div style={{
      position: 'absolute',
      top: 0,
      right: 0,
      width: '300px',
      background: '#ffffff',
      borderRadius: '16px',
      border: '0.5px solid #e5e5e5',
      boxShadow: '0 8px 30px rgba(0,0,0,0.12)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      animation: 'morphIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
      transformOrigin: 'top right',
    }}>
      <style>{`
        @keyframes morphIn {
          from { opacity: 0; transform: scale(0.1); border-radius: 50%; }
          to   { opacity: 1; transform: scale(1);   border-radius: 16px; }
        }
        .kamsi-input::placeholder { color: #aaaaaa; }
        .kamsi-input:focus { outline: none; }
        .kamsi-chip:hover { background: #eeeffd !important; color: #5b6af0 !important; }
        .kamsi-close:hover { background: #f0f0f0 !important; }
        .kamsi-send:hover { background: #4a59e0 !important; }
      `}</style>

      {/* Header — draggable */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '12px 14px 10px',
        borderBottom: '0.5px solid #f0f0f0',
        WebkitAppRegion: 'drag',
        cursor: 'grab',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <div style={{
            width: '10px',
            height: '10px',
            borderRadius: '50%',
            background: '#5b6af0',
          }} />
          <span style={{
            fontSize: '13px',
            fontWeight: '500',
            color: '#1a1a1a',
            fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
          }}>Kamsi</span>
        </div>
        <button
          className="kamsi-close"
          onClick={handleClose}
          style={{
            width: '22px',
            height: '22px',
            borderRadius: '50%',
            background: '#f5f5f5',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'background 0.15s',
            WebkitAppRegion: 'no-drag',
          }}
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#888" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Body */}
      <div style={{ padding: '12px 14px', WebkitAppRegion: 'no-drag' }}>
        <p style={{
          fontSize: '11px',
          color: '#aaaaaa',
          marginBottom: '8px',
          fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
        }}>What do you need?</p>

        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '6px 8px',
          background: '#f7f7f7',
          borderRadius: '10px',
          border: '0.5px solid #e8e8e8',
        }}>
          <button style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '0 2px', display: 'flex', alignItems: 'center',
            WebkitAppRegion: 'no-drag',
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#aaa" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
              <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
              <line x1="12" y1="19" x2="12" y2="22" />
            </svg>
          </button>
          <input
            ref={inputRef}
            type="text"
            placeholder="Find me a whip pan transition..."
            className="kamsi-input"
            style={{
              flex: 1, background: 'transparent', border: 'none',
              fontSize: '13px', color: '#1a1a1a',
              fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
              minWidth: 0,
              WebkitAppRegion: 'no-drag',
            }}
          />
          <button
            className="kamsi-send"
            style={{
              width: '26px', height: '26px', borderRadius: '8px',
              background: '#5b6af0', border: 'none', cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.15s', flexShrink: 0,
              WebkitAppRegion: 'no-drag',
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="12" y1="19" x2="12" y2="5" />
              <polyline points="5 12 12 5 19 12" />
            </svg>
          </button>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
          {['color grade', 'transitions', 'sound design', 'motion'].map(chip => (
            <button key={chip} className="kamsi-chip" style={{
              padding: '4px 10px', fontSize: '11px', fontWeight: '500',
              borderRadius: '20px', background: '#f0f0f0', color: '#666666',
              border: '0.5px solid #e8e8e8', cursor: 'pointer',
              transition: 'all 0.15s',
              fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
              WebkitAppRegion: 'no-drag',
            }}>{chip}</button>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div style={{
        padding: '8px 14px', borderTop: '0.5px solid #f0f0f0',
        display: 'flex', alignItems: 'center', gap: '4px',
        WebkitAppRegion: 'no-drag',
      }}>
        {['Ctrl', 'Shift', 'K'].map((key, i) => (
          <span key={key} style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <kbd style={{
              padding: '2px 5px', fontSize: '10px', fontWeight: '500',
              borderRadius: '4px', background: '#f5f5f5', color: '#888888',
              border: '0.5px solid #e0e0e0', fontFamily: 'monospace',
            }}>{key}</kbd>
            {i < 2 && <span style={{ fontSize: '10px', color: '#cccccc' }}>+</span>}
          </span>
        ))}
        <span style={{
          fontSize: '11px', color: '#aaaaaa', marginLeft: '4px',
          fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
        }}>to dismiss</span>
      </div>
    </div>
  )
}