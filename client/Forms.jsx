import React,{useState} from 'react';
import {dataUrl,states,priorities,today} from './api.js';

export function Form({fields,initial={},onSave,label='Save changes'}){
  const [values,set]=useState(initial),[error,setError]=useState(''),[pending,busy]=useState(false);
  async function submit(e){
    e.preventDefault();busy(true);setError('');
    try{await onSave(values);}catch(err){setError(err.message);}finally{busy(false);}
  }
  return <form onSubmit={submit} className="form"><div className="form-fields">{fields.map(([key,title,type='text',options])=>{
    const value=values[key]??'',change=v=>set(old=>({...old,[key]:v}));
    return <label key={key} className={type==='textarea'?'wide':''}>{title}
      {type==='select'?<select value={value} onChange={e=>change(e.target.value)}>{options.map(item=>{const [id,name]=Array.isArray(item)?item:[item,item];return <option value={id} key={id}>{name}</option>;})}</select>
      :type==='textarea'?<textarea rows="4" value={value} onChange={e=>change(e.target.value)}/>
      :type==='image'?<input type="file" accept="image/png,image/jpeg,image/webp" onChange={async e=>{try{const f=e.target.files[0];if(f&&f.size>500000)throw Error('Image must be under 500 KB.');if(f)change(await dataUrl(f));}catch(err){setError(err.message);}}}/>
      :type==='checkbox'?<input type="checkbox" checked={Boolean(value)} onChange={e=>change(e.target.checked)}/>
      :<input type={type==='secret'?'password':type} value={value} onChange={e=>change(e.target.value)} min={type==='number'?'0':undefined} step={type==='number'?'any':undefined} required={['title','name','email','password','confirm','current','code'].includes(key)&&type!=='image'}/>}
    </label>;
  })}</div>{error&&<p className="error" role="alert">{error}</p>}<button className="primary" disabled={pending}>{pending?'Saving…':label}</button></form>;
}
export const defaults={
  project:{title:'',start:today(),due:'',status:'Planning',priority:'Medium',color:'#45796a',manager:''},
  task:{title:'',start:today(),due:'',status:'To Do',priority:'Medium',assignee:''},
  milestone:{title:'',due:'',status:'Open'},
  comment:{title:'Discussion',description:''},
  time:{title:'',minutes:0,running:false}
};
export function recordFields(kind,members){
  const team=[['','Unassigned'],...members.map(m=>[m.id,m.name])];
  const title=['title','Title'],desc=['description','Description','textarea'],due=['due','Due date','date'];
  if(kind==='project')return [title,desc,['category','Category'],['color','Project color','color'],['cover','Cover image','image'],['manager','Manager','select',team],['start','Start','date'],due,['status','Status','select',['Planning','Active','On Hold','Completed','Cancelled']],['priority','Priority','select',priorities],['estimate','Estimated hours','number'],['budget','Budget (PKR)','number'],['labels','Tags']];
  if(kind==='task')return [title,desc,['assignee','Assignee','select',team],['status','Status','select',states],['priority','Priority','select',priorities],['start','Start','date'],due,['estimate','Estimated hours','number'],['labels','Labels']];
  if(kind==='milestone')return [title,desc,due,['status','Status','select',['Open','Completed']]];
  if(kind==='time')return [title,['minutes','Minutes','number'],['running','Start timer now','checkbox']];
  return [desc];
}
