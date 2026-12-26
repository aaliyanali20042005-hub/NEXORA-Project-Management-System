import { z } from 'zod';

export const states = ['Backlog','To Do','In Progress','In Review','Blocked','Completed'];
export const priorities = ['Low','Medium','High','Urgent'];
export const projectStates = ['Planning','Active','On Hold','Completed','Cancelled'];
export const roles = ['admin','manager','member','viewer'];
export const kindNames = ['project','task','milestone','comment','file','time','payment'];
const short = z.string().trim().min(1).max(150);
const description = z.string().trim().max(5000).default('');
const date = z.union([z.string().date(),z.literal('')]).default('');
const uuidOrEmpty = z.union([z.string().uuid(),z.literal('')]).default('');
const image = z.string().max(700000).regex(/^(?:data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/]+={0,2})?$/).default('');
const labels = z.string().trim().max(300).default('');
const priority = z.enum(priorities).default('Medium');
export const checklist = z.array(z.object({title:short,done:z.boolean()})).max(50).default([]);
const range = { start:date, due:date };
const checkRange = obj => !obj.start || !obj.due || obj.start <= obj.due;
export const password = z.string().min(10).max(72).refine(v => new TextEncoder().encode(v).length <= 72 && /[A-Za-z]/.test(v) && /\d/.test(v),'Use 10–72 bytes with a letter and number.');
export const email = z.string().trim().email().max(254).toLowerCase();
export const account = z.object({name:short,email,password,confirm:z.string()}).refine(x=>x.password===x.confirm,{path:['confirm'],message:'Passwords must match.'});
export const login = z.object({email,password:z.string().min(1).max(72),remember:z.boolean().default(false)});
export const workspace = z.object({name:short,description,logo:image});
export const profile = z.object({name:short,avatar:image});
export const schemas = {
  project:z.object({title:short,description,category:labels,color:z.string().regex(/^#[a-f0-9]{6}$/i).default('#45796a'),status:z.enum(projectStates).default('Planning'),priority,...range,budget:z.coerce.number().min(0).max(1e9).default(0),estimate:z.coerce.number().min(0).max(1e5).default(0),labels,cover:image,manager:uuidOrEmpty}).refine(checkRange,'End date must follow start date.'),
  task:z.object({title:short,description,status:z.enum(states).default('To Do'),priority,...range,assignee:uuidOrEmpty,labels,estimate:z.coerce.number().min(0).max(1e5).default(0),checklist,subtasks:z.array(short).max(30).default([]),dependencies:z.array(z.string().uuid()).max(20).default([]),position:z.number().finite().default(0)}).refine(checkRange,'Due date must follow start date.'),
  milestone:z.object({title:short,description,due:date,status:z.enum(['Open','Completed']).default('Open')}),
  comment:z.object({title:short,description:z.string().trim().min(1).max(5000)}),
  file:z.object({title:short,mime:z.enum(['image/png','image/jpeg','image/webp','application/pdf','text/plain','application/vnd.openxmlformats-officedocument.wordprocessingml.document','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']),data:z.string().max(2800000).regex(/^[A-Za-z0-9+/]+={0,2}$/)}),
  time:z.object({title:short,minutes:z.coerce.number().min(0).max(525600).default(0),running:z.boolean().default(false),started:z.string().datetime().nullable().default(null)}),
  payment:z.object({plan:z.enum(['Free','Professional Demo','Business Demo']),status:z.enum(['Succeeded','Failed','Cancelled'])})
};

