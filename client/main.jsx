import React,{useEffect,useState,useRef} from 'react';
import {createRoot} from 'react-dom/client';
import {LayoutDashboard,FolderKanban,CheckSquare,CalendarDays,GanttChart,Flag,Users,MessageSquare,Files,Clock,BarChart3,Bell,Star,Archive,Trash2,Settings,Shield,Wallet,Search,Plus,ChevronDown,ArrowUpRight,Menu,X,Sun,Moon,LogOut,ArrowRight,Eye,EyeOff} from 'lucide-react';
import {api,date,today,states,priorities,initials,dataUrl} from './api.js';
import {Form,defaults,recordFields} from './Forms.jsx';
import Landing from './Landing.jsx';
import './style.css';

const navigation=[
 ['Dashboard',LayoutDashboard],['My Tasks',CheckSquare],['Projects',FolderKanban],['Kanban Board',FolderKanban],['Calendar',CalendarDays],['Timeline',GanttChart],['Milestones',Flag],['Team',Users],['Messages',MessageSquare],['Files',Files],['Time Tracker',Clock],['Reports',BarChart3],['Notifications',Bell],['Favorites',Star],['Archive',Archive],['Trash',Trash2],['Demo Billing',Wallet],['Settings',Settings],['Admin Panel',Shield]
];
const tabKind={'My Tasks':'task',Projects:'project',Milestones:'milestone',Messages:'comment',Files:'file','Time Tracker':'time','Demo Billing':'payment'};
const slug=name=>name.toLowerCase().replaceAll(' ','-');
const getTab=()=>navigation.find(([name])=>slug(name)===location.hash.slice(1))?.[0]||'Dashboard';
const go=name=>{location.hash=slug(name);};
const Brand=()=> <a className="brand" href="/"><img src="/nexora.svg" alt=""/><strong>NEXORA</strong></a>;
const Empty=({title='Nothing here yet',text='New records in this workspace will appear here.',children})=><div className="empty"><span className="empty-mark"><FolderKanban size={24}/></span><h3>{title}</h3><p>{text}</p>{children}</div>;
const Chip=({value})=><span className={'chip '+slug(String(value))}>{value}</span>;
function Modal({title,close,children}){
 const ref=useRef(null);
 useEffect(()=>{ref.current.showModal();},[]);
 return <dialog ref={ref} onCancel={e=>{e.preventDefault();close();}}><div className="modal-head"><h2>{title}</h2><button className="icon" aria-label="Close" onClick={close}><X size={20}/></button></div>{children}</dialog>;
}

function Auth({mode,setMode,done}){
 const [visible,setVisible]=useState(false),[strength,score]=useState('');
 const register=mode==='register',forgot=mode==='forgot',reset=mode==='reset';
 const fields=register?[['name','Full name'],['email','Email','email'],['password','Password',visible?'text':'secret'],['confirm','Confirm password','secret']]:forgot?[['email','Email','email']]:reset?[['code','Recovery code'],['password','New password',visible?'text':'secret']]:[['email','Email','email'],['password','Password',visible?'text':'secret'],['remember','Remember me','checkbox']];
 return <main className="auth"><div className="auth-brand"><Brand/><h1>Make work <em>visible.</em></h1><p>A shared space for planning, collaboration, and delivery.</p></div><section><div className="auth-box"><h1>{register?'Create an account':forgot?'Recover your account':reset?'Set a new password':'Sign in to NEXORA'}</h1><div onInput={e=>{if(e.target.closest('label')?.textContent==='Password')score(e.target.value);}}><Form key={mode} fields={fields} label={register?'Create account':forgot?'Check recovery options':reset?'Reset password':'Sign in'} onSave={async values=>{
   const result=await api('/auth/'+mode,'POST',values);
   if(forgot)throw Error(result.message);
   if(reset){setMode('login');return;}done(result);
 }}/></div>{!forgot&&<button className="text-button" onClick={()=>setVisible(!visible)}>{visible?<EyeOff size={16}/>:<Eye size={16}/>} {visible?'Hide':'Show'} password</button>}{register&&<p>Password strength: {strength.length>=14&&/\d/.test(strength)?'Strong':strength.length>=10&&/\d/.test(strength)?'Meets length and number checks':'Use 10+ characters, a letter and a number'}</p>}<div className="auth-links"><button onClick={()=>setMode(register?'login':'register')}>{register?'Sign in':'Create an account'}</button><button onClick={()=>setMode('forgot')}>Forgot password</button><button onClick={()=>setMode('reset')}>Use recovery code</button><button onClick={()=>setMode('')}>Back to home</button></div></div></section></main>;
}
function Dashboard({data,user,members,create,open}){
 const [range,setRange]=useState('all'),[custom,setCustom]=useState({from:'',to:''});
 const from=range==='today'?today():range==='month'?today().slice(0,7)+'-01':range==='custom'?custom.from:range==='all'?'':new Date(Date.now()-(Number(range)-1)*86400000).toISOString().slice(0,10);
 const filtered=data.records.filter(r=>(!from||r.created.slice(0,10)>=from)&&(range!=='custom'||!custom.to||r.created.slice(0,10)<=custom.to));
 const projects=filtered.filter(r=>r.kind==='project'),tasks=filtered.filter(r=>r.kind==='task'),completed=tasks.filter(r=>r.body.status==='Completed'),overdue=tasks.filter(r=>r.body.due&&r.body.due<today()&&r.body.status!=='Completed');
 const hours=filtered.filter(r=>r.kind==='time').reduce((sum,r)=>sum+r.body.minutes,0)/60;
 const upcoming=tasks.filter(r=>r.body.due&&r.body.status!=='Completed').sort((a,b)=>a.body.due.localeCompare(b.body.due)).slice(0,5);
 const progress=tasks.length?Math.round(100*completed.length/tasks.length):0;
 return <><div className="page-head"><div><p className="eyebrow">{new Date().toLocaleDateString('en',{weekday:'long',month:'long',day:'numeric'})}</p><h1>Welcome, {user.name.split(' ')[0]}.</h1><p>Keep your projects, priorities, and deadlines in view.</p></div><div className="actions"><select aria-label="Date range" value={range} onChange={e=>setRange(e.target.value)}>{[['all','All time'],['today','Today'],['7','Last 7 days'],['30','Last 30 days'],['month','This month'],['custom','Custom range']].map(([v,l])=><option value={v} key={v}>{l}</option>)}</select>{create&&<button className="primary" onClick={create}><Plus size={17}/> New project</button>}</div></div>
 {range==='custom'&&<div className="actions"><label>From <input type="date" value={custom.from} onChange={e=>setCustom({...custom,from:e.target.value})}/></label><label>To <input type="date" value={custom.to} onChange={e=>setCustom({...custom,to:e.target.value})}/></label></div>}
 <div className="stat-grid">{[[projects.length,'Total projects',projects.filter(r=>r.body.status==='Active').length+' active'],[tasks.length,'Total tasks',tasks.length-completed.length+' pending'],[completed.length,'Completed tasks',progress+'% completion'],[overdue.length,'Overdue tasks',tasks.filter(r=>['High','Urgent'].includes(r.body.priority)).length+' high or urgent'],[members.length,'Team members','Workspace access'],[hours.toFixed(1),'Tracked hours','Logged work']].map(([value,label,hint])=><article className="stat" key={label}><p>{label}</p><strong>{value}</strong><small>{hint}</small></article>)}</div>
 <div className="dashboard-grid"><section className="panel"><h2>Task status</h2><div className="bars">{states.map(name=>{const count=tasks.filter(r=>r.body.status===name).length;return <div key={name}><span>{name}</span><meter min="0" max={Math.max(tasks.length,1)} value={count} aria-label={name}/><strong>{count}</strong></div>;})}</div></section><section className="panel forest"><h2>Overall completion</h2><div className="ring" style={{'--value':progress+'%'}}><strong>{progress}%</strong></div><p>{completed.length} of {tasks.length} tasks completed</p></section><section className="panel"><h2>Upcoming deadlines</h2>{upcoming.length?upcoming.map(task=><button className="record-row" key={task.id} onClick={()=>open(task)}><span>{task.body.title}</span><Chip value={date(task.body.due)}/></button>):<Empty text="Schedule a task to see it here."/>}</section><section className="panel"><h2>Recent activity</h2>{data.activity.length?data.activity.slice(0,6).map(item=><p className="activity" key={item.id}>{item.description}<small>{item.name} · {date(item.created)}</small></p>):<Empty text="Workspace changes appear here."/>}</section></div></>;
}
function Card({record,open,members}){
 let b=record.body;return <button className="work-card" onClick={()=>open(record)}><small>{record.id.slice(0,8).toUpperCase()}</small><strong>{b.title}</strong><div className="actions">{b.priority&&<Chip value={b.priority}/>}<span>{date(b.due)}</span>{b.assignee&&<span className="avatar" title={members.find(m=>m.id===b.assignee)?.name}>{initials(members.find(m=>m.id===b.assignee)?.name||'?')}</span>}</div>{b.checklist?.length>0&&<small>{b.checklist.filter(x=>x.done).length}/{b.checklist.length} checklist items</small>}</button>;
}
function Calendar({records,open,timeline}){
 const [offset,set]=useState(0),[view,setView]=useState('month');
 const d=new Date(), month=new Date(d.getFullYear(),d.getMonth()+offset,1), days=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
 const dateAt=i=>month.getFullYear()+'-'+String(month.getMonth()+1).padStart(2,'0')+'-'+String(i).padStart(2,'0');
 const events=records.filter(r=>r.body.due&&['task','project','milestone'].includes(r.kind));
 const timelineRows=events.filter(r=>r.body.due.slice(0,7)===dateAt(1).slice(0,7));
 const rangeDays=view==='day'?[offset?1:d.getDate()]:view==='week'?Array.from({length:Math.min(7,days)},(_,i)=>i+1):Array.from({length:days},(_,i)=>i+1);
 return <section className="panel"><div className="page-head"><h2>{month.toLocaleDateString('en',{month:'long',year:'numeric'})}</h2><div className="actions"><button onClick={()=>set(offset-1)}>Previous</button><button onClick={()=>set(0)}>Today</button><button onClick={()=>set(offset+1)}>Next</button>{!timeline&&<select aria-label="Calendar view" value={view} onChange={e=>setView(e.target.value)}><option value="month">Month</option><option value="week">First week</option><option value="day">Day agenda</option></select>}</div></div>{timeline?<div className="timeline">{timelineRows.length?timelineRows.map(r=>{const end=Number(r.body.due.slice(-2));const start=r.body.start?.slice(0,7)===dateAt(1).slice(0,7)?Number(r.body.start.slice(-2)):1;return <div key={r.id}><button onClick={()=>open(r)}>{r.body.title}</button><div className="track"><span style={{left:(start-1)/days*100+'%',width:Math.max(3,(end-start+1)/days*100)+'%'}}/></div><small>{date(r.body.due)}</small></div>;}):<Empty text="No deadlines in this month."/>}</div>:<div className={'calendar '+(view==='day'?'single':'')}>{view==='month'&&Array.from({length:month.getDay()},(_,i)=><div className="calendar-blank" key={'blank'+i}/>)}{rangeDays.map(i=><div key={i} className={dateAt(i)===today()?'today':''}><strong>{i}</strong>{events.filter(r=>r.body.due===dateAt(i)).map(r=><button key={r.id} onClick={()=>open(r)}>{r.body.title}</button>)}</div>)}</div>}</section>;
}
function saveFile(name,text,type){
 const link=document.createElement('a');link.href=URL.createObjectURL(new Blob([text],{type}));link.download=name;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
// Workspace routes share the same authenticated application shell.

import {RecordList,RecordDialog,Team} from './Workspace.jsx';
function Application({user,setUser}){
 const [spaces,setSpaces]=useState([]),[selected,setSelected]=useState(()=>localStorage.getItem('nx-workspace')||''),[tab,setTab]=useState(getTab),[drawer,setDrawer]=useState(false),[collapsed,setCollapsed]=useState(()=>localStorage.getItem('nx-sidebar')==='compact'),[theme,setTheme]=useState(()=>localStorage.getItem('nx-theme-v2')||'light'),[dialog,setDialog]=useState(null),[note,setNote]=useState(null),[version,setVersion]=useState(0),[data,setData]=useState(null),[members,setMembers]=useState([]),[alerts,setAlerts]=useState([]),[error,setError]=useState(''),[search,setSearch]=useState(''),[results,setResults]=useState([]),[adminData,setAdminData]=useState(null),[boardSearch,setBoardSearch]=useState('');
 const timer=useRef();
 const toast=(text,bad=false)=>{setNote({text,bad});clearTimeout(timer.current);timer.current=setTimeout(()=>setNote(null),4500);};
 const refresh=()=>setVersion(v=>v+1);
 const space=spaces.find(s=>s.id===selected)||spaces[0],base=space?'/workspaces/'+space.id:'';
 const records=data?.records||[],manage=['admin','manager'].includes(space?.role),write=space?.role&&space.role!=='viewer';
 useEffect(()=>{const update=()=>{setTab(getTab());setDrawer(false);};window.addEventListener('hashchange',update);return()=>window.removeEventListener('hashchange',update);},[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem('nx-theme-v2',theme);},[theme]);
 useEffect(()=>{localStorage.setItem('nx-sidebar',collapsed?'compact':'full');},[collapsed]);
 useEffect(()=>{api('/workspaces').then(setSpaces).catch(e=>setError(e.message));},[version]);
 useEffect(()=>{
  if(!base){setData(null);return;}
  let live=true;
  const pull=()=>Promise.all([api(base+'/dashboard'),api(base+'/members'),api(base+'/notifications')]).then(([d,m,n])=>{if(live){setData(d);setMembers(m);setAlerts(n);setError('');}}).catch(e=>{if(live)setError(e.message);});
  pull();const interval=setInterval(pull,20000);return()=>{live=false;clearInterval(interval);};
 },[base,version]);
 useEffect(()=>{if(tab==='Admin Panel'&&user.platform_admin)api('/admin').then(setAdminData).catch(e=>setError(e.message));},[tab,version,user.platform_admin]);
 useEffect(()=>{const shortcut=e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();setDialog({type:'search'});}};window.addEventListener('keydown',shortcut);return()=>window.removeEventListener('keydown',shortcut);},[]);
 useEffect(()=>{
  if(dialog?.type!=='search'||!base||!search.trim()){setResults([]);return;}
  let active=true;const timeout=setTimeout(()=>api(base+'/records?limit=15&search='+encodeURIComponent(search)).then(x=>{if(active)setResults(x.items);}).catch(()=>{if(active)setResults([]);}),220);
  return()=>{active=false;clearTimeout(timeout);};
 },[search,base,dialog?.type]);
 const choose=value=>{setSelected(value);localStorage.setItem('nx-workspace',value);setData(null);setMembers([]);setAlerts([]);};
 const create=(kind,parent)=>setDialog({type:'record',kind,parent});
 const open=record=>setDialog({type:'record',kind:record.kind,record});
 const action=(record,value)=>api(base+'/records/'+record.id+'/action','POST',{action:value}).then(x=>{refresh();return x;});
 async function save(kind,body,parent,record){
  await api(base+'/records'+(record?'/'+record.id:''),record?'PATCH':'POST',record?{body}:{kind,body,parent});
  setDialog(null);refresh();toast(record?'Changes saved.':'Record created.');
 }
 async function signOut(){try{await api('/auth/logout','POST');setUser(null);}catch(e){toast(e.message,true);}}
 async function move(record,status,position){
  try{await api(base+'/records/'+record.id,'PATCH',{body:{status,position}});refresh();toast('Task moved.');}catch(e){toast(e.message,true);}
 }
 const empty=<Empty/>;
 const recordsForTab=tabKind[tab];
 const pageTitle=tab==='Dashboard'?null:<div className="page-head"><div><p className="eyebrow">{space?.name||'WORKSPACE'}</p><h1>{tab}</h1></div>{manage&&['Projects','My Tasks','Milestones','Kanban Board','Calendar'].includes(tab)&&<button className="primary" onClick={()=>create(recordsForTab||'task')}><Plus size={17}/> Create {recordsForTab||'task'}</button>}</div>;
 const list=(props={})=><RecordList key={tab+base} base={base} kind={recordsForTab} owner={tab==='My Tasks'?user.id:undefined} refresh={version} open={open} empty={empty} canBulk={manage} onChange={refresh} {...props}/>;
 const profiles=<Form fields={[[ 'name','Display name'],['avatar','Profile image','image']]} initial={{name:user.name,avatar:user.avatar}} onSave={async v=>{setUser(await api('/settings/profile','PATCH',v));toast('Profile saved.');}}/>;
 const settings=<><section className="panel"><h2>Profile</h2>{profiles}</section><section className="panel"><h2>Change password</h2><Form fields={[[ 'current','Current password','secret'],['password','New password','secret']]} label="Change password" onSave={async v=>{await api('/auth/password','POST',v);setUser(null);}}/></section>{space?.role==='admin'&&<section className="panel"><h2>Workspace settings</h2><Form fields={[[ 'name','Workspace name'],['description','Description','textarea'],['logo','Logo','image']]} initial={space} onSave={async v=>{await api(base,'PATCH',v);refresh();toast('Workspace saved.');}}/><button className="danger" onClick={async()=>{if(confirm('Permanently delete this workspace and its records?'))try{await api(base,'DELETE');choose('');refresh();}catch(e){toast(e.message,true);}}}>Delete workspace</button></section>}</>;
 return <div className={'shell '+(collapsed?'compact':'')}>
 {drawer&&<button className="scrim" aria-label="Close menu" onClick={()=>setDrawer(false)}/>}
 <aside className={'sidebar '+(drawer?'open':'')}><Brand/><div className="workspace-switch"><label className="sr-only" htmlFor="workspace-select">Workspace</label><select id="workspace-select" value={space?.id||''} onChange={e=>choose(e.target.value)}>{!space&&<option value="">No workspace</option>}{spaces.map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select><button className="icon" aria-label="Create or join workspace" onClick={()=>setDialog({type:'workspace'})}><Plus size={18}/></button></div><nav aria-label="Workspace navigation">{navigation.filter(([name])=>name!=='Admin Panel'||user.platform_admin).map(([name,Icon])=><button title={name} key={name} className={tab===name?'active':''} onClick={()=>go(name)}><Icon size={18}/><span>{name}</span></button>)}</nav><button className="logout" onClick={signOut}><LogOut size={18}/><span>Sign out</span></button></aside>
 <div className="workspace-main"><header className="topbar"><button className="icon mobile-menu" aria-label="Toggle navigation" onClick={()=>setDrawer(!drawer)}><Menu size={20}/></button><button className="icon desktop-menu" aria-label="Collapse sidebar" onClick={()=>setCollapsed(!collapsed)}><Menu size={19}/></button><span className="breadcrumb">Workspace <ChevronDown size={14}/> <strong>{tab}</strong></span><div className="top-actions"><button className="search-shortcut" aria-label="Global search" onClick={()=>setDialog({type:'search'})}><Search size={17}/><span>Search</span><kbd>Ctrl K</kbd></button>{manage&&<button className="icon" aria-label="Quick create task" onClick={()=>create('task')}><Plus size={20}/></button>}<button className="icon" aria-label="Notifications" onClick={()=>go('Notifications')}><Bell size={18}/>{alerts.some(a=>!a.read)&&<i/>}</button><button className="icon" aria-label="Toggle theme" onClick={()=>setTheme(theme==='dark'?'light':'dark')}>{theme==='dark'?<Sun size={19}/>:<Moon size={19}/>}</button><button className="avatar" aria-label="Account settings" onClick={()=>go('Settings')}>{user.avatar?<img src={user.avatar} alt=""/>:initials(user.name)}</button></div></header><main className="content">
 {pageTitle}{error&&<div className="error" role="alert">{error} <button onClick={refresh}>Retry</button></div>}
 {tab==='Settings'?settings:tab==='Admin Panel'&&user.platform_admin?<section className="panel"><h2>Platform overview</h2>{adminData?<><p>{adminData.users.length} users · {adminData.counts.workspaces} workspaces · {adminData.counts.projects} projects · {adminData.counts.tasks} tasks</p>{adminData.users.map(u=><div className="record-row" key={u.id}><span>{u.name} · {u.email}</span>{u.id!==user.id&&<button onClick={async()=>{try{await api('/admin/'+u.id,'PATCH',{active:!u.active});refresh();toast('Account updated.');}catch(e){toast(e.message,true);}}}>{u.active?'Suspend':'Restore'}</button>}</div>)}</>:<p>Loading…</p>}</section>:!space?<Empty title="Create your first workspace" text="Start a workspace or join one with an invitation code."><button className="primary" onClick={()=>setDialog({type:'workspace'})}>Set up workspace</button></Empty>:!data?<p role="status">Loading workspace…</p>:
 tab==='Dashboard'?<Dashboard data={data} user={user} members={members} create={manage?()=>create('project'):null} open={open}/>:
 tab==='Team'?<Team base={base} members={members} role={space.role} user={user} refresh={refresh} toast={toast}/>:
 tab==='Reports'?<Reports records={records} members={members}/>:
 tab==='Calendar'||tab==='Timeline'?<Calendar records={records} open={open} timeline={tab==='Timeline'}/>:
 tab==='Notifications'?<section className="panel"><div className="page-head"><h2>Activity inbox</h2><button onClick={async()=>{try{await api(base+'/notifications/read','POST',{});refresh();}catch(e){toast(e.message,true);}}}>Mark all read</button></div>{alerts.length?alerts.map(a=><div className="record-row" key={a.id}><span>{a.message} · {date(a.created)}</span>{!a.read&&<button onClick={async()=>{try{await api(base+'/notifications/read','POST',{id:a.id});refresh();}catch(e){toast(e.message,true);}}}>Mark read</button>}</div>):empty}</section>:
 tab==='Kanban Board'?<><label className="search board-search"><Search size={17}/><input aria-label="Search board" placeholder="Search tasks" value={boardSearch} onChange={e=>setBoardSearch(e.target.value)}/></label><div className="kanban">{states.map(status=>{const cards=records.filter(r=>r.kind==='task'&&r.body.status===status&&r.body.title.toLowerCase().includes(boardSearch.toLowerCase())).sort((a,b)=>a.body.position-b.body.position);return <section className="lane" key={status} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.preventDefault();const record=records.find(r=>r.id===e.dataTransfer.getData('text/plain'));if(record)move(record,status,(cards.at(-1)?.body.position||0)+1024);}}><h2>{status} <span>{cards.length}</span></h2>{cards.map((r,i)=><article key={r.id} draggable={manage||r.body.assignee===user.id&&write} onDragStart={e=>e.dataTransfer.setData('text/plain',r.id)} onDragOver={e=>e.preventDefault()} onDrop={e=>{e.stopPropagation();e.preventDefault();const moving=records.find(x=>x.id===e.dataTransfer.getData('text/plain'));if(moving&&moving.id!==r.id)move(moving,status,((cards[i-1]?.body.position??r.body.position-1024)+r.body.position)/2);}}><Card record={r} open={open} members={members}/>{(manage||r.body.assignee===user.id&&write)&&<select aria-label={'Move '+r.body.title} value={status} onChange={e=>move(r,e.target.value,Date.now())}>{states.map(s=><option key={s}>{s}</option>)}</select>}</article>)}</section>;})}</div></>:
 tab==='Demo Billing'?<><section className="panel"><h2>Demo Payment — No real money will be charged.</h2><p>Simulated transactions only. Every workspace feature is free.</p>{write&&<div className="plan-grid">{[['Free',0],['Professional Demo',1900],['Business Demo',4900]].map(([plan,amount])=><article key={plan}><h3>{plan}</h3><p>PKR {amount.toLocaleString()}</p><button onClick={()=>setDialog({type:'payment',plan,amount})}>Select demo plan</button></article>)}</div>}</section>{list()}</>:
 ['Favorites','Archive','Trash'].includes(tab)?list({mode:{Favorites:'favorites',Archive:'archive',Trash:'trash'}[tab]}):
 list({create:write&&['Messages','Files','Time Tracker'].includes(tab)?()=>create(recordsForTab):undefined})}
 </main></div>
 {note&&<div className={'toast '+(note.bad?'bad':'')} role="status">{note.text}</div>}
 {dialog&&<Modal title={dialog.type==='workspace'?'Workspace setup':dialog.type==='search'?'Search workspace':dialog.type==='payment'?'Mock checkout':dialog.record?.body.title||'Create '+dialog.kind} close={()=>setDialog(null)}>
 {dialog.type==='workspace'?<><Form fields={[[ 'name','Workspace name'],['description','Description','textarea'],['logo','Workspace logo','image']]} label="Create workspace" onSave={async v=>{const w=await api('/workspaces','POST',v);choose(w.id);refresh();setDialog(null);go('Dashboard');}}/><hr/><Form fields={[[ 'code','Invitation code']]} label="Join workspace" onSave={async v=>{const w=await api('/invitations/accept','POST',v);choose(w.id);refresh();setDialog(null);go('Dashboard');}}/></>:
 dialog.type==='payment'?<><p>Demo payment. No money will be charged.</p><p>{dialog.plan} · PKR {dialog.amount}</p><div className="actions">{['Succeeded','Failed','Cancelled'].map(status=><button key={status} onClick={async()=>{try{await save('payment',{plan:dialog.plan,status});}catch(e){toast(e.message,true);}}}>{status==='Cancelled'?'Cancel checkout':'Simulate '+status.toLowerCase()}</button>)}</div></>:
 dialog.type==='search'?<><input autoFocus aria-label="Search workspace" placeholder="Search projects, tasks, files, and discussions" value={search} onChange={e=>setSearch(e.target.value)}/>{results.map(r=><button className="record-row" key={r.id} onClick={()=>open(r)}><span>{r.body.title}</span><Chip value={r.kind}/></button>)}{search&&!results.length&&<p>No matching records.</p>}</>:
 <RecordDialog key={dialog.record?.id||dialog.kind} record={dialog.record} kind={dialog.kind} parent={dialog.parent} base={base} records={records} members={members} role={space.role} user={user} save={save} action={action} create={create} close={()=>setDialog(null)} toast={toast} open={r=>{open(r);refresh();}} empty={empty}/>}
 </Modal>}
 </div>;
}
function Root(){
 const [user,setUser]=useState(undefined),[mode,setMode]=useState('');
 useEffect(()=>{api('/auth/me').then(setUser).catch(()=>setUser(null));},[]);
 if(user===undefined)return <main className="startup"><Brand/><p role="status">Loading workspace…</p></main>;
 if(user)return <Application user={user} setUser={value=>{if(!value)setMode('');setUser(value);}}/>;
 return mode?<Auth mode={mode} setMode={setMode} done={setUser}/>:<Landing open={setMode}/>;
}
createRoot(document.getElementById('root')).render(<Root/>);

function Reports({records,members}){
 const [project,set]=useState(''),[person,setPerson]=useState(''),[from,setFrom]=useState(''),[to,setTo]=useState('');
 const data=records.filter(r=>(!project||r.parent_id===project||r.id===project)&&(!person||r.body.assignee===person||r.owner_id===person)&&(!from||r.created.slice(0,10)>=from)&&(!to||r.created.slice(0,10)<=to));
 const tasks=data.filter(r=>r.kind==='task');
 const quote=value=>'"'+String(value??'').replace(/^[=+@\-\t\r\n]/,"'$&").replaceAll('"','""')+'"';
 return <section className="panel"><div className="page-head"><div><h2>Workspace report</h2><p>{new Date().toLocaleDateString()}</p></div><div className="actions"><button onClick={()=>saveFile('nexora-report.csv',['Type,Title,Status,Due,Minutes',...data.map(r=>[r.kind,r.body.title,r.body.status,r.body.due,r.body.minutes].map(quote).join(','))].join('\n'),'text/csv')}>Export CSV</button><button onClick={()=>print()}>Print / Save PDF</button></div></div><div className="actions filters"><select aria-label="Report project" value={project} onChange={e=>set(e.target.value)}><option value="">All projects</option>{records.filter(r=>r.kind==='project').map(r=><option key={r.id} value={r.id}>{r.body.title}</option>)}</select><select aria-label="Report member" value={person} onChange={e=>setPerson(e.target.value)}><option value="">All members</option>{members.map(m=><option key={m.id} value={m.id}>{m.name}</option>)}</select><label>From <input type="date" value={from} onChange={e=>setFrom(e.target.value)}/></label><label>To <input type="date" value={to} onChange={e=>setTo(e.target.value)}/></label></div><div className="report-stats">{[['Completed tasks',tasks.filter(r=>r.body.status==='Completed').length],['Overdue tasks',tasks.filter(r=>r.body.due&&r.body.due<today()&&r.body.status!=='Completed').length],['Hours logged',(data.filter(r=>r.kind==='time').reduce((s,r)=>s+r.body.minutes,0)/60).toFixed(1)],['Budget (PKR)',data.filter(r=>r.kind==='project').reduce((s,r)=>s+r.body.budget,0)],['Milestones',data.filter(r=>r.kind==='milestone').length]].map(([label,v])=><p key={label}>{label}<strong>{v}</strong></p>)}</div><h3>Team workload</h3><div className="bars">{members.map(m=>{const n=tasks.filter(t=>t.body.assignee===m.id).length;return <div key={m.id}><span>{m.name}</span><meter max={Math.max(tasks.length,1)} value={n} aria-label={m.name}/><strong>{n}</strong></div>;})}</div></section>;
}

