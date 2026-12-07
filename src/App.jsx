import { useState, useEffect } from 'react'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import TechnicalArsenal from './components/TechnicalArsenal'
import Projects from './components/Projects'
import CodingDashboard from './components/coding/CodingDashboard'
import AllProblems from './components/coding/AllProblems'
import GitHubStats from './components/GitHubStats'
import Demos from './components/Demos'
import Contact from './components/Contact'
import Footer from './components/Footer'
import ProjectDetails from './components/ProjectDetails'
import AllProjects from './components/AllProjects'
import StartProject from './components/StartProject'
import InfoDocument from './components/InfoDocument'
import useScrollReveal from './hooks/useScrollReveal'
import WhatsAppFloat from './components/WhatsAppFloat'
import NotFound from './components/NotFound'

export default function App() {
  const [activeProjectId, setActiveProjectId] = useState(null)
  const [showAllProjects, setShowAllProjects] = useState(false)
  const [showAllProblems, setShowAllProblems] = useState(false)
  const [showStartProject, setShowStartProject] = useState(false)
  const [showDoc, setShowDoc] = useState(null)
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  useScrollReveal()

  useEffect(() => {
    // When returning online, let NotFound show its graceful "Connection restored" UI before restoring
    const handleOnline = () => {
      // Handled inside NotFound when offline view is active
    }
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [])

  const navigateToSection = (id) => {
    setActiveProjectId(null)
    setShowAllProjects(false)
    setShowAllProblems(false)
    setShowStartProject(false)
    setShowDoc(null)
    setTimeout(() => {
      const element = document.getElementById(id)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    }, 50)
  }

  const isSubpage = !isOnline || showDoc !== null || activeProjectId !== null || showAllProjects || showAllProblems || showStartProject
  const subpageActiveSection = (activeProjectId !== null || showAllProjects)
    ? 'projects'
    : showAllProblems
    ? 'coding-arena'
    : showStartProject
    ? 'contact'
    : showDoc !== null
    ? 'about'
    : null

  return (
    <>
      <Cursor />
      <WhatsAppFloat isAppReady={true} />
      <Navbar 
        navigateToSection={navigateToSection}
        isSubpage={isSubpage}
        subpageActiveSection={subpageActiveSection}
      />
      
      <main id="main-content">
        {!isOnline ? (
          <NotFound initialMode="offline" onClose={() => setIsOnline(true)} />
        ) : showDoc !== null ? (
          showDoc === '404' ? (
            <NotFound onClose={() => setShowDoc(null)} />
          ) : (
            <>
              <InfoDocument 
                type={showDoc} 
                onClose={() => setShowDoc(null)} 
              />
              <Footer />
            </>
          )
        ) : activeProjectId !== null ? (
          <>
            <ProjectDetails 
              projectId={activeProjectId} 
              setActiveProjectId={setActiveProjectId}
              navigateToSection={navigateToSection}
              showAllProjects={showAllProjects}
            />
            <Footer />
          </>
        ) : showAllProjects ? (
          <>
            <AllProjects 
              setActiveProjectId={setActiveProjectId} 
              setShowAllProjects={setShowAllProjects}
              navigateToSection={navigateToSection}
            />
            <Footer />
          </>
        ) : showAllProblems ? (
          <>
            <AllProblems
              onBack={() => {
                setShowAllProblems(false)
                setTimeout(() => {
                  document.getElementById('coding-arena')?.scrollIntoView({ behavior: 'smooth' })
                }, 50)
              }}
              navigateToSection={navigateToSection}
            />
            <Footer />
          </>
        ) : showStartProject ? (
          <>
            <StartProject 
              setShowStartProject={setShowStartProject}
              navigateToSection={navigateToSection}
            />
            <Footer />
          </>
        ) : (
          <>
            <Hero isReady={true} />
            <About />
            <TechnicalArsenal />
            <Projects 
              setActiveProjectId={setActiveProjectId} 
              setShowAllProjects={setShowAllProjects}
            />
            <CodingDashboard
              onViewAllProblems={() => {
                setShowAllProblems(true)
                window.scrollTo({ top: 0, behavior: 'smooth' })
              }}
            />
            <GitHubStats />
            <Demos />
            <Contact 
              navigateToSection={navigateToSection} 
              setShowStartProject={setShowStartProject}
              setShowDoc={setShowDoc}
            />
          </>
        )}
      </main>
    </>
  )
}
