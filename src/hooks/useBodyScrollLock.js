import { useEffect } from 'react'

export function useBodyScrollLock(locked) {
  useEffect(() => {
    if (!locked) return undefined

    const scrollY = window.scrollY
    const previousHash = window.location.hash
    const originalStyles = {
      position: document.body.style.position,
      top: document.body.style.top,
      left: document.body.style.left,
      right: document.body.style.right,
      width: document.body.style.width,
    }

    document.body.style.position = 'fixed'
    document.body.style.top = `-${scrollY}px`
    document.body.style.left = '0'
    document.body.style.right = '0'
    document.body.style.width = '100%'

    return () => {
      Object.assign(document.body.style, originalStyles)
      requestAnimationFrame(() => {
        if (window.location.hash !== previousHash) {
          const target = document.getElementById(window.location.hash.slice(1))
          if (target) {
            target.scrollIntoView()
            return
          }
        }
        window.scrollTo(0, scrollY)
      })
    }
  }, [locked])
}
