import { useEffect, useMemo, useState } from 'react';
import { Bot, Send, Plus, Layers3, Cuboid, Users, Image as ImageIcon, Film, Mic2, FileText, CheckCircle2, Circle, Upload, WandSparkles, Trash2, Play, Clapperboard, Sparkles } from 'lucide-react';

type Props = { title: string };
type BoardItem = { id: string; kind: 'scene'|'character'|'asset'|'task'|'note'; title: string; detail: string };

const stages = [
  ['01','Studio design & dashboard','Responsive home, projects, navigation and workspace layout.','done'],
  ['02','AI command board','A chat-based control room that understands instructions and adds items to the board.','active'],
  ['03','AI brain & specialist agents','Connect a real model, orchestrator, tools and 100+ specialist role definitions.','next'],
  ['04','2D animation studio','2D canvas, layers, sprites, keyframes and timeline.','next'],
  ['05','3D animation studio','3D viewport, camera, lights, scene objects and timeline.','next'],
  ['06','Character & asset library','Import characters, props, backgrounds, textures, audio and organise assets.','next'],
  ['07','Animation & motion','Character rigging, Mixamo import, motion controls and animation blending.','next'],
  ['08','Storyboard & video editor','Scenes, shots, transitions, audio tracks, subtitles and editing.','next'],
  ['09','Render engine & export','Preview, render jobs, MP4 export and quality settings.','next'],
  ['10','Testing & private hosting','Mobile/PC testing, security, backups and private deployment after approval.','next'],
] as const;

const starterAssets = [
  {name:'Character library',desc:'Import GLB, GLTF or FBX characters',icon:Users},
  {name:'Props & objects',desc:'Bring objects into your scenes',icon:Cuboid},
  {name:'Environments',desc:'Backgrounds, rooms and landscapes',icon:ImageIcon},
  {name:'Motion library',desc:'Animation clips and movement',icon:Play},
  {name:'Audio assets',desc:'Voice, music and sound effects',icon:Mic2},
  {name:'Project files',desc:'Keep source files together',icon:FileText},
];

export default function StudioPage({title}:Props) {
  const [command,setCommand] = useState('');
  const [items,setItems] = useState<BoardItem[]>(() => {
    try { return JSON.parse(localStorage.getItem('creator-studio-command-board') || '[]') as BoardItem[]; } catch { return []; }
  });
  const [reply,setReply] = useState('Hi! Tell me what to add. Try “add a jungle scene”, “add Iron Man character”, “add a camera task”, or “add a note about sunset lighting”.');
  const [fileNames,setFileNames] = useState<string[]>([]);
  useEffect(()=>{localStorage.setItem('creator-studio-command-board',JSON.stringify(items));},[items]);

  function runCommand(raw=command) {
    const value=raw.trim();
    if(!value) return;
    const lower=value.toLowerCase();
    let kind:BoardItem['kind']='task';
    let title=value.replace(/^(please\s+)?(add|create|make|put|insert)\s+/i,'').trim() || value;
    let detail='Added from your chat-board instruction.';
    if(/character|iron man|hero|person|villager|robot/.test(lower)){kind='character';detail='Character request added. Import a compatible 3D model to use it in a scene.';}
    else if(/scene|jungle|city|room|forest|background|environment/.test(lower)){kind='scene';detail='Scene request added to the board. Scene generation tools will be connected in the 3D stage.';}
    else if(/asset|image|texture|prop|model|file/.test(lower)){kind='asset';detail='Asset request added. Upload or import the source file from the asset library.';}
    else if(/note|idea|remember|lighting|camera|story/.test(lower)){kind='note';detail='Saved as a creative note.';}
    else if(/animate|animation|walk|run|jump|move/.test(lower)){kind='task';detail='Animation task added. The animation engine is planned for a later stage.';}
    const item:BoardItem={id:crypto.randomUUID(),kind,title,detail};
    setItems(current=>[item,...current]);
    setReply(kind==='note'?'Done — I added your note to the board.':kind==='scene'?'Added your scene request to the board. The actual scene generator will come in the 3D stage.':kind==='character'?'Added your character request. Character import and animation will be enabled in the character stage.':kind==='asset'?'Added your asset request. You can attach the actual file when the asset importer is ready.':'Added your instruction as a production task. The connected tools will execute it as those stages are built.');
    setCommand('');
  }

  if(title==='Stages') return <section className="studio-page">
    <div className="eyebrow"><Sparkles size={14}/> DEVELOPMENT ROADMAP</div><div className="studio-title-row"><div><h1>Build stages</h1><p>We finish each stage, preview it, test it, then move forward.</p></div><span className="studio-status">Stage 2 in progress</span></div>
    <div className="stage-list">{stages.map(([n,name,desc,status])=><article className={'stage-row '+status} key={n}><div className="stage-number">{status==='done'?<CheckCircle2 size={19}/>:status==='active'?<span>{n}</span>:<Circle size={18}/>}</div><div className="stage-copy"><strong>{name}</strong><p>{desc}</p></div><span className="stage-state">{status==='done'?'Preview opened':status==='active'?'Current':'Planned'}</span></article>)}</div>
    <p className="studio-disclaimer">Roadmap status describes the planned development sequence, not a claim that every feature is already implemented.</p>
  </section>;

  if(title==='Chat Board') return <section className="studio-page">
    <div className="eyebrow"><WandSparkles size={14}/> CREATOR COMMAND CENTER</div><div className="studio-title-row"><div><h1>Chat Board</h1><p>Give instructions and organise what the studio needs to create.</p></div><span className="studio-status">Command board</span></div>
    <div className="command-layout"><div className="command-chat"><div className="command-bot"><div className="command-avatar"><Bot size={20}/></div><div><strong>Studio Assistant</strong><small>Local command board · tool execution is being built</small></div></div><div className="command-reply">{reply}</div><div className="command-examples">{['Add a jungle scene','Add Iron Man character','Add a walk animation task','Add a note about sunset lighting'].map(x=><button key={x} onClick={()=>runCommand(x)}>{x}</button>)}</div><form className="command-input" onSubmit={e=>{e.preventDefault();runCommand();}}><textarea value={command} onChange={e=>setCommand(e.target.value)} placeholder="Tell the studio what to add or plan…" rows={2}/><button disabled={!command.trim()} aria-label="Run command"><Send size={18}/></button></form><small className="command-hint">This first version adds structured requests to your board. It does not yet generate 3D objects or render videos.</small></div>
    <div className="board-panel"><div className="board-head"><div><h2>Production board</h2><p>{items.length} items</p></div><button onClick={()=>setItems([])} title="Clear board"><Trash2 size={16}/></button></div>{items.length===0?<div className="board-empty"><Layers3 size={30}/><strong>Your board is empty</strong><span>Ask the assistant to add a scene, character, asset, note or task.</span></div>:<div className="board-items">{items.map(item=><article className="board-item" key={item.id}><span className={'board-kind '+item.kind}>{item.kind}</span><strong>{item.title}</strong><p>{item.detail}</p></article>)}</div>}</div></div>
  </section>;

  if(title==='2D Studio'||title==='3D Studio') {
    const is3d=title==='3D Studio';
    return <section className="studio-page"><div className="eyebrow"><Clapperboard size={14}/> CREATIVE WORKSPACE</div><div className="studio-title-row"><div><h1>{title}</h1><p>{is3d?'Plan 3D scenes, characters, camera and motion.':'Plan 2D artwork, layers, sprites and keyframe animation.'}</p></div><span className="studio-status">Workspace preview</span></div>
      <div className="visual-editor"><div className="visual-toolbar"><span>{is3d?'3D VIEWPORT':'2D CANVAS'}</span><span>Scene 01 · 1920 × 1080</span></div><div className={'visual-stage '+(is3d?'three-d':'two-d')}><div className="stage-glow"/>{is3d?<div className="cube-scene"><div className="cube-face front"/><div className="cube-face side"/><div className="cube-face top"/></div>:<div className="sprite-scene"><div className="sprite-sun"/><div className="sprite-hill hill-one"/><div className="sprite-hill hill-two"/></div>}<div className="viewport-label">{is3d?'3D scene preview placeholder':'2D composition preview placeholder'}</div></div><div className="timeline-bar"><div className="timeline-title"><strong>Timeline</strong><span>00:00 / 00:10</span></div><div className="timeline-track"><i/><i/><i/></div><p>Timeline controls and keyframes will be implemented in this stage.</p></div></div>
      <div className="studio-feature-grid"><article><Layers3/><strong>Layers & objects</strong><span>{is3d?'Scene objects, props and lights':'Artwork layers and sprites'}</span></article><article><Play/><strong>Animation</strong><span>Keyframes, timing and motion controls</span></article><article><Upload/><strong>Import assets</strong><span>Bring your own files into the project</span></article></div>
    </section>;
  }

  if(title==='Character Assets'||title==='Asset Library') return <section className="studio-page"><div className="eyebrow"><Users size={14}/> ASSET MANAGEMENT</div><div className="studio-title-row"><div><h1>Character & asset library</h1><p>One organised home for characters, models, props, backgrounds and audio.</p></div><span className="studio-status">Import stage planned</span></div><div className="asset-category-grid">{starterAssets.map(a=><article key={a.name}><div><a.icon size={22}/></div><strong>{a.name}</strong><p>{a.desc}</p><small>Ready for importer integration</small></article>)}</div><div className="asset-import-note"><Upload size={18}/><span><strong>Supported formats planned</strong>GLB, GLTF, FBX, PNG, JPG, WAV and MP3. Actual file import and preview will be connected in the asset stage.</span></div></section>;

  return <section className="studio-page"><div className="eyebrow"><Film size={14}/> ANIMATION WORKSPACE</div><h1>{title}</h1><p className="studio-lead">This workspace will be connected to the shared scene, asset library and timeline.</p><div className="studio-feature-grid"><article><Cuboid/><strong>Scene setup</strong><span>Characters, objects and backgrounds</span></article><article><Play/><strong>Motion controls</strong><span>Animation clips and keyframes</span></article><article><Clapperboard/><strong>Preview & render</strong><span>Playback and video export pipeline</span></article></div></section>;
}
