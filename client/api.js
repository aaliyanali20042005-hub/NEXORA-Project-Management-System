export async function api(path,method='GET',body){
  const res=await fetch('/api'+path,{method,...(body!==undefined&&{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})});
  const value=await res.json();
  if(!res.ok) throw Object.assign(new Error(value.error||'Request failed.'),{status:res.status});
  return value;
}
export const date = value => value ? new Date(value.length===10?value+'T00:00:00Z':value).toLocaleDateString('en',{month:'short',day:'numeric',timeZone:'UTC'}) : 'No date';
export const today = () => new Date().toISOString().slice(0,10);
export const states=['Backlog','To Do','In Progress','In Review','Blocked','Completed'];
export const priorities=['Low','Medium','High','Urgent'];
export const initials=name=>name.split(' ').slice(0,2).map(word=>word[0]).join('').toUpperCase();
export async function dataUrl(file){
  if(file.size>2*1024*1024)throw new Error('Choose a file under 2 MB.');
  return new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);});
}
