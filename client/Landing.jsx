import React, {useState} from 'react';
import {ArrowRight, BarChart3, CalendarDays, Check, Clock3, FileText, FolderKanban, Layers3, Search, ShieldCheck, UsersRound} from 'lucide-react';

const features=[
 ['Plan and deliver','Projects, tasks, and milestones','Set a project owner, priority, budget, and due date. Break delivery into tasks and track each milestone alongside the work.',FolderKanban],
 ['Stay on schedule','Calendar and timeline','See task and project deadlines together. Use the calendar to check what’s due and the timeline to see when work overlaps.',CalendarDays],
 ['Share context','Team, discussions, and files','Invite teammates with expiring codes. Keep discussions and supporting documents attached to their project or task.',UsersRound],
 ['Measure effort','Time tracking and reports','Start a timer or enter time manually. Review tracked hours, overdue tasks, and project budgets, then export a filtered CSV.',Clock3],
 ['Find the right record','Search and filters','Search project and task records from the command shortcut. Narrow a list by status or priority, and choose how many rows to display.',Search],
 ['Control access','Workspace roles and admin tools','Assign workspace roles to control what teammates can change. Platform administrators can review account totals and suspend or restore access.',ShieldCheck],
];
const statuses=['To Do','In Progress','Completed'];
const samples=[
 {id:'NX-01',title:'Review the navigation',role:'Design',due:'Day 2',priority:'High',status:'To Do'},
 {id:'NX-02',title:'Build the project overview',role:'Development',due:'Day 4',priority:'Medium',status:'In Progress'},
 {id:'NX-03',title:'Agree on release scope',role:'Planning',due:'Day 1',priority:'Low',status:'Completed'},
];
const roles=[
 ['Workspace admin','Invites teammates, sets roles, and manages the workspace and its projects.'],
 ['Project manager','Creates projects, assigns tasks, manages milestones, and reviews delivery progress.'],
 ['Team member','Updates assigned tasks, contributes comments and files, and tracks time.'],
 ['Viewer','Reads authorized workspace records and progress.'],
];
const questions=[
 ['Can I try the board before signing up?','Yes. The homepage preview lets you move sample tasks. Those changes stay in the preview. Create a workspace when you’re ready to save real project records.'],
 ['How do invitations and permissions work?','A workspace admin generates an expiring code for a specific email address. The recipient signs in with that address and redeems the code to join with the assigned role.'],
 ['Can I download project information?','Yes. Reports can be filtered by project, member, and date range, then exported as CSV or printed and saved as PDF through your browser.'],
 ['Where does the application store records?','The local Express server stores records in PostgreSQL through PGlite. Workspace data lives in the configured local data directory and persists across restarts.'],
 ['Will demo payments charge me?','No. Demo Billing stores simulated outcomes in PKR and creates a downloadable mock invoice. It never asks for card details.'],
 ['Are invitation emails delivered automatically?','The workspace outbox stores unsent invitation drafts. An administrator can share the code directly or open a draft in their email app.'],
];

function Brand(){return <a className="brand" href="/"><img src="/nexora.svg" alt=""/><strong>NEXORA</strong></a>;}

function Preview(){
 const [tab,setTab]=useState('Board');
 const [tasks,setTasks]=useState(samples);
 const done=tasks.filter(task=>task.status==='Completed').length;
 const progress=Math.round(done/tasks.length*100);
 function move(id,status){setTasks(previous=>previous.map(task=>task.id===id?{...task,status}:task));}
 return <section className="preview nx-preview" id="preview" aria-label="Interactive workspace preview">
   <div className="preview-head"><div><p className="eyebrow">Interactive preview</p><h2>Website release</h2></div><span className="nx-sample">Sample workspace</span></div>
   <div className="tabs" aria-label="Preview views">{['Board','Schedule','Progress'].map(name=><button key={name} className={tab===name?'selected':''} aria-pressed={tab===name} onClick={()=>setTab(name)}>{name}</button>)}</div>
   {tab==='Board'&&<div className="nx-demo-board">{statuses.map(status=><section key={status} className="nx-demo-lane"><h3>{status} <span>{tasks.filter(task=>task.status===status).length}</span></h3>{tasks.filter(task=>task.status===status).map(task=><article key={task.id}><small>{task.id} · {task.role}</small><strong>{task.title}</strong><div className="nx-demo-meta"><span className={'chip '+task.priority.toLowerCase()}>{task.priority}</span><span>{task.due}</span></div><select aria-label={'Move '+task.title} value={task.status} onChange={event=>move(task.id,event.target.value)}>{statuses.map(option=><option key={option}>{option}</option>)}</select></article>)}</section>)}</div>}
   {tab==='Schedule'&&<div className="nx-schedule">{[...tasks].sort((a,b)=>a.due.localeCompare(b.due)).map(task=><div key={task.id}><span>{task.due}</span><strong>{task.title}</strong><small>{task.status}</small></div>)}</div>}
   {tab==='Progress'&&<div className="nx-progress"><BarChart3 size={26}/><strong>{progress}% complete</strong><meter min="0" max="100" value={progress} aria-label="Sample task completion"/><p>{done} of {tasks.length} tasks completed</p></div>}
   <div className="nx-preview-foot"><span aria-live="polite">{done} of {tasks.length} complete · {progress}%</span><button onClick={()=>{setTasks(samples);setTab('Board');}}>Reset preview</button></div>
 </section>;
}

export default function Landing({open}){
 return <div className="landing nx-landing">
   <a className="nx-skip" href="#main-content">Skip to content</a>
   <header><Brand/><nav aria-label="Homepage navigation"><a href="#features">Features</a><a href="#workflow">How it works</a><a href="#faq">FAQ</a></nav><button onClick={()=>open('login')}>Sign in</button></header>
   <main id="main-content">
     <section className="landing-hero nx-hero"><div><p className="eyebrow">Project management workspace</p><h1>From scattered tasks to <em>clear progress.</em></h1><p>Turn a project brief into assigned work, visible deadlines, and a shared record of what your team delivered.</p><div className="actions"><button className="primary" onClick={()=>open('register')}>Create a workspace <ArrowRight size={18}/></button><a className="button" href="#preview">Try the board</a></div></div><Preview/></section>
     <section className="landing-section nx-section" id="features"><div className="nx-intro"><p className="eyebrow">Workspace features</p><h2>Manage the project from brief to handover.</h2><p>Give the team a shared view of priorities, progress, and the files and decisions behind the work.</p></div><div className="feature-grid nx-features">{features.map(([label,title,copy,Icon])=><article key={title}><span className="nx-feature-icon"><Icon size={22}/></span><p className="eyebrow">{label}</p><h3>{title}</h3><p>{copy}</p></article>)}</div></section>
     <section className="landing-section nx-section nx-split" id="workflow"><div className="nx-intro"><p className="eyebrow">How it works</p><h2>A release plan your team can follow.</h2><p>Use a website release as a starting point. The same workflow fits an assignment, client project, or internal launch.</p></div><ol className="nx-flow">{[
       ['Set up the workspace','Create a workspace and invite teammates. Give each person the role they need.'],
       ['Plan the release','Create a project, set its deadline, and add milestones for review and handover.'],
       ['Track work as it changes','Assign tasks, move them across the board, discuss blockers, and log working time.'],
       ['Review and share progress','Use the dashboard for recent changes and upcoming deadlines. Export a filtered report for your next review.'],
     ].map(([title,copy])=><li key={title}><span><Check size={18}/></span><div><h3>{title}</h3><p>{copy}</p></div></li>)}</ol></section>
     <section className="landing-section nx-section nx-split"><div className="nx-intro"><p className="eyebrow">Team collaboration</p><h2>Give each teammate the right access.</h2><p>Workspace roles are checked by the server. An admin can invite new members or update existing roles as responsibilities change.</p></div><dl className="nx-roles">{roles.map(([role,description])=><div key={role}><dt>{role}</dt><dd>{description}</dd></div>)}</dl></section>
     <section className="landing-section nx-section nx-split"><div className="nx-intro"><p className="eyebrow">Progress and reporting</p><h2>See what’s done, due, and blocked.</h2><p>The signed-in dashboard uses real workspace records. Completion changes when tasks move, and logged time feeds the reports.</p></div><div className="nx-evidence">{[[BarChart3,'Delivery overview','Review task completion, overdue work, and upcoming deadlines.'],[Clock3,'Time records','Review logged time alongside project and member filters.'],[FileText,'Shareable reports','Export a CSV or print a filtered summary for a project review.']].map(([Icon,title,copy])=><article key={title}><Icon size={22}/><div><h3>{title}</h3><p>{copy}</p></div></article>)}</div></section>
     <section className="landing-section nx-section nx-split" id="faq"><div className="nx-intro"><p className="eyebrow">Frequently asked questions</p><h2>Before you start.</h2></div><div className="nx-faq">{questions.map(([q,a])=><details name="landing-faq" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></section>
     <section className="nx-cta"><Layers3 size={27}/><div><h2>Ready to plan your first project?</h2><p>Start with a workspace, a deadline, and the next task your team needs to finish.</p></div><button className="primary" onClick={()=>open('register')}>Create an account <ArrowRight size={18}/></button></section>
   </main>
   <footer><Brand/><span>Devixo Solutions · Task 04</span><a href="#main-content">Back to top</a></footer>
 </div>;
}
