import { create } from 'zustand'

const useKamsiStore = create((set) => ({
  expanded: false,
  toggleExpanded: () => set((state) => ({ expanded: !state.expanded })),
}))

export default useKamsiStore
