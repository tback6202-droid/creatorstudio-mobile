import { useEffect, useRef, useState } from 'react';
import { Bot, Send, Sparkles, User, Trash2, AlertCircle } from 'lucide-react';

type Message = { role: 'user' | 'assistant'; content: string; id: string };
const STORAGE_KEY = 'creator-studio-assistant-chat';
const API_URL = '/api/assistant';

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>(() => {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]') as Message[]; } catch { return []; }
  });
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [agentStatus, setAgentStatus] = useState('Connecting to agent team…');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); }, [messages]);
  useEffect(() => { fetch('/api/health').then(r => r.json()).then(data => setAgentStatus(`${data.agents || 100} specialist roles · one orchestrator · ${data.mode === 'connected-model' ? 'AI model connected' : 'local planner mode'}`)).catch(() => setAgentStatus('Agent team status unavailable until API starts.')); }, []);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, busy]);

  async function sendMessage(text = input) {
    const prompt = text.trim();
    if (!prompt || busy) return;
    const userMessage: Message = { role: 'user', content: prompt, id: crypto.randomUUID() };
    const next = [...messages, userMessage];
    setMessages(next); setInput(''); setError('');
    setBusy(true);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: next.map(({ role, content }) => ({ role, content })) })
      });
      if (!response.ok) throw new Error(`Server error (${response.status})`);
      const data = await response.json() as { reply?: string; message?: string };
      const reply = data.reply || data.message;
      if (!reply) throw new Error('Assistant response format is invalid.');
      setMessages(current => [...current, { role: 'assistant', content: reply, id: crypto.randomUUID() }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Assistant request failed.');
    } finally { setBusy(false); }
  }

  return <section className="assistant-page">
    <div className="eyebrow"><Sparkles size={14}/> CREATOR AI</div>
    <div className="assistant-heading"><div><h1>AI Assistant</h1><p>Plan videos, write scripts, improve prompts and organise creative projects.</p><small className="agent-team-status">{agentStatus}</small></div><button className="assistant-clear" onClick={() => { setMessages([]); setError(''); }}><Trash2 size={15}/> Clear chat</button></div>
    <div className="assistant-chat">
      {messages.length === 0 ? <div className="assistant-welcome"><div className="assistant-orb"><Bot size={31}/></div><h2>What are we creating today?</h2><p>Start with an idea. Your assistant can help shape it into a creative plan.</p><div className="assistant-suggestions">{['Write a 60-second YouTube Shorts script','Create a cinematic video prompt','Make a 5-scene storyboard'].map(s => <button key={s} onClick={() => sendMessage(s)}>{s}</button>)}</div></div> :
        <div className="assistant-messages">{messages.map(m => <article className={m.role === 'user' ? 'assistant-message user-message' : 'assistant-message'} key={m.id}><div className="message-avatar">{m.role === 'user' ? <User size={16}/> : <Bot size={16}/>}</div><p>{m.content}</p></article>)}</div>}
      {busy && <div className="assistant-loading"><span/> Assistant is thinking…</div>}
      {error && <div className="assistant-error"><AlertCircle size={16}/><span>{error}</span></div>}
      <div ref={endRef}/>
      <form className="assistant-composer" onSubmit={e => { e.preventDefault(); void sendMessage(); }}><textarea value={input} onChange={e => setInput(e.target.value)} placeholder="Tell your assistant what you want to create…" rows={2} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); void sendMessage(); } }}/><button type="submit" disabled={!input.trim() || busy} aria-label="Send message"><Send size={18}/></button></form>
      <p className="assistant-footnote">100 specialist role definitions work under one orchestrator. Real generative replies require a model configured securely on the server; roles are not 100 separate model instances.</p>
    </div>
  </section>;
}
