import { ArrowUpRight, Github } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Project } from '../constants';

export function ProjectCard({ project }: { project: Project }) {
  const external = !project.link.startsWith('/');
  return (
    <article className="window project flex flex-col">
      <Link to={project.link} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined}>
        <h3 className="titlebar">
          <img src="/computer.svg" width="20" alt="" className="mr-2" />
          {project.title}
          <ArrowUpRight className="ml-auto shrink-0" size={20} />
        </h3>
        <img src={project.image} alt="" className={`inset-panel w-full aspect-video ${project.imageClassName || 'object-cover'}`} />
      </Link>
      <p className="p-4 text-sm leading-relaxed">{project.description}</p>
      <div className="flex items-center justify-between gap-3 px-4 pb-3 mt-auto">
        <div className="flex flex-wrap gap-1.5">
          {project.tags.map(tag => (
            <span key={tag} className="text-xs px-1.5 py-0.5 bg-[var(--tag-bg)]">{tag}</span>
          ))}
        </div>
        {project.githubLink && (
          <a href={project.githubLink} target="_blank" rel="noopener noreferrer"
            className="relative hover:text-blue-700" aria-label={`View ${project.title} source on GitHub`}>
            <Github size={20} />
          </a>
        )}
      </div>
    </article>
  );
}
