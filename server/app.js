import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import {z} from 'zod';
import {id, token, digest, one, rows, activity} from './db.js';
import * as schema from './schema.js';

const fail = (status,message) => Object.assign(new Error(message),{status});
const check = (condition,status,message) => { if (!condition) throw fail(status,message); };
const uuid = value => z.string().uuid().parse(value);
const cookie = {httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/api'};
const safeUser = 'id,name,email,platform_admin,active,avatar';
const management = ['admin','manager'];

export function createApp(db, {origin=process.env.APP_ORIGIN, allowRecovery=process.env.NODE_ENV!=='production', access}={}) {
  const app=express();
  app.disable('x-powered-by');
  app.use(helmet({contentSecurityPolicy:{directives:{imgSrc:["'self'","data:","blob:"],upgradeInsecureRequests:null}}}));
  app.get('/healthz', async (_req,res)=>{await db.query('SELECT 1');res.sendStatus(200);});
  if(access) app.use(access);
  app.use('/api',express.json({limit:'3mb'}));
  app.use('/api',(req,res,next)=>{
    res.set('Cache-Control','no-store');
    if (!['GET','HEAD','OPTIONS'].includes(req.method) && req.get('origin')) {
      const expected=origin || req.protocol+'://'+req.get('host');
      check(req.get('origin')===expected,403,'Request origin is not allowed.');
    }
    next();
  });
  const limit=rateLimit({windowMs:15*60*1000,limit:40,standardHeaders:'draft-7',legacyHeaders:false,message:{error:'Too many attempts. Try again later.'}});
  app.use('/api/auth',limit);
  app.get('/api/health',async(_req,res)=>{await db.query('SELECT 1');res.json({status:'ok'});});
  const sessionToken=req=>req.get('cookie')?.match(/(?:^|;\s*)nexora=([a-f0-9]{64})(?:;|$)/)?.[1];
  async function session(res,user,remember=false) {
    const value=token(), duration=remember?604800000:43200000;
    await db.query('INSERT INTO sessions VALUES($1,$2,$3)',[digest(value),user.id,new Date(Date.now()+duration).toISOString()]);
    res.cookie('nexora',value,{...cookie,...(remember?{maxAge:duration}:{})});
  }
  const auth=async(req,_res,next)=>{
    const value=sessionToken(req);
    check(value,401,'Sign in to continue.');
    req.session=digest(value);
    req.user=await one(db,'SELECT '+safeUser.split(',').map(col=>'u.'+col).join(',')+' FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token=$1 AND s.expires>now() AND u.active',[req.session]);
    check(req.user,401,'Your session has ended.');
    next();
  };
  app.post('/api/auth/register',async(req,res)=>{
    const value=schema.account.parse(req.body);
    const user=await one(db,'INSERT INTO users(id,name,email,password) VALUES($1,$2,$3,$4) RETURNING '+safeUser,[id(),value.name,value.email,await bcrypt.hash(value.password,12)]);
    await session(res,user); res.status(201).json(user);
  });
  app.post('/api/auth/login',async(req,res)=>{
    const input=schema.login.parse(req.body);
    const user=await one(db,'SELECT '+safeUser+',password FROM users WHERE email=$1',[input.email]);
    check(user?.active && await bcrypt.compare(input.password,user.password),401,'Invalid credentials or inactive account.');
    delete user.password;
    await session(res,user,input.remember);res.json(user);
  });
  app.post('/api/auth/logout',auth,async(req,res)=>{
    await db.query('DELETE FROM sessions WHERE token=$1',[req.session]);res.clearCookie('nexora',cookie).json({});
  });
  app.get('/api/auth/me',auth,(req,res)=>res.json(req.user));
  app.patch('/api/settings/profile',auth,async(req,res)=>{
    const p=schema.profile.parse(req.body);
    res.json(await one(db,'UPDATE users SET name=$1,avatar=$2 WHERE id=$3 RETURNING '+safeUser,[p.name,p.avatar,req.user.id]));
  });
  app.post('/api/auth/password',auth,async(req,res)=>{
    const p=z.object({current:z.string().max(72),password:schema.password}).parse(req.body);
    const user=await one(db,'SELECT password FROM users WHERE id=$1',[req.user.id]);
    check(await bcrypt.compare(p.current,user.password),400,'Current password is incorrect.');
    await db.transaction(async tx=>{
      await tx.query('UPDATE users SET password=$1 WHERE id=$2',[await bcrypt.hash(p.password,12),req.user.id]);
      await tx.query('DELETE FROM sessions WHERE user_id=$1',[req.user.id]);
    });
    res.clearCookie('nexora',cookie).json({});
  });
  app.post('/api/auth/forgot',(req,res)=>{
    schema.email.parse(req.body.email);
    res.json({message:'Email delivery is unavailable. For a local installation, ask the operator to generate a one-time recovery code.'});
  });
  app.post('/api/auth/reset',async(req,res)=>{
    check(allowRecovery,503,'Local recovery is disabled on this deployment.');
    const p=z.object({code:z.string().regex(/^[a-f0-9]{64}$/),password:schema.password}).parse(req.body);
    const hash=await bcrypt.hash(p.password,12);
    await db.transaction(async tx=>{
      const recovery=await one(tx,'DELETE FROM recovery WHERE token=$1 AND expires>now() RETURNING user_id',[digest(p.code)]);
      check(recovery,400,'Recovery code is invalid or expired.');
      await tx.query('UPDATE users SET password=$1 WHERE id=$2',[hash,recovery.user_id]);
      await tx.query('DELETE FROM sessions WHERE user_id=$1',[recovery.user_id]);
    });
    res.json({});
  });
  app.use('/api',auth);
  app.get('/api/workspaces',async(req,res)=>res.json(await rows(db,'SELECT w.*,m.role FROM workspaces w JOIN members m ON m.workspace_id=w.id WHERE m.user_id=$1 ORDER BY w.name',[req.user.id])));
  app.post('/api/workspaces',async(req,res)=>{
    const p=schema.workspace.parse(req.body), workspace=id();
    await db.transaction(async tx=>{
      await tx.query('INSERT INTO workspaces VALUES($1,$2,$3,$4)',[workspace,p.name,p.description,p.logo]);
      await tx.query("INSERT INTO members VALUES($1,$2,'admin')",[workspace,req.user.id]);
    });
    res.status(201).json({id:workspace,...p,role:'admin'});
  });
  app.post('/api/invitations/accept',async(req,res)=>{
    const code=z.string().regex(/^[a-f0-9]{64}$/).parse(req.body.code);
    const joined=await db.transaction(async tx=>{
      const invitation=await one(tx,'DELETE FROM invitations WHERE token=$1 AND email=$2 AND expires>now() RETURNING workspace_id,role',[digest(code),req.user.email]);
      check(invitation,400,'Invitation is invalid, expired, or intended for another email.');
      await tx.query('INSERT INTO members VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[invitation.workspace_id,req.user.id,invitation.role]);
      return invitation.workspace_id;
    });
    res.json({id:joined});
  });
  const scoped=express.Router({mergeParams:true});
  app.use('/api/workspaces/:workspaceId',scoped);
  scoped.use(async(req,_res,next)=>{
    req.workspace=uuid(req.params.workspaceId);
    const own=await one(db,'SELECT role FROM members WHERE workspace_id=$1 AND user_id=$2',[req.workspace,req.user.id]);
    check(own,403,'Workspace access denied.');
    req.role=own.role;next();
  });
  const admin=req=>check(req.role==='admin',403,'Workspace administrator access is required.');
  const manager=req=>check(management.includes(req.role),403,'Project management access is required.');
  const writer=req=>check(req.role!=='viewer',403,'This workspace is read-only for your account.');
  const member=async(req,user)=>check(await one(db,'SELECT 1 FROM members WHERE workspace_id=$1 AND user_id=$2',[req.workspace,uuid(user)]),400,'Choose a member of this workspace.');
  scoped.patch('/',async(req,res)=>{
    admin(req);const p=schema.workspace.parse(req.body);
    res.json(await one(db,'UPDATE workspaces SET name=$1,description=$2,logo=$3 WHERE id=$4 RETURNING *',[p.name,p.description,p.logo,req.workspace]));
  });
  scoped.delete('/',async(req,res)=>{admin(req);await db.query('DELETE FROM workspaces WHERE id=$1',[req.workspace]);res.json({});});
  scoped.get('/members',async(req,res)=>res.json(await rows(db,`SELECT u.id,u.name,u.email,u.avatar,m.role,
  (SELECT count(*)::int FROM records r WHERE r.workspace_id=m.workspace_id AND r.kind='task' AND NOT r.deleted AND r.body->>'assignee'=u.id::text) AS tasks
  FROM members m JOIN users u ON u.id=m.user_id WHERE m.workspace_id=$1 ORDER BY u.name`,[req.workspace])));
  scoped.post('/invitations',async(req,res)=>{
    admin(req);const p=z.object({email:schema.email,role:z.enum(['manager','member','viewer'])}).parse(req.body), code=token();
    await db.query("INSERT INTO invitations VALUES($1,$2,$3,$4,now()+interval '3 days')",[digest(code),req.workspace,p.email,p.role]);
    await db.query("INSERT INTO outbox(id,workspace_id,recipient,subject,body) VALUES($1,$2,$3,$4,$5)",[id(),req.workspace,p.email,'NEXORA workspace invitation','Invitation code: '+code+' (expires in 3 days)']);
    res.status(201).json({code,delivery:'unsent'});
  });
  scoped.get('/outbox',async(req,res)=>{admin(req);res.json(await rows(db,'SELECT * FROM outbox WHERE workspace_id=$1 ORDER BY created DESC LIMIT 100',[req.workspace]));});
  scoped.patch('/members/:id',async(req,res)=>{
    admin(req);const user=uuid(req.params.id);check(user!==req.user.id,400,'You cannot change your own workspace role.');
    const role=z.enum(schema.roles).parse(req.body.role);await member(req,user);
    await db.query('UPDATE members SET role=$1 WHERE workspace_id=$2 AND user_id=$3',[role,req.workspace,user]);res.json({});
  });
  scoped.delete('/members/:id',async(req,res)=>{
    admin(req);const user=uuid(req.params.id);check(user!==req.user.id,400,'You cannot remove yourself.');
    const replacement=z.string().uuid().optional().parse(req.body?.replacement);
    if(replacement){check(replacement!==user,400,'Choose another teammate.');await member(req,replacement);}
    await db.transaction(async tx=>{
      await tx.query("UPDATE records SET body=jsonb_set(body,'{assignee}',to_jsonb($1::text)) WHERE workspace_id=$2 AND kind='task' AND body->>'assignee'=$3",[replacement||'',req.workspace,user]);
      await tx.query('DELETE FROM members WHERE workspace_id=$1 AND user_id=$2',[req.workspace,user]);
    });res.json({});
  });
  const getRecord=async(req,value)=> {
    const row=await one(db,'SELECT * FROM records WHERE workspace_id=$1 AND id=$2',[req.workspace,uuid(value)]);
    check(row,404,'Record not found.');
    if(row.kind==='payment') check(row.owner_id===req.user.id || req.role==='admin',403,'Transaction access denied.');
    if(row.kind==='time') check(row.owner_id===req.user.id || management.includes(req.role),403,'Time entry access denied.');
    if(row.parent_id && !row.deleted) {
      const parent=await one(db,'WITH RECURSIVE ancestors AS (SELECT id,parent_id,deleted,archived FROM records WHERE id=$1 UNION ALL SELECT r.id,r.parent_id,r.deleted,r.archived FROM records r JOIN ancestors a ON r.id=a.parent_id) SELECT 1 FROM ancestors WHERE deleted OR archived LIMIT 1',[row.parent_id]);
      check(!parent,404,'Parent record is unavailable.');
    }
    return row;
  };
  const parentKinds={task:['project'],milestone:['project'],comment:['project','task','comment'],file:['project','task'],time:['project','task']};
  const allowedKinds=z.enum(schema.kindNames);
  const visible="AND (kind NOT IN ('time','payment') OR owner_id=$2 OR ($3 AND kind='time') OR ($4 AND kind='payment'))";
  scoped.get('/records',async(req,res)=>{
    const query=z.object({kind:allowedKinds.optional(),search:z.string().max(100).default(''),status:z.string().max(40).default(''),priority:z.string().max(30).default(''),parent:z.string().uuid().optional(),assignee:z.string().uuid().optional(),page:z.coerce.number().int().min(1).max(100000).default(1),limit:z.coerce.number().int().min(1).max(100).default(25),mode:z.enum(['active','archive','trash','favorites']).default('active'),sort:z.enum(['recent','title','due']).default('recent')}).parse(req.query);
    const values=[req.workspace,req.user.id,management.includes(req.role),req.role==='admin',query.kind||null,query.search.toLowerCase(),query.status,query.priority,query.parent||null,query.mode,query.assignee||null];
    const where=`r.workspace_id=$1 ${visible} AND ($5::text IS NULL OR kind=$5) AND ($6='' OR position($6 in lower(coalesce(body->>'title','')||' '||coalesce(body->>'description','')||' '||coalesce(body->>'labels','')))>0) AND ($7='' OR body->>'status'=$7) AND ($8='' OR body->>'priority'=$8) AND ($9::uuid IS NULL OR parent_id=$9) AND deleted=($10='trash') AND ($10='trash' OR archived=($10='archive')) AND ($10<>'favorites' OR EXISTS(SELECT 1 FROM favorites f WHERE f.record_id=r.id AND f.user_id=$2)) AND ($10='trash' OR NOT EXISTS (SELECT 1 FROM records p WHERE p.id=r.parent_id AND (p.deleted OR p.archived)))`;
    const [items,count]=await Promise.all([
      rows(db,`SELECT r.id,r.workspace_id,r.kind,r.parent_id,r.owner_id,r.body-'data' AS body,r.archived,r.deleted,r.created,r.updated,EXISTS(SELECT 1 FROM favorites f WHERE f.record_id=r.id AND f.user_id=$2) AS favorite FROM records r WHERE ${where} AND ($11::text IS NULL OR body->>'assignee'=$11) ORDER BY ${{recent:'created DESC',title:"lower(body->>'title'),created DESC",due:"nullif(body->>'due','') NULLS LAST,created DESC"}[query.sort]},id LIMIT $12 OFFSET $13`,[...values,query.limit,(query.page-1)*query.limit]),
      one(db,`SELECT count(*)::int AS total FROM records r WHERE ${where} AND ($11::text IS NULL OR body->>'assignee'=$11)`,values)
    ]);res.json({items,total:count.total});
  });
  scoped.get('/records/:id',async(req,res)=>{const row=await getRecord(req,req.params.id);check(!row.deleted,404,'Record not found.');res.json(row);});
  const notify=async(req,user,message)=>{
    if(user && user!==req.user.id) await db.query('INSERT INTO notifications(id,user_id,workspace_id,message) VALUES($1,$2,$3,$4)',[id(),user,req.workspace,message]);
  };
  function fileContent(p) {
    const data=Buffer.from(p.data,'base64');
    const jpeg=data[0]===255&&data[1]===216&&data[2]===255;
    const png=data.subarray(0,8).toString('hex')==='89504e470d0a1a0a';
    const webp=data.toString('ascii',0,4)==='RIFF'&&data.toString('ascii',8,12)==='WEBP';
    const pdf=data.toString('ascii',0,5)==='%PDF-';
    const zip=data.subarray(0,4).toString('hex')==='504b0304';
    const checks={'image/jpeg':jpeg,'image/png':png,'image/webp':webp,'application/pdf':pdf,'text/plain':!data.includes(0)};
    check(data.length>0&&data.length<=2*1024*1024&&(checks[p.mime]??zip),400,'File content or size is invalid.');
    return data;
  }
  async function validateReferences(req,kind,body,parent) {
    if(body.assignee) await member(req,body.assignee);
    if(body.manager) await member(req,body.manager);
    if(kind==='task') for(const dependency of body.dependencies) {
      const row=await getRecord(req,dependency);
      check(row.kind==='task'&&!row.deleted&&row.parent_id===parent,400,'Dependencies must be tasks in the same project.');
    }
    if(kind==='file') fileContent(body);
  }
  scoped.post('/records/bulk',async(req,res)=>{
    manager(req);
    const input=z.object({ids:z.array(z.string().uuid()).min(1).max(100),action:z.enum(['archive','trash','restore','complete'])}).parse(req.body);
    const ids=[...new Set(input.ids)];
    const count=await db.transaction(async tx=>{
      const targets=await rows(tx,"SELECT id,kind,deleted,archived FROM records WHERE workspace_id=$1 AND id=ANY($2::uuid[]) AND kind IN ('project','task','milestone') FOR UPDATE",[req.workspace,ids]);
      check(targets.length===ids.length,404,'One or more records are unavailable.');
      if(input.action==='complete'){
        check(targets.every(row=>row.kind==='task'&&!row.deleted&&!row.archived),400,'Select active tasks to mark complete.');
        await tx.query("UPDATE records SET body=jsonb_set(body,'{status}',to_jsonb('Completed'::text)),updated=now() WHERE workspace_id=$1 AND id=ANY($2::uuid[])",[req.workspace,ids]);
      }else{
        check(input.action==='restore'||targets.every(row=>!row.deleted),409,'Restore deleted records before moving them.');
        await tx.query('UPDATE records SET deleted=$1,archived=$2,updated=now() WHERE workspace_id=$3 AND id=ANY($4::uuid[])',[input.action==='trash',input.action==='archive',req.workspace,ids]);
      }
      await activity(tx,req.workspace,req.user.id,input.action+' · '+ids.length+' records');
      return ids.length;
    });
    res.json({count});
  });
  scoped.post('/records',async(req,res)=>{
    const kind=allowedKinds.parse(req.body.kind);
    writer(req);if(['project','task','milestone'].includes(kind)) manager(req);
    let body=schema.schemas[kind].parse(req.body.body);
    const parent=req.body.parent?await getRecord(req,req.body.parent):null;
    check(!parent || (!parent.deleted&&!parent.archived&&parentKinds[kind]?.includes(parent.kind)),400,'Invalid parent record.');
    check(parent || !['task','milestone','comment','file'].includes(kind),400,'Choose a project or task.');
    await validateReferences(req,kind,body,parent?.id);
    if(kind==='payment') body={...body,title:body.plan,currency:'PKR',amount:{Free:0,'Professional Demo':1900,'Business Demo':4900}[body.plan],reference:'NX-'+id().slice(0,8).toUpperCase()};
    if(kind==='time') body={...body,started:body.running?new Date().toISOString():null};
    const record=await one(db,'INSERT INTO records(id,workspace_id,kind,parent_id,owner_id,body) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[id(),req.workspace,kind,parent?.id||null,req.user.id,JSON.stringify(body)]);
    await activity(db,req.workspace,req.user.id,'Created '+kind+' · '+body.title);
    if(kind==='task') await notify(req,body.assignee,'Assigned task: '+body.title);
    if(kind==='comment') await notify(req,parent.owner_id,'New comment on '+parent.body.title);
    res.status(201).json(record);
  });
  scoped.patch('/records/:id',async(req,res)=>{
    writer(req);const row=await getRecord(req,req.params.id);
    check(!row.deleted&&!row.archived,409,'Restore this record before editing.');
    check(!['payment','file','time'].includes(row.kind),403,'This record cannot be edited here.');
    let changes=req.body.body;
    if(!management.includes(req.role)) {
      if(row.kind==='comment') check(row.owner_id===req.user.id,403,'You can only edit your own comments.');
      else {
        check(row.kind==='task'&&row.body.assignee===req.user.id,403,'You can only update assigned tasks.');
        changes=z.object({status:z.enum(schema.states).optional(),position:z.number().finite().optional(),checklist:schema.checklist.removeDefault().optional()}).strict().parse(changes);
      }
    }
    const body=schema.schemas[row.kind].parse({...row.body,...changes});
    check(!body.dependencies?.includes(row.id),400,'A task cannot depend on itself.');
    await validateReferences(req,row.kind,body,row.parent_id);
    if(row.kind==='task'&&body.dependencies.length){
      const cycle=await one(db,`WITH RECURSIVE chain(id) AS (
        SELECT unnest($1::uuid[]) UNION
        SELECT (entry.value)::uuid FROM chain
        JOIN records r ON r.id=chain.id AND r.workspace_id=$2 AND r.kind='task'
        CROSS JOIN LATERAL jsonb_array_elements_text(coalesce(r.body->'dependencies','[]'::jsonb)) AS entry(value)
      ) SELECT 1 FROM chain WHERE id=$3`,[body.dependencies,req.workspace,row.id]);
      check(!cycle,400,'This dependency would create a cycle.');
    }
    const updated=await one(db,'UPDATE records SET body=$1,updated=now() WHERE id=$2 RETURNING *',[JSON.stringify(body),row.id]);
    await activity(db,req.workspace,req.user.id,'Updated '+row.kind+' · '+body.title);
    if(body.assignee!==row.body.assignee) await notify(req,body.assignee,'Assigned task: '+body.title);
    if(row.kind==='task'&&body.status==='Completed'&&row.body.status!=='Completed') await notify(req,row.owner_id,'Completed task: '+body.title);
    res.json(updated);
  });
  scoped.post('/records/:id/action',async(req,res)=>{
    const row=await getRecord(req,req.params.id);
    const action=z.enum(['favorite','archive','restore','trash','duplicate','pause','resume','stop']).parse(req.body.action);
    if(action==='favorite'){
      check(row.kind==='project'&&!row.deleted,400,'Choose a project.');
      const old=await one(db,'DELETE FROM favorites WHERE user_id=$1 AND record_id=$2 RETURNING record_id',[req.user.id,row.id]);
      if(!old) await db.query('INSERT INTO favorites VALUES($1,$2)',[req.user.id,row.id]);
      return res.json({favorite:!old});
    }
    writer(req);
    if(['pause','resume','stop'].includes(action)){
      check(row.kind==='time'&&row.owner_id===req.user.id&&!row.deleted,403,'Timer access denied.');
      const state=row.body;
      check(!state.finished,409,'This timer has already stopped.');
      if(action==='resume') check(!state.running,409,'Timer is already running.');
      if(action==='pause') check(state.running,409,'Timer is already paused.');
      const elapsed=state.running?Math.max(0,(Date.now()-Date.parse(state.started))/60000):0;
      const body={...state,minutes:state.minutes+elapsed,running:action==='resume',started:action==='resume'?new Date().toISOString():null,finished:action==='stop'};
      return res.json(await one(db,'UPDATE records SET body=$1,updated=now() WHERE id=$2 RETURNING *',[JSON.stringify(body),row.id]));
    }
    check(row.kind!=='payment',403,'Transactions are immutable.');
    if(!management.includes(req.role)) check(['comment','file','time'].includes(row.kind)&&row.owner_id===req.user.id&&['trash','restore'].includes(action),403,'Permission denied.');
    if(action==='duplicate'){
      check(['project','task'].includes(row.kind)&&!row.deleted&&!row.archived,400,'Only active projects and tasks can be duplicated.');
      return res.status(201).json(await one(db,'INSERT INTO records(id,workspace_id,kind,parent_id,owner_id,body) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[id(),req.workspace,row.kind,row.parent_id,req.user.id,JSON.stringify({...row.body,title:(row.body.title+' (copy)').slice(0,150)})]));
    }
    await db.query('UPDATE records SET deleted=$1,archived=$2,updated=now() WHERE id=$3',[action==='trash',action==='archive',row.id]);
    await activity(db,req.workspace,req.user.id,action+' · '+row.body.title);
    res.json({});
  });
  scoped.get('/files/:id',async(req,res)=>{
    const row=await getRecord(req,req.params.id);check(row.kind==='file'&&!row.deleted,404,'File not found.');
    res.attachment(row.body.title).type(row.body.mime).send(fileContent(row.body));
  });
  scoped.get('/dashboard',async(req,res)=>{
    const all=await rows(db,`SELECT r.id,r.kind,r.parent_id,r.owner_id,r.body-'data'-'cover' AS body,r.created,r.updated FROM records r
      WHERE r.workspace_id=$1 AND NOT r.deleted AND NOT r.archived ${visible}
      AND NOT EXISTS(SELECT 1 FROM records p WHERE p.id=r.parent_id AND (p.deleted OR p.archived)) ORDER BY created DESC`,[req.workspace,req.user.id,management.includes(req.role),req.role==='admin']);
    const history=await rows(db,'SELECT a.*,u.name FROM activity a LEFT JOIN users u ON u.id=a.user_id WHERE a.workspace_id=$1 ORDER BY a.created DESC LIMIT 20',[req.workspace]);
    res.json({records:all,activity:history});
  });
  scoped.get('/notifications',async(req,res)=>res.json(await rows(db,'SELECT * FROM notifications WHERE workspace_id=$1 AND user_id=$2 ORDER BY created DESC LIMIT 100',[req.workspace,req.user.id])));
  scoped.post('/notifications/read',async(req,res)=>{
    const value=z.string().uuid().optional().parse(req.body?.id);
    await db.query('UPDATE notifications SET read=true WHERE workspace_id=$1 AND user_id=$2 AND ($3::uuid IS NULL OR id=$3)',[req.workspace,req.user.id,value||null]);res.json({});
  });
  app.get('/api/admin',async(req,res)=>{
    check(req.user.platform_admin,403,'Platform administrator access is required.');
    const users=await rows(db,'SELECT '+safeUser+' FROM users ORDER BY name');
    const counts=await one(db,"SELECT (SELECT count(*)::int FROM workspaces) workspaces,(SELECT count(*)::int FROM records WHERE kind='project' AND NOT deleted) projects,(SELECT count(*)::int FROM records WHERE kind='task' AND NOT deleted) tasks");
    res.json({users,counts});
  });
  app.patch('/api/admin/:id',async(req,res)=>{
    check(req.user.platform_admin,403,'Platform administrator access is required.');
    const target=uuid(req.params.id);check(target!==req.user.id,400,'You cannot change your own platform access.');
    const active=z.boolean().parse(req.body.active);
    await db.transaction(async tx=>{
      check(await one(tx,'UPDATE users SET active=$1 WHERE id=$2 RETURNING id',[active,target]),404,'Account not found.');
      await tx.query('DELETE FROM sessions WHERE user_id=$1',[target]);
    });res.json({});
  });
  app.use('/api',(_req,res)=>res.status(404).json({error:'Endpoint not found.'}));
  app.use((error,_req,res,_next)=>{
    if(error instanceof z.ZodError) return res.status(400).json({error:error.issues[0]?.message||'Invalid input.'});
    if(error.code==='23505') return res.status(409).json({error:error.constraint==='one_running_timer'?'A timer is already running.':'This value is already in use.'});
    if(!error.status) console.error(error.message);
    res.status(error.status||500).json({error:error.status<500?error.message:'Something went wrong. Please try again.'});
  });
  return app;
}

