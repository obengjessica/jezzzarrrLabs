import './App.css'
import './hero-layout.css'
import './digital-contact.css'
import './admin-dashboard.css'
import './site-motion.css'
import './responsive.css'
import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { AltFitBubble } from './components/AltFitBubble.jsx'
import { SiteOpening } from './components/SiteOpening.jsx'
const HomePage = lazy(() => import('./components/HomePage.jsx').then((module) => ({ default: module.HomePage })))
const AltFitPage = lazy(() => import('./components/AltFitPage.jsx').then((module) => ({ default: module.AltFitPage })))
const Admin = lazy(() => import('./components/Admin.jsx').then((module) => ({ default: module.Admin })))
const DeferredAutoMusic = lazy(() => import('./components/DeferredAutoMusic.jsx').then((module) => ({ default: module.DeferredAutoMusic })))

const isAltFitRoute = window.location.pathname === '/altfit'

function App() {
  const [musicReady, setMusicReady] = useState(false)
  const [playMusicOnMount, setPlayMusicOnMount] = useState(false)
  const musicReadyRef = useRef(false)
  const isAdmin = window.location.pathname === '/admin'
  const isAltFit = isAltFitRoute

  useEffect(() => {
    if (isAdmin) return undefined
    const idle = window.requestIdleCallback || ((callback) => window.setTimeout(callback, 1800))
    const cancelIdle = window.cancelIdleCallback || window.clearTimeout
    const idleId = idle(() => {
      musicReadyRef.current = true
      setMusicReady(true)
    }, { timeout: 2500 })
    function handleOpeningTrack() {
      if (musicReadyRef.current) return
      musicReadyRef.current = true
      setPlayMusicOnMount(true)
      setMusicReady(true)
    }
    window.addEventListener('jezzzarrr:play-opening-track', handleOpeningTrack)
    return () => {
      cancelIdle(idleId)
      window.removeEventListener('jezzzarrr:play-opening-track', handleOpeningTrack)
    }
  }, [isAdmin])

  return <>
    <Suspense fallback={null}>
      {isAdmin ? <Admin /> : isAltFit ? <><AltFitPage /><AltFitBubble page="altfit" /></> : <><HomePage /><AltFitBubble /></>}
    </Suspense>
    {musicReady && <Suspense fallback={null}><DeferredAutoMusic playOnMount={playMusicOnMount} /></Suspense>}
    {!isAdmin && <SiteOpening />}
  </>
}

export default App
