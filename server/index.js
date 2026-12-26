import express from 'express';
import {existsSync} from 'node:fs';
import {stat} from 'node:fs/promises';
import {resolve} from 'node:path';
import {openDatabase} from './db.js';
import {createApp} from './app.js';
import {reviewAccess} from './review-access.js';

const railway=Boolean(process.env.RAILWAY_ENVIRONMENT_ID);
const protectedReview=railway||Boolean(process.env.REVIEW_PASSWORD);
const access=protectedReview?reviewAccess(process.env.REVIEW_PASSWORD):undefined;
const origin=process.env.APP_ORIGIN||(process.env.RAILWAY_PUBLIC_DOMAIN?'https://'+process.env.RAILWAY_PUBLIC_DOMAIN:undefined);
const volume=process.env.RAILWAY_VOLUME_MOUNT_PATH;
if(railway&&(!volume||!(await stat(volume).catch(()=>null))?.isDirectory())){
  throw new Error('Attach a Railway volume before starting NEXORA.');
}
const db=await openDatabase(railway?resolve(volume,'nexora'):undefined);
const app=createApp(db,{origin,access});
const dist=resolve('dist');
if(existsSync(dist)){
  app.use(express.static(dist));
  app.get('/{*path}',(_req,res)=>res.sendFile(resolve(dist,'index.html')));
}
const port=Number(process.env.PORT||5080);
const host=railway?'0.0.0.0':'127.0.0.1';
const server=app.listen(port,host,()=>console.log('NEXORA listening on port '+port));
for(const signal of ['SIGINT','SIGTERM']) process.on(signal,()=>server.close(async()=>{await db.close();process.exit(0);}));

