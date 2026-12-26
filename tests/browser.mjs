import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {mkdir} from 'node:fs/promises';
import {spawn} from 'node:child_process';
const {chromium}=createRequire(import.meta.url)(process.env.NEXORA_PLAYWRIGHT||'playwright');
const url='http://localhost:5091';
const server=spawn(process.execPath,['server/index.js'],{env:{...process.env,DATA_DIR:'memory://',PORT:'5091',APP_ORIGIN:url},stdio:'inherit'});
let browser;
try{
 for(let i=0;i<50;i++){try{if((await fetch(url+'/api/health')).ok)break;}catch{}await new Promise(r=>setTimeout(r,150));}
 browser=await chromium.launch({channel:'msedge'});
 const page=await browser.newPage({viewport:{width:1440,height:900}});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(url);
 assert.equal(await page.locator('html').getAttribute('data-theme'),'light');
 const preview=page.getByRole('region',{name:'Interactive workspace preview'});
 await preview.getByLabel('Move Review the navigation').selectOption('Completed');
 await preview.getByRole('button',{name:'Progress',exact:true}).click();
 await preview.getByText('67% complete',{exact:true}).waitFor();
 await preview.getByRole('button',{name:'Schedule',exact:true}).click();
 await preview.getByText('Review the navigation',{exact:true}).waitFor();
 await preview.getByRole('button',{name:'Reset preview'}).click();
 await preview.getByText('1 of 3 complete · 33%',{exact:true}).waitFor();
 await page.getByText('How do invitations and permissions work?',{exact:true}).click();
 await page.getByText(/A workspace admin generates an expiring code/).waitFor();
 await mkdir('screenshots',{recursive:true});
 for(const width of [1440,768,390,320]){
   await page.setViewportSize({width,height:900});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Homepage overflow at '+width);
   if(width===1440||width===390) await page.screenshot({path:'screenshots/home-'+width+'.png',fullPage:true});
 }
 await page.setViewportSize({width:1440,height:900});
 await page.getByRole('button',{name:'Create a workspace'}).click();
 await page.getByLabel('Full name').fill('Aaliyan Test');
 await page.getByLabel('Email',{exact:true}).fill('browser@example.test');
 await page.getByLabel('Password',{exact:true}).fill('BrowserPassword123');
 await page.getByLabel('Confirm password').fill('BrowserPassword123');
 await page.getByRole('button',{name:'Create account',exact:true}).click();
 await page.getByRole('button',{name:'Set up workspace'}).click();
 await page.getByLabel('Workspace name').fill('Delivery Studio');
 await page.getByRole('button',{name:'Create workspace',exact:true}).click();
 await page.getByRole('button',{name:'New project'}).click();
 await page.getByLabel('Title',{exact:true}).fill('Website refresh');
 await page.getByRole('button',{name:'Create project',exact:true}).click();
 await page.getByRole('button',{name:'Quick create task'}).click();
 await page.getByLabel('Related project or task').selectOption({label:'Website refresh'});
 await page.getByLabel('Title',{exact:true}).fill('Review navigation');
 await page.getByRole('button',{name:'Create task',exact:true}).click();
 await page.getByRole('button',{name:'Kanban Board',exact:true}).click();
 await page.getByLabel('Move Review navigation').selectOption('Completed');
 await page.getByText('Task moved.',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Global search'}).click();
 await page.getByLabel('Search workspace').fill('Review navigation');
 await page.getByRole('dialog').getByRole('button',{name:/Review navigation/}).click();
 await page.getByRole('heading',{name:'Review navigation'}).waitFor();
 await page.getByLabel('Subtask name').fill('Check mobile menu');
 await page.getByRole('button',{name:'Add subtask'}).click();
 await page.getByText('Check mobile menu',{exact:true}).waitFor();
 await page.getByRole('button',{name:'Close',exact:true}).click();
 await page.getByRole('button',{name:'Projects',exact:true}).click();
 await page.getByLabel('Select Website refresh').check();
 await page.getByRole('button',{name:'Archive selected'}).click();
 await page.getByRole('button',{name:'Archive',exact:true}).click();
 await page.getByLabel('Select Website refresh').check();
 await page.getByRole('button',{name:'Restore selected'}).click();
 await page.getByRole('button',{name:'Dashboard',exact:true}).click();
 await page.getByRole('heading',{name:'Welcome, Aaliyan.'}).waitFor();
 await mkdir('screenshots',{recursive:true});
 await page.screenshot({path:'screenshots/dashboard-desktop.png',fullPage:true});
 for(const width of [320,375,390,430,768,1024,1280,1440,1920]){
   await page.setViewportSize({width,height:850});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at '+width);
 }
 await page.setViewportSize({width:390,height:850});
 await page.screenshot({path:'screenshots/dashboard-mobile.png',fullPage:true});
 await page.getByRole('button',{name:'Toggle theme'}).click();
 assert.equal(await page.locator('html').getAttribute('data-theme'),'dark');
 await page.getByRole('button',{name:'Toggle navigation'}).click();
 await page.getByRole('button',{name:'Sign out'}).click();
 await page.getByRole('button',{name:'Create a workspace'}).waitFor();
 assert.deepEqual(errors,[]);
 console.log('Edge: registration, workspace setup, project and task creation, Kanban move, search, theme, mobile navigation, logout and nine widths passed.');
}finally{await browser?.close();server.kill();}

