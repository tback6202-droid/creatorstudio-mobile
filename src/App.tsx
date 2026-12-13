import { useEffect, useState } from 'react';
import WorkspacePage from './WorkspacePage';
import AssistantPage from './AssistantPage';
import StudioPage from './StudioPage';
import AgentStudioPage from './AgentStudioPage';
import {
  WandSparkles, Clapperboard, Film, Image, Mic2, FolderOpen,
  Plus, Search, Bell, Settings, LayoutDashboard, Sparkles,
  Clock3, MoreHorizontal, Play, ChevronRight, Menu, X,
  Video, Music2, Palette, Cuboid, FileText, Layers3, Users, MessageSquare
} from 'lucide-react';

type Project = { title: string; kind: string; updated: string; color: string; icon: typeof Film };

const projects: Project[] = [
  { title: 'Untitled animation', kind: '3D Animation', updated: 'Edited 2 hours ago', color: 'violet', icon: Cuboid },
  { title: 'My first short film', kind: 'Video project', updated: 'Edited yesterday', color: 'blue', icon: Film },
  { title: 'Story idea #04', kind: 'Script & Storyboard', updated: 'Edited 3 days ago', color: 'orange', icon: FileText },
];

const tools = [
  { name: 'AI Video', detail: 'Create videos from prompts', icon: Video, tone: 'violet' },
  { name: 'Animation', detail: 'Build 2D and 3D scenes', icon: Cuboid, tone: 'blue' },
  { name: 'Image Studio', detail: 'Create visual assets', icon: Image, tone: 'pink' },
  { name: 'Voiceover', detail: 'Narration and characters', icon: Mic2, tone: 'orange' },
  { name: 'Script Writer', detail: 'Stories and storyboards', icon: FileText, tone: 'green' },
  { name: 'Audio Studio', detail: 'Music and sound effects', icon: Music2, tone: 'yellow' },
];

export default function App() {
  const [active, setActive] = useState('AgentStudio');
  const [query, setQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [projectName, setProjectName] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [projectList, setProjectList] = useState<Project[]>(() => {
    try { const stored = localStorage.getItem('creator-studio-projects'); return stored ? (JSON.parse(stored) as Omit<Project, 'icon'>[]).map(p => ({ ...p, icon: Film })) : projects; } catch { return projects; }
  });
  useEffect(() => { localStorage.setItem('creator-studio-projects', JSON.stringify(projectList.map(({ icon, ...project }) => project))); }, [projectList]);
  const filtered = projectList.filter(p => p.title.toLowerCase().includes(query.toLowerCase()));

  const nav = [
    { label: 'AgentStudio', icon: Video },
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'My Projects', icon: FolderOpen },
    { label: 'AI Assistant', icon: WandSparkles },
    { label: 'AI Video', icon: Video },
    { label: '2D Studio', icon: Layers3 },
    { label: '3D Studio', icon: Cuboid },
    { label: 'Character Assets', icon: Users },
    { label: 'Animation', icon: Clapperboard },
    { label: 'Chat Board', icon: MessageSquare },
    { label: 'Stages', icon: FileText },
    { label: 'Image Studio', icon: Image },
    { label: 'Voiceover', icon: Mic2 },
  ];

  function createProject() {
    const title = projectName.trim() || `New project ${projectList.length + 1}`;
    setProjectList([{ title, kind: 'New project', updated: 'Just created', color: 'violet', icon: Film }, ...projectList]);
    setShowCreate(false);
    setProjectName('');
    setActive('My Projects');
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenu ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><WandSparkles size={21} /></div><span>Creator<span className="brand-light">Bharat</span><small>AI CREATIVE WORKSPACE</small></span><button className="mobile-close" onClick={() => setMobileMenu(false)}><X /></button></div>
        <button className="new-project" onClick={() => setShowCreate(true)}><Plus size={18} /> New project</button>
        <div className="nav-caption">WORKSPACE</div>
        <nav>{nav.map(item => <button key={item.label} className={active === item.label ? 'nav-item active' : 'nav-item'} onClick={() => { setActive(item.label); setMobileMenu(false); }}><item.icon size={18} /><span>{item.label}</span></button>)}</nav>
        <div className="nav-caption library-caption">YOUR SPACE</div>
        <button className="nav-item" onClick={() => setActive('Asset Library')}><Palette size={18} /><span>Asset Library</span></button>
        <button className="nav-item" onClick={() => setActive('Settings')}><Settings size={18} /><span>Settings</span></button>
        <div className="sidebar-bottom"><div className="plan-card"><div className="plan-icon"><Sparkles size={17} /></div><strong>Make something amazing</strong><p>Your creative journey starts here.</p><span>Explore studio <ChevronRight size={14} /></span></div><div className="profile"><div className="avatar">B</div><div><strong>Creator Bharat</strong><small>Personal workspace</small></div><MoreHorizontal size={19} /></div></div>
      </aside>
      {mobileMenu && <button className="scrim" onClick={() => setMobileMenu(false)} aria-label="Close menu" />}
      <main className="main-area">
        <header className="topbar"><button className="menu-toggle" onClick={() => setMobileMenu(true)}><Menu /></button><div className="breadcrumb">Workspace <ChevronRight size={14} /> <strong>{active}</strong></div><div className="top-actions"><div className="searchbox"><Search size={16} /><input placeholder="Search projects..." value={query} onChange={e => setQuery(e.target.value)} /></div><button className="icon-button" aria-label="Notifications"><Bell size={18} /></button><div className="top-avatar">B</div></div></header>
        <div className="page-content">
          {active === 'AgentStudio' ? <AgentStudioPage /> : active === 'AI Assistant' ? <AssistantPage /> : ['2D Studio','3D Studio','Character Assets','Chat Board','Stages'].includes(active) ? <StudioPage title={active} /> : active !== 'Overview' && active !== 'My Projects' ? <WorkspacePage title={active} /> : active === 'My Projects' ? <section className="all-projects-page"><div className="eyebrow"><Sparkles size={14}/> YOUR WORKSPACE</div><div className="all-projects-heading"><div><h1>My Projects</h1><p>All your creative work, in one place.</p></div><button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={17}/> New project</button></div><div className="project-grid">{filtered.map(project => <article className="project-card clickable-project" key={project.title} onClick={() => setActive(`Project: ${project.title}`)}><div className={`project-thumb ${project.color}`}><div className="thumb-glow"></div><project.icon size={38}/></div><div className="project-info"><div><strong>{project.title}</strong><span>{project.kind}</span></div><ChevronRight size={18}/></div><div className="project-meta"><Clock3 size={13}/>{project.updated}</div></article>)}</div>{filtered.length === 0 && <div className="empty-state">No projects found. Create your first project.</div>}</section> : <>
          <section className="welcome-row"><div><div className="eyebrow"><Sparkles size={14} /> YOUR CREATIVE SPACE</div><h1>Bring your ideas <span>to life.</span></h1><p>One studio. Endless possibilities. What will you create today?</p></div><button className="primary-button" onClick={() => setShowCreate(true)}><Plus size={18} /> Create project</button></section>
          <section className="hero-card"><div className="hero-copy"><div className="hero-tag"><WandSparkles size={14} /> AI CREATION STUDIO</div><h2>Your imagination.<br /><span>Without limits.</span></h2><p>Turn a simple idea into videos, animations, images and stories — all in one creative workspace.</p><button className="hero-button" onClick={() => setActive('AI Video')}>Explore AI tools <ChevronRight size={17} /></button></div><div className="hero-art"><div className="orbit orbit-one"></div><div className="orbit orbit-two"></div><div className="orb-core"><WandSparkles size={48} /></div><div className="float-chip chip-one"><Film size={17} /> Video</div><div className="float-chip chip-two"><Cuboid size={17} /> 3D</div><div className="float-chip chip-three"><Image size={17} /> Images</div><div className="spark spark-one">✦</div><div className="spark spark-two">✧</div></div></section>
          <section className="section-block"><div className="section-heading"><div><h2>Creative tools</h2><p>Everything you need to make it happen.</p></div><button className="text-link" onClick={() => setActive('AI Video')}>View all <ChevronRight size={15} /></button></div><div className="tool-grid">{tools.map(tool => <button className="tool-card" key={tool.name} onClick={() => setActive(tool.name)}><div className={`tool-icon ${tool.tone}`}><tool.icon size={21} /></div><div className="tool-text"><strong>{tool.name}</strong><span>{tool.detail}</span></div><ChevronRight className="tool-arrow" size={17} /></button>)}</div></section>
          <section className="section-block projects-block"><div className="section-heading"><div><h2>Recent projects</h2><p>Pick up where you left off.</p></div><button className="text-link" onClick={() => setActive('My Projects')}>All projects <ChevronRight size={15} /></button></div><div className="project-grid">{filtered.map((project, i) => <article className="project-card clickable-project" key={project.title} onClick={() => setActive(`Project: ${project.title}`)}><div className={`project-thumb ${project.color}`}><div className="thumb-glow"></div><project.icon size={38} /><button className="play-button" aria-label="Open project"><Play size={15} fill="currentColor" /></button></div><div className="project-info"><div><strong>{project.title}</strong><span>{project.kind}</span></div><MoreHorizontal size={19} /></div><div className="project-meta"><Clock3 size={13} /> {project.updated}</div></article>)}</div>{filtered.length === 0 && <div className="empty-state">No projects match “{query}”.</div>}</section>
          <footer>Made for creators, powered by imagination. <span>CREATOR BHARAT · PHASE 1</span></footer>
          </>}
        </div>
      </main>
      {showCreate && <div className="modal-backdrop" onClick={() => setShowCreate(false)}><div className="create-modal" onClick={e => e.stopPropagation()}><button className="modal-close" onClick={() => setShowCreate(false)}><X size={19} /></button><div className="modal-icon"><Plus size={23} /></div><h2>Start creating</h2><p>Give your project a name to get started.</p><input className="project-name-input" value={projectName} onChange={e => setProjectName(e.target.value)} placeholder="Enter project name" autoFocus onKeyDown={e => { if (e.key === 'Enter') createProject(); }} /><button className="primary-button modal-action" onClick={createProject}>Create blank project <ChevronRight size={17} /></button><button className="cancel-button" onClick={() => setShowCreate(false)}>Maybe later</button></div></div>}
    </div>
  );
}