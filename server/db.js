import { readFile } from 'node:fs/promises';
import pg from 'pg';
const schemaFile=new URL('../db/schema.sql',import.meta.url);
export async function createDb(cfg,{memory=false,migrate=false}={}) {
 if(cfg.databaseUrl) {
   const pool=new pg.Pool({connectionString:cfg.databaseUrl, ...(cfg.databaseCa?{ssl:{ca:cfg.databaseCa.replace(/\\n/g,'\n'),rejectUnauthorized:true}}:{}),max:4,connectionTimeoutMillis:5000,idleTimeoutMillis:10000});
   const db={query:(sql,args)=>pool.query(sql,args),async transaction(fn){const c=await pool.connect();try{await c.query('BEGIN');const out=await fn(c);await c.query('COMMIT');return out;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}},close:()=>pool.end()};
   if(migrate) await db.query(await readFile(schemaFile,'utf8'));
   return db;
 }
 if(cfg.production) throw Error('Embedded database is development-only');
 const {PGlite}=await import('@electric-sql/pglite');
 const p=new PGlite(memory?'memory://':'.qalb-data');
 await p.exec(await readFile(schemaFile,'utf8'));
 return {query:(sql,args)=>p.query(sql,args),transaction:fn=>p.transaction(fn),close:()=>p.close()};
}
export const one=async(db,sql,args=[]) => (await db.query(sql,args)).rows[0]||null;
