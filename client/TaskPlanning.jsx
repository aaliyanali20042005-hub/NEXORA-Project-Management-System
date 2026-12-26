import React,{useState} from 'react';
import {api} from './api.js';

export default function TaskPlanning({record,records,base,onUpdate,editable}){
 const [subtask,setSubtask]=useState(''),[dependency,setDependency]=useState(''),[pending,setPending]=useState(false),[error,setError]=useState('');
 const subtasks=record.body.subtasks||[],dependencies=record.body.dependencies||[];
 const siblings=records.filter(item=>item.kind==='task'&&item.id!==record.id&&item.parent_id===record.parent_id);
 async function update(body,done){
  setPending(true);setError('');
  try{onUpdate(await api(base+'/records/'+record.id,'PATCH',{body}));done?.();}
  catch(reason){setError(reason.message);}
  finally{setPending(false);}
 }
 return <section className="task-planning">
  <h3>Subtasks</h3>
  {subtasks.length?<ul>{subtasks.map((name,i)=><li key={i}><span>{name}</span>{editable&&<button disabled={pending} aria-label={'Remove subtask '+name} onClick={()=>update({subtasks:subtasks.filter((_,j)=>j!==i)})}>Remove</button>}</li>)}</ul>:<p>No subtasks added.</p>}
  {editable&&<form className="actions" onSubmit={e=>{e.preventDefault();if(subtask.trim())update({subtasks:[...subtasks,subtask.trim()]},()=>setSubtask(''));}}><input aria-label="Subtask name" placeholder="New subtask" value={subtask} maxLength={150} required onChange={e=>setSubtask(e.target.value)}/><button disabled={pending}>Add subtask</button></form>}
  <h3>Dependencies</h3>
  {dependencies.length?<ul>{dependencies.map(value=>{const match=siblings.find(item=>item.id===value);return <li key={value}><span>{match?.body.title||'Unavailable task'} · {match?.body.status||'Unavailable'}</span>{editable&&<button disabled={pending} aria-label={'Remove dependency '+(match?.body.title||value)} onClick={()=>update({dependencies:dependencies.filter(item=>item!==value)})}>Remove</button>}</li>;})}</ul>:<p>This task has no dependencies.</p>}
  {editable&&<form className="actions" onSubmit={e=>{e.preventDefault();if(dependency)update({dependencies:[...dependencies,dependency]},()=>setDependency(''));}}><select aria-label="Dependency task" value={dependency} required onChange={e=>setDependency(e.target.value)}><option value="">Choose a task</option>{siblings.filter(item=>!dependencies.includes(item.id)).map(item=><option key={item.id} value={item.id}>{item.body.title}</option>)}</select><button disabled={pending}>Add dependency</button></form>}
  {error&&<p role="alert" className="error">{error}</p>}
 </section>;
}
