import { useEffect } from 'react'
import Companion from './components/Companion'
import QueryPanel from './components/QueryPanel'
import useKamsiStore from './store/useKamsiStore'

export default function App() {
  const { expanded } = useKamsiStore()

  useEffect(() => {
    const handler = () => {
      console.log('before toggle:', useKamsiStore.getState().expanded)
      useKamsiStore.getState().toggleExpanded()
      const newState = useKamsiStore.getState().expanded
      console.log('after toggle:', newState)
      window.kamsi.setExpanded(newState)
    }

    window.kamsi.onToggle(handler)
  }, [])

  return (
    <div className="relative w-full h-full bg-transparent overflow-hidden">
      <Companion expanded={expanded} />
      {expanded && <QueryPanel />}
    </div>
  )
}