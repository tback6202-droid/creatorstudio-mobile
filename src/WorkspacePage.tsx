import { useState } from 'react';
import { Sparkles, WandSparkles, Image, Video, Cuboid, Mic2, FileText, Music2, FolderOpen, Save, Clock3, Users, Loader2, Clapperboard } from 'lucide-react';

type Props = { title: string };
type AgentPlan = {
  coordinator: string;
  totalAgents: number;
  selectedAgents: { id: string; name: string; team: string; specialty: string }[];
  status: string;
  executionMode: string;
  note?: string;
  result?: string;
};

const descriptions: Record<string,string> = {
  'AI Video':'Turn a video idea into a production plan with the specialist agent team.',
  Animation:'Set up a 3D scene using characters, environments and Mixamo animation assets.',
  'Image Studio':'Prepare a visual asset prompt for your project.',
  Voiceover:'Prepare narration text for your next project.',
  'Script Writer':'Turn your idea into a story or video script.',
  'Audio Studio':'Plan music and sound effects for your project.',
  'Asset Library':'Keep your creative assets organised in one place.',
  Settings:'Manage your workspace preferences.'
};
const placeholders: Record<string,string> = {
  'AI Video':'Example: A cinematic 60-second video of a robot exploring an abandoned jungle temple. Show camera shots, character actions and scene changes...',
  Animation:'Example: A friendly robot walking through a colourful forest...',
  'Image Studio':'Example: A fantasy castle floating above the clouds...',
  Voiceover:'Paste the narration you want to prepare...',
  'Script Writer':'Example: Write a 60-second story about a brave little bird...',
  'Audio Studio':'Example: Calm cinematic background music with soft piano...'
};
const icons: Record<string, typeof Sparkles> = {
  'AI Video':Video, Animation:Cuboid, 'Image Studio':Image, Voiceover:Mic2,
  'Script Writer':FileText, 'Audio Studio':Music2, 'Asset Library':FolderOpen, Settings:WandSparkles
};

export default function WorkspacePage({title}:Props) {
  const [prompt,setPrompt]=useState('');
  const [saved,setSaved]=useState<string[]>([]);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [plan,setPlan]=useState<AgentPlan|null>(null);
  const Icon=icons[title] ?? Sparkles;
  const placeholder=placeholders[title] ?? 'Write a note or describe what you want to work on...';

  async function createVideoPlan() {
    const task=prompt.trim();
    if (!task || busy) return;
    setBusy(true); setError(''); setPlan(null);
    try {
      const response=await fetch('/api/agents/dispatch',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task})
      });
      const data=await response.json();
      if(!response.ok) throw new Error(data.error || 'Could not create the production plan.');
      setPlan(data as AgentPlan);
    } catch(err) {
      setError(err instanceof Error ? err.message : 'Agent request failed.');
    } finally { setBusy(false); }
  }

  return <section className="workspace-page">
    <div className="workspace-back"><span><FolderOpen size={14}/> Workspace</span><span>/</span><strong>{title}</strong></div>
    <div className="workspace-heading"><div className="workspace-icon"><Icon size={25}/></div><div><div className="eyebrow"><Sparkles size={13}/> CREATIVE WORKSPACE</div><h1>{title}</h1><p>{descriptions[title] ?? 'Your creative workspace.'}</p></div></div>
    {title === 'Settings' ? <div className="workspace-panel"><h2>Workspace settings</h2><p>Your workspace is private during development. Hosting and account controls can be configured when you decide to deploy.</p><div className="setting-row"><span>Workspace name</span><strong>AI Creator Studio</strong></div><div className="setting-row"><span>Current mode</span><strong>Private development</strong></div><div className="setting-row"><span>Device support</span><strong>Mobile + Desktop</strong></div></div>
    : title === 'Asset Library' ? <div className="workspace-panel"><h2>Your asset library</h2><p>Images, audio, video and 3D assets saved to your projects will appear here.</p><div className="asset-empty"><FolderOpen size={30}/><strong>No assets yet</strong><span>Create a project and add assets to start building your library.</span></div></div>
    : <div className="workspace-panel">
      <div className="panel-title"><div><h2>{title === 'AI Video' ? 'Describe the video you want' : 'Start with an idea'}</h2><p>{title === 'AI Video' ? 'The orchestrator assigns relevant specialist roles and builds a production brief.' : 'Write your prompt or notes below.'}</p></div><span className="draft-label">{title === 'AI Video' ? 'AGENT WORKFLOW' : 'DRAFT WORKSPACE'}</span></div>
      <textarea value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder={placeholder} rows={6}/>
      <div className="workspace-actions"><span>{prompt.length} characters</span>{title === 'AI Video'
        ? <button disabled={!prompt.trim() || busy} onClick={()=>void createVideoPlan()}>{busy ? <Loader2 size={16} className="spin"/> : <Clapperboard size={16}/>} {busy ? 'Planning…' : 'Build video plan'}</button>
        : <button disabled={!prompt.trim()} onClick={()=>{setSaved([prompt.trim(),...saved]);setPrompt('')}}><Save size={16}/> Save draft</button>}</div>
      {title === 'AI Video' && <div className="notice"><Users size={17}/><span><strong>100 specialist roles · one orchestrator.</strong> The system selects relevant roles for your video brief. Real AI-generated plans and final video rendering require the model and render engine to be connected.</span></div>}
      {error && <div className="assistant-error">{error}</div>}
      {plan && <div className="agent-result">
        <div className="agent-result-head"><div><span className="eyebrow"><Sparkles size={13}/> ORCHESTRATOR RESULT</span><h3>Production team assigned</h3></div><span className="draft-label">{plan.status === 'completed' ? 'MODEL RESULT' : 'LOCAL PLAN'}</span></div>
        <p className="agent-result-note">{plan.note || (plan.status === 'completed' ? 'The configured model returned a coordinated result.' : 'Selected specialist roles for this task.')}</p>
        <div className="agent-chip-list">{plan.selectedAgents?.map(agent=><span key={agent.id}>{agent.name}</span>)}</div>
        {plan.result && <article className="agent-generated-result">{plan.result}</article>}
        {!plan.result && <div className="agent-next-steps"><strong>Production workflow</strong><ol><li>Expand the prompt into a script and storyboard.</li><li>Choose a compatible 3D character and Mixamo animation.</li><li>Build the scene, camera, lighting and timeline.</li><li>Preview, render and export the finished video.</li></ol><small>This is a task plan, not a rendered video.</small></div>}
      </div>}
      {saved.length>0 && <div className="saved-drafts"><h3>Saved drafts</h3>{saved.map((item,i)=><article key={i}><div><Clock3 size={14}/><span>Draft {saved.length-i}</span></div><p>{item}</p></article>)}</div>}
    </div>}
  </section>;
}
