import {openDatabase,one,token,digest} from './db.js';
import {email} from './schema.js';
if(process.env.NODE_ENV==='production')throw Error('Local recovery is disabled in production.');
const address=email.parse(process.argv[2]);
const db=await openDatabase();
try{
 const user=await one(db,'SELECT id FROM users WHERE email=$1 AND active',[address]);
 if(!user)throw Error('Active account not found.');
 const value=token();
 await db.query("INSERT INTO recovery VALUES($1,$2,now()+interval '15 minutes')",[digest(value),user.id]);
 console.log('One-time local recovery code, valid for 15 minutes: '+value);
}finally{await db.close();}

