import bcrypt from 'bcryptjs';
import {openDatabase,id,one} from './db.js';
import {email,password} from './schema.js';

const demo=process.argv.includes('--demo');
if(demo&&process.env.NODE_ENV==='production')throw Error('Demo seeding is disabled in production.');
const address=email.parse(process.env.SUPER_ADMIN_EMAIL);
const secret=password.parse(process.env.SUPER_ADMIN_PASSWORD);
const db=await openDatabase();
try{
 const hash=await bcrypt.hash(secret,12);
 await db.transaction(async tx=>{
   const existing=await one(tx,'SELECT id,platform_admin FROM users WHERE email=$1',[address]);
   if(existing&&!existing.platform_admin) throw Error('Email already belongs to a regular account.');
   const admin=existing?.id||id();
   if(!existing) await tx.query('INSERT INTO users(id,name,email,password,platform_admin) VALUES($1,$2,$3,$4,true)',[admin,'Nexora Administrator',address,hash]);
   if(!demo||await one(tx,"SELECT 1 FROM workspaces WHERE name='Demo Studio'"))return;
   const team=[];
   for(let i=0;i<8;i++){
     const user=await one(tx,'INSERT INTO users(id,name,email,password) VALUES($1,$2,$3,$4) ON CONFLICT(email) DO UPDATE SET email=excluded.email RETURNING id',[id(),'Demo '+['Avery','Blair','Casey','Devon','Emery','Finley','Gray','Harper'][i],'nexora-fixture-'+i+'@example.invalid',hash]);
     team.push(user.id);
   }
   const workspaces=[id(),id()];
   for(const [index,ws] of workspaces.entries()){
     await tx.query('INSERT INTO workspaces(id,name,description) VALUES($1,$2,$3)',[ws,index?'Demo Operations':'Demo Studio','Synthetic development fixture']);
     await tx.query("INSERT INTO members VALUES($1,$2,'admin')",[ws,admin]);
     for(const [i,user] of team.entries())await tx.query('INSERT INTO members VALUES($1,$2,$3)',[ws,user,i<2?'manager':'member']);
   }
   const names=['University portal','Mobile banking concept','Online storefront','Marketing campaign','Inventory system'];
   for(const [index,title] of names.entries()){
     const ws=workspaces[index%2],project=id();
     const insert=(kind,parent,body)=>tx.query('INSERT INTO records(id,workspace_id,kind,parent_id,owner_id,body) VALUES($1,$2,$3,$4,$5,$6)',[kind==='project'?project:id(),ws,kind,parent,admin,JSON.stringify(body)]);
     const date=new Date().toISOString().slice(0,10);
     await insert('project',null,{title,description:'Synthetic project fixture',status:'Active',priority:'Medium',start:date,due:date,budget:12000});
     for(let j=0;j<8;j++)await insert('task',project,{title:['Define scope','Review requirements','Build flow','QA checks','Prepare notes','Verify analytics','Review accessibility','Plan handover'][j],description:'Development demonstration',status:['Backlog','To Do','In Progress','Blocked','Completed'][j%5],priority:['Low','Medium','High','Urgent'][j%4],assignee:team[j],position:j*1024,due:date});
     await insert('milestone',project,{title:'Internal review',status:'Open',due:date});
     await insert('comment',project,{title:'Discussion',description:'Prepare a review with the project team.'});
     await insert('time',project,{title:'Planning session',minutes:45,running:false,finished:true});
   }
 });
 console.log('Platform administrator ready: '+address);
}finally{await db.close();}

