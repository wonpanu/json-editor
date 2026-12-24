import { useEffect, useEffectEvent } from 'react'

const JUMP_KEY = 'F7'

/** F7 goes forward and Shift+F7 goes back. */
export function useJumpShortcut(onJump: (step: 1 | -1) => void) {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key !== JUMP_KEY) {
      return
    }
    event.preventDefault()
    onJump(event.shiftKey ? -1 : 1)
  })

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [])
}
