import { useEffect } from 'react'
import { AutoMusic } from './AutoMusic.jsx'

export function DeferredAutoMusic({ playOnMount }) {
  useEffect(() => {
    if (!playOnMount) return undefined
    const timeout = window.setTimeout(() => {
      window.dispatchEvent(new Event('jezzzarrr:play-opening-track'))
    }, 0)
    return () => window.clearTimeout(timeout)
  }, [playOnMount])

  return <AutoMusic />
}
