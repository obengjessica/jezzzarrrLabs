import { useState } from 'react'
import { About } from './About.jsx'
import { AltFit } from './AltFit.jsx'
import { Contact } from './Contact.jsx'
import { Digital } from './Digital.jsx'
import { Footer } from './Footer.jsx'
import { Hero } from './Hero.jsx'
import { Marquee } from './Marquee.jsx'
import { MobileMenu } from './MobileMenu.jsx'
import { Navbar } from './Navbar.jsx'
import { Projects } from './Projects.jsx'
import { ProjectDetail } from './ProjectDetail.jsx'
import { Services } from './Services.jsx'
import { useBodyScrollLock } from '../hooks/useBodyScrollLock.js'

export function HomePage() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  useBodyScrollLock(menuOpen)

  return <div className="site">
    <Navbar onMenu={() => setMenuOpen(true)} menuOpen={menuOpen} />
    <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    <main>
      <Hero />
      <Marquee />
      <About />
      <Services />
      <Projects onSelect={setSelectedProject} />
      <AltFit />
      <Digital />
      <Contact />
    </main>
    <Footer />
    <ProjectDetail project={selectedProject} onClose={() => setSelectedProject(null)} />
  </div>
}
