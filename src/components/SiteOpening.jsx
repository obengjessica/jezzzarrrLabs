import { useEffect, useLayoutEffect, useState } from 'react'
import { ArrowDown, AudioLines, SkipForward } from 'lucide-react'
import openingImage from '../assets/opening.webp'
import responsiveManifest from '../assets/responsive-manifest.json'
import { ResponsiveImage } from './ResponsiveImage.jsx'

const openingStorageKey = 'jezzzarrr-opening-seen'
const openingBackdropImage = responsiveManifest.opening?.find(({ width }) => width === 640)?.url || openingImage

export function SiteOpening() {
  const [isOpen, setIsOpen] = useState(() => !sessionStorage.getItem(openingStorageKey))

  useLayoutEffect(() => {
    if (!isOpen) return undefined
    const previousOverflow = document.body.style.overflow
    document.body.classList.add('site-opening-active')
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.classList.remove('site-opening-active')
      document.body.style.overflow = previousOverflow
    }
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return undefined
    const timeout = window.setTimeout(() => {
      sessionStorage.setItem(openingStorageKey, 'true')
      setIsOpen(false)
    }, 10_000)
    return () => window.clearTimeout(timeout)
  }, [isOpen])

  useEffect(() => {
    if (isOpen) return undefined
    document.body.classList.add('site-entering')
    const timeout = window.setTimeout(() => document.body.classList.remove('site-entering'), 1850)
    return () => window.clearTimeout(timeout)
  }, [isOpen])

  function skipIntro() {
    sessionStorage.setItem(openingStorageKey, 'true')
    setIsOpen(false)
  }

  function enterWithMusic() {
    window.dispatchEvent(new Event('jezzzarrr:play-opening-track'))
    skipIntro()
  }

  if (!isOpen) return null

  return <div className="site-opening" role="dialog" aria-modal="true" aria-label="Welcome to Jezzzarrr Labs">
    <div className="site-opening-backdrop" style={{ backgroundImage: `url("${openingBackdropImage}")` }} />
    <div className="site-opening-frame">
      <div className="site-opening-poster-wrap">
        <ResponsiveImage className="site-opening-poster" src={openingImage} alt="Welcome to Jezzzarrr Labs — building ideas into digital experiences" width="720" height="1280" loading="eager" fetchPriority="high" sizes="280px" />
      </div>
      <button className="site-opening-enter" type="button" onClick={enterWithMusic}>
        <span className="site-opening-enter-icon"><AudioLines size={17} /></span>
        <span><strong>Enter with music</strong><small>Step inside Jezzzarrr Labs</small></span>
        <ArrowDown className="site-opening-enter-arrow" size={18} />
      </button>
    </div>
    <span className="site-opening-orbit site-opening-orbit-one" aria-hidden="true" />
    <span className="site-opening-orbit site-opening-orbit-two" aria-hidden="true" />
    <button className="site-opening-skip" type="button" onClick={skipIntro}>
      Skip intro <SkipForward size={15} />
    </button>
  </div>
}
