import { useEffect, useRef, useState } from 'react'
import useKamsiStore from '../store/useKamsiStore'

function ResultCard({ r, index }) {
  const [expanded, setExpanded] = useState(false)

  return (
    <div
      onClick={() => setExpanded(!expanded)}
      style={{
        background: '#f9f9f9',
        padding: '10px',
        borderRadius: '8px',
        border: '0.5px solid #e8e8e8',
        cursor: 'pointer',
        display: 'flex',
        flexDirection: 'column',
        animation: `cardAppear 0.25s ease-out ${index * 70}ms both`,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ flex: 1, paddingRight: '8px' }}>
          <div style={{ fontSize: '12px', fontWeight: '600', color: '#1a1a1a', marginBottom: '2px', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>{r.title}</div>
          <div style={{ fontSize: '11px', color: '#888888', marginBottom: '8px', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>{r.reason}</div>
        </div>
        <div style={{
          transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)',
          transition: 'transform 0.2s ease-in-out',
          color: '#888888',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginTop: '2px'
        }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="6 9 12 15 18 9"></polyline>
          </svg>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateRows: expanded ? '1fr' : '0fr',
        transition: 'grid-template-rows 0.2s ease-in-out',
      }}>
        <div style={{ overflow: 'hidden' }}>
          {r.steps && r.steps.map(s => (
            <div key={s.step} style={{ display: 'flex', gap: '8px', marginBottom: '6px' }}>
              <div style={{
                minWidth: '18px', height: '18px', borderRadius: '50%',
                background: '#5b6af0', color: '#fff', fontSize: '10px',
                fontWeight: '600', display: 'flex', alignItems: 'center',
                justifyContent: 'center', flexShrink: 0, marginTop: '1px',
                fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
              }}>{s.step}</div>
              <div>
                <div style={{ fontSize: '11px', fontWeight: '600', color: '#1a1a1a', marginBottom: '2px', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>{s.title}</div>
                <div style={{ fontSize: '11px', color: '#666666', lineHeight: '1.5', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>{s.instruction}</div>
              </div>
            </div>
          ))}
          {r.tip && (
            <div style={{ marginTop: '8px', padding: '6px 8px', background: '#eeeffd', borderRadius: '6px', fontSize: '11px', color: '#5b6af0', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif', lineHeight: '1.4', marginBottom: '8px' }}>
              💡 {r.tip}
            </div>
          )}
        </div>
      </div>

      <div>
        {r.url && (
          <a
            href={r.url}
            onClick={(e) => { e.stopPropagation(); e.preventDefault(); window.kamsi.openExternal(r.url) }}
            style={{
              display: 'inline-block',
              fontSize: '11px',
              color: '#5b6af0',
              textDecoration: 'none',
              fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
              marginTop: expanded && r.steps?.length ? '4px' : '0px'
            }}
          >
            View original →
          </a>
        )}
      </div>
    </div>
  )
}

export default function QueryPanel() {
  const inputRef = useRef(null)
  const toggleExpanded = useKamsiStore(state => state.toggleExpanded)
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus()
    if (window.kamsi?.setHeight) {
      window.kamsi.setHeight(220)
    }
  }, [])

  const handleClose = () => {
    if (window.kamsi?.setHeight) {
      window.kamsi.setHeight(220)
    }
    toggleExpanded()
    window.kamsi.setExpanded(false)
  }

  const handleSubmit = async () => {
    if (!query.trim()) return
    setLoading(true)
    setError(null)
    if (window.kamsi?.setHeight) {
      window.kamsi.setHeight(200)
    }
    try {
      const response = await fetch('http://127.0.0.1:8000/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: query.trim() })
      })
      if (!response.ok) throw new Error('Backend error')
      const data = await response.json()
      setResults(data.results || [])
      if (!data.results || data.results.length === 0) {
        setError('No results found.')
        if (window.kamsi?.setHeight) window.kamsi.setHeight(220)
      } else {
        if (window.kamsi?.setHeight) window.kamsi.setHeight(480)
      }
    } catch (err) {
      setError('Kamsi brain is offline. Try restarting the app.')
      if (window.kamsi?.setHeight) window.kamsi.setHeight(220)
    } finally {
      setLoading(false)
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleSubmit()
    }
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
      height: '100%',
      animation: 'morphIn 0.25s cubic-bezier(0.34, 1.56, 0.64, 1)',
      transformOrigin: 'top right',
    }}>
      <style>{`
        @keyframes morphIn {
          from { opacity: 0; transform: scale(0.1); border-radius: 50%; }
          to   { opacity: 1; transform: scale(1);   border-radius: 16px; }
        }
        @keyframes cardAppear {
          from { opacity: 0; transform: scale(0.96); }
          to   { opacity: 1; transform: scale(1); }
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
      <div style={{ padding: '12px 14px', WebkitAppRegion: 'no-drag', flex: 1, overflowY: 'auto' }}>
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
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
            onClick={handleSubmit}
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

        {loading ? (
          <div style={{ padding: '20px 0', textAlign: 'center', color: '#aaaaaa', fontSize: '12px', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
            <div className="kamsi-spinner" style={{ display: 'inline-block', width: '16px', height: '16px', border: '2px solid #e5e5e5', borderTopColor: '#5b6af0', borderRadius: '50%', animation: 'spin 1s linear infinite', marginBottom: '8px' }}></div>
            <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
            <div>Searching map...</div>
          </div>
        ) : error ? (
          <div style={{ padding: '16px 0', textAlign: 'center', color: '#e53e3e', fontSize: '12px', fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif' }}>
            {error}
          </div>
        ) : results.length > 0 ? (
          <div className="kamsi-results" style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px', overflowX: 'visible', WebkitAppRegion: 'no-drag', paddingRight: '4px' }}>
            {results.map((r, index) => (
              <ResultCard key={r.id} r={r} index={index} />
            ))}
          </div>
        ) : (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
            {['color grade', 'transitions', 'sound design', 'motion'].map(chip => (
              <button key={chip} onClick={() => setQuery(chip)} className="kamsi-chip" style={{
                padding: '4px 10px', fontSize: '11px', fontWeight: '500',
                borderRadius: '20px', background: '#f0f0f0', color: '#666666',
                border: '0.5px solid #e8e8e8', cursor: 'pointer',
                transition: 'all 0.15s',
                fontFamily: '-apple-system, BlinkMacSystemFont, sans-serif',
                WebkitAppRegion: 'no-drag',
              }}>{chip}</button>
            ))}
          </div>
        )}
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