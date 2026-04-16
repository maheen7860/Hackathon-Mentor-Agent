import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import confetti from 'canvas-confetti';
import { Play, Code, Layout, Users, Lightbulb, TrendingUp, Settings, ChevronRight, MessageSquare, Terminal, HelpCircle } from 'lucide-react';
import './index.css';

// Dynamically target local python server OR public Render Python server deployment
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000/api";

const PHASES = [
  { id: '1', name: "Profile Setup", icon: <Users size={18} /> },
  { id: '2', name: "Problem Analysis", icon: <TrendingUp size={18} /> },
  { id: '3', name: "Idea Generation", icon: <Lightbulb size={18} /> },
  { id: '4', name: "System Architecture", icon: <Layout size={18} /> },
  { id: '5', name: "Task Allocation", icon: <Settings size={18} /> },
  { id: '6', name: "Skill Gap & Learning", icon: <HelpCircle size={18} /> },
  { id: '7', name: "Coding Assistant", icon: <Code size={18} /> },
  { id: '8', name: "Deployment Guide", icon: <Terminal size={18} /> },
  { id: '9', name: "Pitch Strategy & Sim", icon: <Play size={18} /> }
];

const ArchiveViewer = ({ project, onClose }) => {
  return (
    <div className="glass-panel-main animate-fade-in" style={{ padding: '48px 56px', maxWidth: 1040, margin: '0 auto', zIndex: 10 }}>
       <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 40 }}>
         <h1 className="phase-heading" style={{ margin: 0, fontSize: 32 }}>🗄️ Archive: {project.theme || "Unnamed Project"}</h1>
         <button onClick={onClose} style={{ background: 'transparent', border: '1px solid rgba(239,68,68,0.5)', color: '#ef4444', padding: '10px 20px', borderRadius: 8, cursor: 'pointer', transition: 'all 0.2s', fontWeight: 600 }}>Return to Active Workspace</button>
       </div>
       
       <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 20, marginBottom: 32 }}>
         <div style={{ background: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)' }}>
           <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Team Size</div>
           <div style={{ fontSize: 24, fontWeight: 700, color: '#ef4444' }}>{project.team_size || 'N/A'}</div>
         </div>
         <div style={{ background: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)' }}>
           <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Experience</div>
           <div style={{ fontSize: 24, fontWeight: 700, color: '#ef4444' }}>{project.experience || 'N/A'}</div>
         </div>
         <div style={{ background: 'rgba(255,255,255,0.05)', padding: 20, borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)' }}>
           <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>Time Frame</div>
           <div style={{ fontSize: 24, fontWeight: 700, color: '#ef4444' }}>{project.time_available || 'N/A'}</div>
         </div>
       </div>

       {project.last_architecture && (
         <>
           <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 12, marginTop: 48, color: '#ef4444' }}>Architecture & Development</h3>
           <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{project.last_architecture}</ReactMarkdown></div>
         </>
       )}
       
       {project.last_tasks && (
         <>
           <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 12, marginTop: 48, color: '#ef4444' }}>Task Allocation</h3>
           <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{project.last_tasks}</ReactMarkdown></div>
         </>
       )}

       {project.last_strategy && (
         <>
           <h3 style={{ borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: 12, marginTop: 48, color: '#ef4444' }}>Pitch Strategy</h3>
           <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{project.last_strategy}</ReactMarkdown></div>
         </>
       )}
    </div>
  );
};

export default function App() {
  const [hasStarted, setHasStarted] = useState(false);
  const [currentPhase, setCurrentPhase] = useState('1');
  const [viewingArchive, setViewingArchive] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userData, setUserData] = useState({
    theme: '', skills: '', experience: 'Intermediate', team_size: 1, time_available: '48 hours'
  });
  
  // Custom states per phase
  const [chatPrompt, setChatPrompt] = useState("");
  const [codeQuery, setCodeQuery] = useState("");

  const activePhase = PHASES.find(p => p.id === currentPhase);

  // Initial Data Load
  useEffect(() => {
    fetch(`${API_BASE}/memory`)
      .then(res => res.json())
      .then(res => {
        if (res.data) setUserData(res.data);
      })
      .catch(e => console.log("Memory not ready yet", e));
  }, []);

  const saveMemory = async (data) => {
    const freshData = { ...userData, ...data };
    setUserData(freshData);
    await fetch(`${API_BASE}/memory`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(freshData)
    });
  };

  const handleProcess = async (step, context = {}) => {
    setLoading(true);
    try {
      const resp = await fetch(`${API_BASE}/process`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          process_step: step,
          profile_data: userData,
          context_data: context
        })
      });
      const data = await resp.json();
      return data.data;
    } catch (e) {
      console.error(e);
      alert("API Error: Ensure the Python FastAPI backend is running on port 8000!");
    } finally {
      setLoading(false);
    }
  };

  const archiveProject = async () => {
    // Preserve old archives, inject the current document into the log
    const archives = userData.archived_projects || [];
    const { archived_projects, ...currentProjectData } = userData;
    const newArchives = [...archives, currentProjectData];
    
    // Create highly pristine wiped session but KEEP archives
    const freshUserData = { archived_projects: newArchives, theme: '', skills: '', experience: 'Intermediate', team_size: 1, time_available: '48 hours' };
    
    await fetch(`${API_BASE}/memory`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(freshUserData)
    });
    
    setUserData(freshUserData);
    setViewingArchive(newArchives.length - 1); // Open the newly baked archive explicitly
    setCurrentPhase(null); // Deselect active phases
  };

  const submitProfile = () => {
    saveMemory({});
    setCurrentPhase('2'); // Auto-navigate to next phase
  };

  const generateIdeas = async () => {
    const res = await handleProcess("ideas");
    if(res) saveMemory({ last_ideas: res });
  };
  
  const generateProblem = async () => {
    const res = await handleProcess("problem_analysis");
    if(res) saveMemory({ last_analysis: res });
  };
  
  const generateArch = async () => {
    const res = await handleProcess("architecture", { selected_idea: userData.selected_idea });
    if(res) saveMemory({ last_architecture: res });
  };
  
  const generateTasks = async () => {
    const res = await handleProcess("tasks", { architecture: userData.last_architecture });
    if(res) saveMemory({ last_tasks: res });
  };
  
  const generateLearning = async () => {
    const res = await handleProcess("learning", { last_tasks: userData.last_tasks });
    if(res) saveMemory({ last_learning: res });
  };

  const handleCodeHelp = async () => {
    const res = await handleProcess("coding_help", { 
      architecture: userData.last_architecture,
      task: codeQuery
    });
    if(res) {
      const newHistory = [...(userData.code_history || []), { q: codeQuery, a: res }];
      saveMemory({ code_history: newHistory });
      setCodeQuery("");
    }
  };

  const generateDeployment = async () => {
    const res = await handleProcess("deployment", { architecture: userData.last_architecture });
    if(res) saveMemory({ last_deployment: res });
  };

  const generateStrategy = async () => {
    const res = await handleProcess("strategy", { 
      selected_idea: userData.selected_idea, 
      architecture: userData.last_architecture 
    });
    if(res) {
      saveMemory({ last_strategy: res });
      
      // Fire Massive Hackathon Success Confetti Burst
      confetti({
        particleCount: 250,
        spread: 180,
        origin: { y: 0.4 },
        colors: ['#ef4444', '#7f1d1d', '#ffffff', '#dc2626'],
        zIndex: 9999
      });
      
      // Secondary shockwave
      setTimeout(() => {
        confetti({
          particleCount: 150,
          spread: 140,
          origin: { y: 0.6 },
          colors: ['#ef4444', '#ffffff', '#050505'],
          zIndex: 9999
        });
      }, 600);
    }
  };

  const getChatHistory = () => userData[`chat_${currentPhase}`] || [];

  const sendChat = async () => {
    if(!chatPrompt) return;
    const history = getChatHistory();
    const newHistory = [...history, { role: "user", content: chatPrompt }];
    saveMemory({ [`chat_${currentPhase}`]: newHistory });
    setLoading(true);
    
    try {
      const resp = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phase_name: activePhase.name,
          context: JSON.stringify(userData),
          prompt: chatPrompt
        })
      });
      const data = await resp.json();
      saveMemory({ [`chat_${currentPhase}`]: [...newHistory, { role: "assistant", content: data.data }] });
      setChatPrompt("");
    } finally {
      setLoading(false);
    }
  };

  if (!hasStarted) {
    return (
      <div style={{ height: '100vh', width: '100vw', background: '#050505', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        
        {/* Animated 3D Grid Background Track */}
        <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, perspective: '1200px', overflow: 'hidden' }}>
          <div className="bg-grid"></div>
        </div>
        <div className="grid-fade"></div>

        {/* Massive Glowing Neon Orbs */}
        <div style={{ position: 'absolute', top: '15%', left: '10%', width: 500, height: 500, background: '#ef4444', opacity: 0.15, filter: 'blur(100px)', borderRadius: '50%', animation: 'pulseGlow 6s infinite alternate' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '15%', width: 600, height: 600, background: '#991b1b', opacity: 0.2, filter: 'blur(120px)', borderRadius: '50%', animation: 'pulseGlow 8s infinite alternate-reverse' }} />
        
        {/* Floating Abstract Feature Glass Cards */}
        <div className="floating-card" style={{ top: '10%', right: '5%', animation: 'float 7s ease-in-out infinite' }}>
           <div style={{ color: '#ef4444', marginBottom: 16 }}><Layout size={28}/></div>
           <h3>Neural Architecture</h3>
           <p>Auto-generating scalable system designs tailored explicitly for your specific tech stack.</p>
        </div>
        <div className="floating-card" style={{ bottom: '15%', left: '5%', animation: 'floatReverse 8s ease-in-out infinite' }}>
           <div style={{ color: '#ef4444', marginBottom: 16 }}><Code size={28}/></div>
           <h3>Agentic Copilot</h3>
           <p>Intelligent pair-programming assistants writing complex components instantly.</p>
        </div>
        <div className="floating-card" style={{ bottom: '15%', right: '15%', animation: 'float 9s ease-in-out infinite' }}>
           <div style={{ color: '#ef4444', marginBottom: 16 }}><TrendingUp size={28}/></div>
           <h3>Pitch Strategist</h3>
           <p>Simulating ruthless judge QA to battle-test your presentation globally.</p>
        </div>

        {/* Central Hero Staggered Block */}
        <div style={{ position: 'relative', zIndex: 10, textAlign: 'center', maxWidth: 900, padding: '0 24px' }}>
          
          <div className="feature-badge">
            <span style={{ display: 'inline-block', width: 8, height: 8, borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 10px #ef4444' }}></span>
            Hackathon Intelligence System v2.0
          </div>

          <h1 className="hero-title" style={{ marginTop: 32, marginBottom: 24 }}>
            Build The Future.<br/>
            <span style={{ color: '#ef4444', textShadow: '0 0 50px rgba(239,68,68,0.5)' }}>At Lightspeed.</span>
          </h1>
          
          <p style={{ fontSize: 22, color: '#a3a3a3', marginBottom: 48, lineHeight: 1.6, maxWidth: 650, margin: '0 auto 48px auto', animation: 'slideUpFade 0.8s ease-out forwards', animationDelay: '0.4s', opacity: 0 }}>
            Stop wasting hours planning. Let a fleet of specialized AI sub-agents automatically blueprint, allocate, and code your entire project instantly.
          </p>
          
          <div style={{ animation: 'slideUpFade 0.8s ease-out forwards', animationDelay: '0.6s', opacity: 0 }}>
            <button 
              className="btn-primary" 
              style={{ fontSize: 18, padding: '20px 56px', borderRadius: 40, boxShadow: '0 12px 40px rgba(239, 68, 68, 0.4)', textTransform: 'uppercase', letterSpacing: 1.5, fontWeight: 700 }}
              onClick={() => setHasStarted(true)}
            >
              Initialize Workspace
            </button>
          </div>
        </div>

      </div>
    );
  }

  return (
    <div className="app-container animate-fade-in">
      {/* Sidebar */}
      <div className="sidebar">
        <div style={{ marginBottom: 32, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ background: 'var(--accent-gradient)', padding: '8px 12px', borderRadius: 8 }}>🚀</div>
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Mentor AI</h2>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {PHASES.map((p) => (
            <div 
              key={p.id}
              onClick={() => { setCurrentPhase(p.id); setViewingArchive(null); }}
              style={{
                padding: '14px 20px',
                borderRadius: 12,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 14,
                background: currentPhase === p.id ? 'rgba(239,68,68,0.15)' : 'transparent',
                border: currentPhase === p.id ? '1px solid rgba(239,68,68,0.4)' : '1px solid transparent',
                color: currentPhase === p.id ? '#fff' : 'var(--text-muted)',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                boxShadow: currentPhase === p.id ? 'inset 0 0 20px rgba(239,68,68,0.1), 0 8px 16px rgba(0,0,0,0.4)' : 'none',
                transform: currentPhase === p.id ? 'translateX(4px)' : 'none'
              }}
            >
              <div style={{ color: currentPhase === p.id ? '#ef4444' : 'inherit' }}>{p.icon}</div>
              <span style={{ fontSize: 15, fontWeight: currentPhase === p.id ? 600 : 500 }}>{p.name}</span>
              {currentPhase === p.id && <div style={{ marginLeft: 'auto', width: 6, height: 6, borderRadius: '50%', background: '#ef4444', boxShadow: '0 0 10px #ef4444' }}/>}
            </div>
          ))}
        </div>
        
        {/* Project History Sidebar Block */}
        <div style={{ marginTop: 32, paddingTop: 32, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <h3 style={{ fontSize: 13, textTransform: 'uppercase', letterSpacing: 1.5, color: 'rgba(255,255,255,0.4)', marginBottom: 16, paddingLeft: 12, display: 'flex', alignItems: 'center' }}>
            🗄️ Archive History
          </h3>
          {(userData.archived_projects || []).map((proj, idx) => (
             <div 
               key={`ar-${idx}`}
               onClick={() => { setViewingArchive(idx); setCurrentPhase(null); }}
               style={{
                 padding: '10px 16px',
                 borderRadius: 8,
                 cursor: 'pointer',
                 fontSize: 14,
                 color: viewingArchive === idx ? '#fff' : 'var(--text-muted)',
                 background: viewingArchive === idx ? 'rgba(239,68,68,0.1)' : 'transparent',
                 border: viewingArchive === idx ? '1px solid rgba(239,68,68,0.3)' : '1px solid transparent',
                 marginBottom: 8,
                 transition: 'all 0.2s',
                 boxShadow: viewingArchive === idx ? '0 4px 12px rgba(239,68,68,0.1)' : 'none'
               }}
             >
               📄 {proj.theme || `Project ${idx + 1}`}
             </div>
          ))}
          {(!userData.archived_projects || userData.archived_projects.length === 0) && (
             <div style={{ paddingLeft: 12, fontSize: 13, color: 'rgba(255,255,255,0.2)', fontStyle: 'italic' }}>
               No completed projects yet
             </div>
          )}
        </div>
      </div>

      {/* Main Content Dashboard */}
      <div className="main-content" style={{ position: 'relative' }}>
        {/* Faint Tracking Grid Backdrop extended into the main dashboard seamlessly */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', zIndex: -1, opacity: 0.15, pointerEvents: 'none' }}><div className="bg-grid"></div></div>
        
        {viewingArchive !== null ? (
            <ArchiveViewer 
               project={userData.archived_projects[viewingArchive]} 
               onClose={() => { setViewingArchive(null); setCurrentPhase('1'); }} 
            />
        ) : (
          <div key={currentPhase} className="glass-panel-main animate-fade-in" style={{ padding: '48px 56px', maxWidth: 1040, margin: '0 auto', zIndex: 10 }}>
            {activePhase && <h1 className="phase-heading" style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 32, marginBottom: 40 }}>
               <span style={{ padding: '8px 16px', background: 'rgba(239,68,68,0.1)', borderRadius: 12, border: '1px solid rgba(239,68,68,0.3)', color: '#ef4444' }}>{activePhase.id}</span> 
               {activePhase.name}
            </h1>}
          
          {currentPhase === '1' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
               <div>
                 <label style={{ fontSize: 13, color: 'var(--text-muted)' }}>Hackathon Theme</label>
                 <input className="input-field" value={userData.theme} onChange={e => setUserData({...userData, theme: e.target.value})} placeholder="e.g. AI for Education" />
               </div>
               <div>
                 <label style={{ fontSize: 13, color: 'var(--text-muted)' }}>Team Skills</label>
                 <input className="input-field" value={userData.skills} onChange={e => setUserData({...userData, skills: e.target.value})} placeholder="e.g. React, Python, UI/UX" />
               </div>
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
                 <div>
                   <label style={{ fontSize: 13, color: 'var(--text-muted)' }}>Experience Level</label>
                   <select className="input-field" value={userData.experience} onChange={e => setUserData({...userData, experience: e.target.value})}>
                     <option>Beginner</option>
                     <option>Intermediate</option>
                     <option>Advanced</option>
                   </select>
                 </div>
                 <div>
                   <label style={{ fontSize: 13, color: 'var(--text-muted)' }}>Team Size</label>
                   <input type="number" className="input-field" value={userData.team_size} onChange={e => setUserData({...userData, team_size: parseInt(e.target.value)})} />
                 </div>
               </div>
               <button className="btn-primary" onClick={submitProfile} style={{ marginTop: 24, alignSelf: 'flex-start' }}>Save Profile</button>
            </div>
          )}

          {currentPhase === '2' && (
            <div>
              <button disabled={loading} className="btn-primary" onClick={generateProblem}>
                {loading ? <div className="loader"/> : "Analyze Problem Statement"}
              </button>
              {userData.last_analysis && <div className="markdown-body" style={{ marginTop: 32 }}><ReactMarkdown remarkPlugins={[remarkGfm]}>{userData.last_analysis}</ReactMarkdown></div>}
            </div>
          )}

          {currentPhase === '3' && (
            <div>
              <button disabled={loading} className="btn-primary" onClick={generateIdeas}>
                {loading ? <div className="loader"/> : "Brainstorm Ideas"}
              </button>
              {userData.last_ideas && (
                <div style={{ marginTop: 32 }}>
                  <div className="markdown-body">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>{userData.last_ideas}</ReactMarkdown>
                  </div>
                  <div style={{ marginTop: 40, padding: 24, background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: 12 }}>
                    <h4 style={{ marginBottom: 16 }}>Target your favorite idea to lock it in:</h4>
                    <textarea className="input-field" rows={3} value={userData.selected_idea || ''} onChange={e => setUserData({...userData, selected_idea: e.target.value})} placeholder="Extracted Idea goes here..." />
                    <button className="btn-primary" onClick={() => { saveMemory({}); setCurrentPhase('4'); }} style={{marginTop: 16}}>Lock In Request & Continue</button>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentPhase === '4' && (
            <div>
              <button disabled={loading} className="btn-primary" onClick={generateArch}>
                {loading ? <div className="loader"/> : "Design System Architecture"}
              </button>
              {userData.last_architecture && <div className="markdown-body" style={{ marginTop: 32 }}><ReactMarkdown remarkPlugins={[remarkGfm]}>{userData.last_architecture}</ReactMarkdown></div>}
            </div>
          )}
          
          {currentPhase === '5' && (
            <div>
              <button disabled={loading} className="btn-primary" onClick={generateTasks}>
                {loading ? <div className="loader"/> : "Allocate Tasks Dynamically"}
              </button>
              {userData.last_tasks && <div className="markdown-body" style={{ marginTop: 32 }}><ReactMarkdown remarkPlugins={[remarkGfm]}>{userData.last_tasks}</ReactMarkdown></div>}
            </div>
          )}

          {currentPhase === '6' && (
            <div>
              <button disabled={loading} className="btn-primary" onClick={generateLearning}>
                 {loading ? <div className="loader"/> : "Identify Gaps & Get Tutorials"}
              </button>
              {userData.last_learning && <div className="markdown-body" style={{ marginTop: 32 }}><ReactMarkdown remarkPlugins={[remarkGfm]}>{userData.last_learning}</ReactMarkdown></div>}
            </div>
          )}

          {currentPhase === '7' && (
            <div>
               <div style={{ display: 'flex', gap: 12 }}>
                 <input className="input-field" value={codeQuery} onChange={e => setCodeQuery(e.target.value)} placeholder="e.g. How do I build the Auth module?" style={{ marginTop: 0 }} />
                 <button disabled={loading} className="btn-primary" onClick={handleCodeHelp}>
                   {loading ? <div className="loader"/> : "Ask Code Assistant"}
                 </button>
               </div>
               {userData.code_history?.slice().reverse().map((h, i) => (
                 <div key={i} style={{ marginTop: 32, padding: '24px 32px', background: 'rgba(0,0,0,0.3)', borderLeft: '4px solid var(--accent-primary)', borderRadius: 8 }}>
                    <strong style={{ fontSize: 16, display: 'block', marginBottom: 16, color: '#fff' }}>Q: {h.q}</strong>
                    <div className="markdown-body"><ReactMarkdown remarkPlugins={[remarkGfm]}>{h.a}</ReactMarkdown></div>
                 </div>
               ))}
            </div>
          )}

          {currentPhase === '8' && (
            <div>
              <button disabled={loading} className="btn-primary" onClick={generateDeployment}>
                {loading ? <div className="loader"/> : "Construct Deployment Guide"}
              </button>
              {userData.last_deployment && <div className="markdown-body" style={{ marginTop: 32 }}><ReactMarkdown remarkPlugins={[remarkGfm]}>{userData.last_deployment}</ReactMarkdown></div>}
            </div>
          )}

          {currentPhase === '9' && (
            <div>
              <div style={{ display: 'flex', gap: 16 }}>
                <button disabled={loading} className="btn-primary" onClick={generateStrategy} style={{ padding: '16px 32px', fontSize: 16 }}>
                  {loading ? <div className="loader"/> : "Draft Pitch & Trigger Finale! 🎉"}
                </button>
                {userData.last_strategy && (
                  <button onClick={archiveProject} className="btn-primary" style={{ padding: '16px 32px', fontSize: 16, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.2)', boxShadow: 'none' }}>
                     🗄️ Archive Project & Restart
                  </button>
                )}
              </div>
              {userData.last_strategy && <div className="markdown-body" style={{ marginTop: 32 }}><ReactMarkdown remarkPlugins={[remarkGfm]}>{userData.last_strategy}</ReactMarkdown></div>}
            </div>
          )}
          
          {/* Unified Next Phase */}
          {(currentPhase && currentPhase !== '9') && (
             <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 40, borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 24 }}>
               <button className="btn-primary" style={{ boxShadow: '0 4px 12px rgba(239,68,68,0.2)' }} onClick={() => setCurrentPhase(String(parseInt(currentPhase)+1))}>
                 Next Phase <ChevronRight size={18} style={{ marginLeft: 4 }}/>
               </button>
             </div>
          )}

          {/* Phase Chatbot */}
          <div style={{ marginTop: 80, borderTop: '1px solid var(--glass-border)', paddingTop: 40 }}>
            <h3 style={{ display: 'flex', alignItems:'center', gap: 12, marginBottom: 24, fontSize: 18 }}><MessageSquare size={20}/> Ask a Doubt ({activePhase.name})</h3>
            
            <div style={{ maxHeight: 350, overflowY: 'auto', marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 16, paddingRight: 8 }}>
               {getChatHistory().map((m, i) => (
                 <div key={i} style={{ 
                   padding: '12px 16px', 
                   borderRadius: 12, 
                   background: m.role==='user' ? 'rgba(239,68,68,0.15)' : 'rgba(255,255,255,0.05)', 
                   border: m.role==='user' ? '1px solid rgba(239,68,68,0.3)' : '1px solid var(--glass-border)',
                   alignSelf: m.role==='user' ? 'flex-end' : 'flex-start', 
                   maxWidth: '85%' 
                 }}>
                   <span style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, display: 'block' }}>
                     {m.role === 'user' ? 'You' : 'AI Mentor'}
                   </span>
                   <div className="markdown-body" style={{ fontSize: 14 }}>
                     <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                   </div>
                 </div>
               ))}
            </div>
            
            <div style={{ display: 'flex', gap: 12 }}>
              <input 
                className="input-field" 
                value={chatPrompt} 
                onChange={e=>setChatPrompt(e.target.value)} 
                onKeyDown={e=>e.key==='Enter'&&sendChat()} 
                placeholder="Ask for clarification or deeper insights..." 
                style={{ marginTop: 0 }} 
              />
              <button className="btn-primary" onClick={sendChat} disabled={loading}>
                {loading ? <div className="loader"/> : "Send"}
              </button>
            </div>
          </div>

        </div>
        )}
      </div>
    </div>
  );
}
