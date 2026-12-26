import { PGlite } from '@electric-sql/pglite';
import { readFile, mkdir } from 'node:fs/promises';
import { randomUUID, randomBytes, createHash } from 'node:crypto';
import 'dotenv/config';

export const id = randomUUID;
export const token = () => randomBytes(32).toString('hex');
export const digest = value => createHash('sha256').update(value).digest('hex');
export async function openDatabase(directory = process.env.DATA_DIR || '.data') {
  if (directory !== 'memory://') await mkdir(directory, { recursive: true });
  const db = new PGlite(directory);
  await db.exec(await readFile(new URL('../database/migrations/001.sql', import.meta.url), 'utf8'));
  return db;
}
export const one = async (db, query, args=[]) => (await db.query(query,args)).rows[0];
export const rows = async (db, query, args=[]) => (await db.query(query,args)).rows;
export async function activity(db, workspace, user, description) {
  await db.query('INSERT INTO activity(id,workspace_id,user_id,description) VALUES($1,$2,$3,$4)',[id(),workspace,user,description]);
}

