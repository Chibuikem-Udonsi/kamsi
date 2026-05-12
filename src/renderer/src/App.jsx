import { useEffect } from 'react'
import Companion from './components/Companion'
import QueryPanel from './components/QueryPanel'
import useKamsiStore from './store/useKamsiStore'

export default function App() {
  const { expanded, toggleExpanded } = useKamsiStore()

  useEffect(() => {
    // Only bind once
    window.kamsi.onToggle(() => {
      toggleExpanded()
      window.kamsi.setExpanded(useKamsiStore.getState().expanded)
    })
  }, [toggleExpanded])

  return (
    <div className="relative w-full h-full bg-transparent text-[#e8e8e8] overflow-hidden">
      {/* The companion indicator is always visible */}
      <Companion expanded={expanded} />
      
      {/* The query panel appears alongside it when expanded */}
      {expanded && <QueryPanel />}
    </div>
  )
}
