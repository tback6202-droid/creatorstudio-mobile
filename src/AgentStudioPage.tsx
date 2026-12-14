import { useMemo, useState } from 'react';
import { Bot, Sparkles, Film, Clapperboard, Image, Mic2, Settings2, Send, Play, Clock3, CheckCircle2, Circle, Loader2, ChevronDown, WandSparkles, Layers3, Video, Users, Cuboid, Download, Plus, ArrowUpRight } from 'lucide-react';

type Agent = { id:string; name:string; team:string; specialty:string };
type Plan = { coordinator:string; totalAgents:number; selectedAgents:Agent[]; task:string; status?:string; note?:string; result?:string; provider?:string };

const durations = ['1 min','5 min','15 min','30 min','60 min'];
const departments = [
  {name:'Story & Research',icon:Film,desc:'Script analysis, scene split, fact checks'},
  {name:'Documentary Visuals',icon:Image,desc:'Archive visuals, maps, infographics'},
  {name:'Audio & Voice',icon:Mic2,desc:'Narration, music, effects, subtitles'},
  {name:'Editing & QA',icon:Clapperboard,desc:'Timeline, transitions, quality checks'},
];

export default function AgentStudioPage(){
  const [script,setScript]=useState('');
  const [mode,setMode]=useState<'2D Documentary'|'3D Cartoon'>('2D Documentary');
  const [length,setLength]=useState('1 min');
  const [language,setLanguage]=useState('English');
  const [style,setStyle]=useState('Cinematic');
  const [busy,setBusy]=useState(false);
  const [plan,setPlan]=useState<Plan|null>(null);
  const [error,setError]=useState('');
  const [tab,setTab]=useState('Overview');
  const wordCount=useMemo(()=>script.trim()?script.trim().split(/\s+/).length:0,[script]);

  async function generate(){
    if(!script.trim()) { setError('Pehle apni script ya video idea likho.'); return; }
    setBusy(true); setError(''); setPlan(null);
    const task = `Create a ${length} ${mode} video. Language: ${language}. Visual style: ${style}. Script/idea:\n\n${script.trim()}`;
    try{
      const response=await fetch('/api/agents/dispatch',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({task})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||'Agent planner request failed.');
      setPlan(data as Plan);
    }catch(e){setError(e instanceof Error?e.message:'Could not contact the AgentStudio API. Start the app with npm run dev.');}
    finally{setBusy(false);}
  }

  return <div className="agentstudio">
    <aside className="as-sidebar">
      <div className="as-brand"><div className="as-brand-icon"><WandSparkles size={20}/></div><div><b>Agent<span>Studio</span></b><small>AI VIDEO PRODUCTION</small></div></div>
      <button className="as-new" onClick={()=>{setScript('');setPlan(null);setError('');setTab('Overview')}}><Plus size={17}/> New project</button>
      <div className="as-nav-label">WORKSPACE</div>
      {['Home','Projects','Agents','Assets','Exports','Settings','Usage'].map((item,i)=>{const NavIcon=[Layers3,Film,Users,Image,Download,Settings2,Clock3][i];return <button key={item} className={'as-nav '+(tab===item||tab==='Overview'&&item==='Home'?'selected':'')} onClick={()=>setTab(item)}><span><NavIcon size={17}/></span>{item}</button>;})}
      <div className="as-sidebar-bottom"><div className="as-credit"><Sparkles size={17}/><b>Your creative studio</b><p>One script. A complete production workflow.</p></div><div className="as-profile"><div>B</div><span><b>Creator Bharat</b><small>Private workspace</small></span></div></div>
    </aside>
    <main className="as-main">
      <header className="as-top"><div><span>AgentStudio</span><b>/ {tab==='Home'?'New video':tab}</b></div><div className="as-top-right"><span className="as-private"><i/> Private workspace</span><button aria-label="Settings" onClick={()=>setTab('Settings')}><Settings2 size={18}/></button><div className="as-user">B</div></div></header>
      <div className="as-content">
        {tab==='Overview'||tab==='Home'?<>
          <div className="as-welcome"><div><div className="as-kicker"><Sparkles size={14}/> YOUR AI PRODUCTION TEAM</div><h1>Turn one script into<br/><em>a complete video.</em></h1><p>Choose your format, set the length, and let your AI production team plan every scene.</p></div><div className="as-hero-art"><div className="as-art-ring ring-a"/><div className="as-art-ring ring-b"/><div className="as-art-core"><Clapperboard size={38}/></div><span className="as-art-chip chip-a"><Film size={14}/> 2D</span><span className="as-art-chip chip-b"><CuboidIcon/> 3D</span></div></div>
          <section className="as-create-card">
            <div className="as-card-heading"><div><span className="as-step">01</span><div><h2>Start with your script</h2><p>Paste a complete script or describe the video you want.</p></div></div><span className="as-ai-badge"><Sparkles size={13}/> AI powered workflow</span></div>
            <textarea className="as-script" value={script} onChange={e=>setScript(e.target.value)} placeholder="Example: Explain how the ancient pyramids were built. Start with a powerful hook, explain the construction methods, and end with an interesting fact…"/>
            <div className="as-script-foot"><span>{wordCount} words</span><span>One script · One production</span></div>
            <div className="as-config-grid">
              <div className="as-field"><label>VIDEO FORMAT</label><div className="as-mode-options"><button className={mode==='2D Documentary'?'chosen':''} onClick={()=>setMode('2D Documentary')}><Film size={17}/><span><b>2D Documentary</b><small>Real visuals & motion graphics</small></span></button><button className={mode==='3D Cartoon'?'chosen':''} onClick={()=>setMode('3D Cartoon')}><CuboidIcon/><span><b>3D Cartoon</b><small>Characters & animated worlds</small></span></button></div></div>
              <div className="as-field"><label>VIDEO LENGTH</label><div className="as-lengths">{durations.map(d=><button key={d} className={length===d?'chosen':''} onClick={()=>setLength(d)}>{d}</button>)}</div></div>
              <div className="as-field"><label>LANGUAGE</label><div className="as-select-wrap"><select value={language} onChange={e=>setLanguage(e.target.value)}>{['English','Hindi','Urdu','Hinglish','Arabic','Spanish','French','Chinese'].map(x=><option key={x}>{x}</option>)}</select><ChevronDown size={15}/></div></div>
              <div className="as-field"><label>VISUAL STYLE</label><div className="as-select-wrap"><select value={style} onChange={e=>setStyle(e.target.value)}>{['Cinematic','Educational','Realistic','Minimal','Dramatic','Colorful','Vintage documentary'].map(x=><option key={x}>{x}</option>)}</select><ChevronDown size={15}/></div></div>
            </div>
            {error&&<div className="as-error">{error}</div>}
            <div className="as-generate-row"><span><i/> Your script stays in this private workspace.</span><button disabled={busy||!script.trim()} onClick={generate}>{busy?<><Loader2 className="as-spin" size={17}/> Creating plan…</>:<>Generate production plan <ArrowUpRight size={17}/></>}</button></div>
          </section>
          <div className="as-lower-grid"><section className="as-departments"><div className="as-section-head"><div><h2>Your AI departments</h2><p>Specialist roles coordinated by one orchestrator.</p></div><span>100+ ROLES</span></div><div className="as-dept-grid">{departments.map(d=><article key={d.name}><div><d.icon size={18}/></div><b>{d.name}</b><small>{d.desc}</small></article>)}</div></section>
            <section className="as-preview-card"><div className="as-section-head"><div><h2>Production preview</h2><p>Your video workspace</p></div><span className="as-draft-tag">DRAFT</span></div><div className="as-preview-screen"><div className="as-preview-orb"/><div className="as-preview-play"><Play size={20} fill="currentColor"/></div><span>Scene preview will appear here</span></div><div className="as-preview-meta"><span><Clock3 size={14}/> {length}</span><span><Video size={14}/> 1080p target</span></div></section></div>
          {plan&&<section className="as-plan-result"><div className="as-section-head"><div><h2><CheckCircle2 size={18}/> Production plan created</h2><p>{plan.note||'AI production plan generated by your connected self-hosted model.'} · {plan.provider||'AI model'}</p></div><span className="as-draft-tag">{plan.totalAgents} AGENT ROLES</span></div><div className="as-generated-result">{plan.result}</div><div className="as-plan-agents">{plan.selectedAgents?.map(a=><article key={a.id}><span><Bot size={15}/></span><div><b>{a.name}</b><small>{a.team}</small></div><CheckCircle2 size={16}/></article>)}</div><p className="as-plan-note">This is real model-generated planning text, not a rendered video. The rendering engine and MP4 export are still upcoming phases.</p></section>}
        </>:<section className="as-placeholder-page"><div className="as-kicker"><Sparkles size={14}/> AGENTSTUDIO WORKSPACE</div><h1>{tab}</h1><p>This section is part of the AgentStudio product plan. Its working tools will be connected in the next implementation phases.</p><div className="as-placeholder-grid"><article><Users/><b>100+ specialist roles</b><small>Search, enable and configure agents.</small></article><article><Image/><b>Licensed asset library</b><small>Track source, author, license and credits.</small></article><article><Video/><b>Video production jobs</b><small>Draft previews, progress and exports.</small></article></div></section>}
        <footer className="as-footer">AGENTSTUDIO <span>PHASE 1 · 2D DOCUMENTARY FOUNDATION</span></footer>
      </div>
    </main>
  </div>;
}

function CuboidIcon(){return <span className="as-cube-icon"><Cuboid size={17}/></span>}
