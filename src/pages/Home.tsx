import { useState } from 'react';
import { Mail, Github, Linkedin, ArrowUpRight, Globe, Minus, Square, Copy, X } from 'lucide-react';
import { PROJECTS } from '../constants';
import { ProjectCard } from '../components/ProjectCard';
import { HeroWelcome } from '../components/HeroWelcome';

export default function Home() {
  const [view, setView] = useState<'normal' | 'minimized' | 'maximized' | 'closed'>('normal');
  const maximized = view === 'maximized';
  const minimized = view === 'minimized';

  return (
    <div className="pt-24 md:pt-28">
      {view === 'closed' ? (
        <button className="bevel" onClick={() => setView('normal')}>
          <Globe size={18} /> Open welcome.exe
        </button>
      ) : (
        <section className={maximized ? 'window maximized' : 'window'}>
          <div className="titlebar">
            <Globe size={20} className="text-teal-200 mr-2" />
            <span className="mr-auto">welcome.exe</span>
            <button aria-label={minimized ? 'Restore' : 'Minimize'} onClick={() => setView(minimized ? 'normal' : 'minimized')}>
              {minimized ? <Copy /> : <Minus className="mt-2" />}
            </button>
            <button aria-label={maximized ? 'Restore' : 'Maximize'} onClick={() => setView(maximized ? 'normal' : 'maximized')}>
              {maximized ? <Copy /> : <Square />}
            </button>
            <button aria-label="Close welcome" className="ml-1" onClick={() => setView('closed')}><X /></button>
          </div>
          {!minimized && (
            <div className="welcome inset-panel">
              <div className="intro">
                <h1>Hi, I'm <span>Lucas!</span></h1>
                <p>
                  I study Engineering Mathematics at KTH Royal Institute of Technology in Stockholm.
                  I love using mathematical models and computational methods to solve complex problems.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a className="bevel contact" href="mailto:lfrykman@kth.se"><Mail size={18} /> Get in touch</a>
                  <a className="bevel" href="https://github.com/michioD"><Github size={18} /><span className="sr-only lg:not-sr-only">GitHub</span></a>
                  <a className="bevel" href="https://www.linkedin.com/in/lucas-frykman-ab289518a/"><Linkedin size={18} /><span className="sr-only lg:not-sr-only">LinkedIn</span></a>
                </div>
              </div>
              <HeroWelcome />
            </div>
          )}
        </section>
      )}

      <section id="projects" className="mt-10">
        <div className="flex items-center gap-3 sm:gap-5 mb-5">
          <h2 className="flex items-center gap-3">
            <svg width="36" height="32" viewBox="0 0 18 16" shapeRendering="crispEdges" aria-hidden="true">
              <path fill="#f3a437" d="M0 2h1V1h6v1h1v1h8v11H0z"/>
              <path fill="#fff5a2" d="M1 2h6v1H1zm0 2h14v1H1z"/>
              <path fill="#fff4e3" d="M2 5h14v7H2z"/>
              <path fill="#ffd34e" d="M2 6h16v4h-1v3h-1v2H0v-3h1V9h1z"/>
              <path fill="#fff7ac" d="M2 6h16v1H2z"/>
            </svg>
            Projects
          </h2>
          <div className="flex-1 border-t-2 border-dashed border-[var(--border-hover)]"/>
          <a href="https://github.com/michioD" className="accent flex items-center gap-1 text-sm font-bold hover:underline">
            <span className="hidden sm:inline">View</span> GitHub <ArrowUpRight size={17} />
          </a>
        </div>
        <div className="grid md:grid-cols-2 gap-6">
          {PROJECTS.map(project => <ProjectCard key={project.id} project={project} />)}
        </div>
      </section>
    </div>
  );
}
