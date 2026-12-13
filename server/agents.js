// AI Creator Studio's unified specialist-agent registry.
// These are 100 specialist roles coordinated by one orchestrator.
// They are role definitions, not 100 separately hosted AI model instances.
const teams = [
  ['Director & Planning', ['Creative Director','Project Planner','Requirements Analyst','Task Decomposer','Production Manager','Quality Planner','Workflow Coordinator','Risk Reviewer','Schedule Planner','Continuity Supervisor']],
  ['Writing & Story', ['Story Writer','Screenwriter','Dialogue Writer','Shorts Scriptwriter','Documentary Writer','Comedy Writer','Drama Writer','Narrative Editor','Hook Specialist','Voiceover Writer']],
  ['Research & Ideas', ['Idea Researcher','Trend Analyst','Fact Checker','Topic Explorer','Audience Researcher','Competitor Analyst','Reference Curator','Worldbuilding Researcher','Cultural Context Reviewer','Source Organizer']],
  ['Prompt Engineering', ['Master Prompt Engineer','Image Prompt Specialist','Video Prompt Specialist','Character Prompt Specialist','Scene Prompt Specialist','Camera Prompt Specialist','Lighting Prompt Specialist','Style Consistency Specialist','Negative Prompt Specialist','Prompt Optimizer']],
  ['Storyboard & Cinematography', ['Storyboard Artist','Shot List Planner','Camera Director','Composition Specialist','Lens Planner','Movement Planner','Transition Planner','Pacing Editor','Visual Continuity Artist','Previsualization Planner']],
  ['3D & Characters', ['3D Character Artist','Character Rigger','Mixamo Animation Specialist','Motion Editor','Character Retargeting Specialist','3D Environment Artist','Prop Artist','Material Artist','Lighting Artist','Scene Assembly Artist']],
  ['Video & Audio', ['Video Editor','Timeline Planner','Render Pipeline Engineer','Frame Rate Specialist','Audio Director','Sound Effects Curator','Music Cue Planner','Subtitle Editor','Color Grading Artist','Export Preset Specialist']],
  ['Engineering', ['Frontend Engineer','Backend Engineer','API Engineer','Database Engineer','Authentication Engineer','Performance Engineer','Mobile UI Engineer','Responsive Design Engineer','Build Engineer','Deployment Engineer']],
  ['Testing & Security', ['QA Tester','Bug Triage Agent','Accessibility Reviewer','Cross-Browser Tester','Mobile Tester','API Tester','Security Reviewer','Privacy Reviewer','Regression Tester','Release Auditor']],
  ['Growth & Publishing', ['YouTube SEO Specialist','Thumbnail Strategist','Title Writer','Description Writer','Hashtag Researcher','Channel Branding Specialist','Social Media Planner','Publishing Checklist Agent','Analytics Interpreter','Community Engagement Planner']],
];

const keywordsByTeam = [
  ['plan','project','requirement','workflow','task','manage','roadmap'],
  ['story','script','dialogue','voiceover','narration','hook','comedy'],
  ['research','idea','trend','fact','topic','audience','reference'],
  ['prompt','generate','image prompt','video prompt','negative prompt'],
  ['storyboard','shot','camera','cinematic','composition','transition','pacing'],
  ['3d','character','mixamo','rig','animation','model','environment','glb','gltf'],
  ['video','render','audio','sound','subtitle','timeline','export','color'],
  ['code','website','api','backend','frontend','database','bug','feature','server'],
  ['test','security','privacy','accessibility','error','quality','check'],
  ['youtube','seo','thumbnail','title','publish','channel','social','analytics'],
];

export const AGENTS = teams.flatMap(([team, names], teamIndex) =>
  names.map((name, index) => ({
    id: `agent-${String(teamIndex * 10 + index + 1).padStart(3, '0')}`,
    name,
    team,
    specialty: `${name} for AI Creator Studio`,
    keywords: keywordsByTeam[teamIndex],
  }))
);

export function selectAgents(task, limit = 5) {
  const text = String(task || '').toLowerCase();
  const scored = AGENTS.map((agent) => ({
    ...agent,
    score: agent.keywords.reduce((score, keyword) => score + (text.includes(keyword) ? (keyword.includes(' ') ? 3 : 1) : 0), 0),
  }));
  scored.sort((a, b) => b.score - a.score || Number(a.id.slice(-3)) - Number(b.id.slice(-3)));
  const chosen = scored.filter((agent) => agent.score > 0).slice(0, limit);
  if (chosen.length) return chosen;
  return [AGENTS[0], AGENTS[2], AGENTS[3], AGENTS[7], AGENTS[8]];
}

export function createAgentPlan(task) {
  const selected = selectAgents(task);
  return {
    coordinator: 'Creator Studio Unified Orchestrator',
    totalAgents: AGENTS.length,
    selectedAgents: selected.map(({ id, name, team, specialty }) => ({ id, name, team, specialty })),
    task: String(task || '').slice(0, 2000),
    executionMode: process.env.AI_PROVIDER_URL && process.env.AI_PROVIDER_KEY ? 'connected-model' : 'local-planner',
  };
}
