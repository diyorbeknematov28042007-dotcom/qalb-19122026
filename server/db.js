import { readFile } from 'node:fs/promises';
import pg from 'pg';
const schemaFile=new URL('../db/schema.sql',import.meta.url);
const schemaSql=async()=>await readFile(schemaFile,'utf8')+'\n'+await readFile(new URL('../db/stage2.sql',import.meta.url),'utf8')+'\n'+await readFile(new URL('../db/stage3.sql',import.meta.url),'utf8')+'\n'+await readFile(new URL('../db/stage45.sql',import.meta.url),'utf8');
export async function createDb(cfg,{memory=false,migrate=false}={}) {
 if(cfg.databaseUrl) {
   // Use verified TLS in production. Strip URL SSL options so they cannot
   // override the explicit verification setting (including a custom CA).
   const url=new URL(cfg.databaseUrl);
   if(cfg.production||cfg.databaseCa){
     for(const key of ['sslmode','sslcert','sslkey','sslrootcert','ssl'])url.searchParams.delete(key);
   }
   const ssl=(cfg.production||cfg.databaseCa)?{rejectUnauthorized:true,...(cfg.databaseCa?{ca:cfg.databaseCa.replace(/\\n/g,'\n')}:{})}:undefined;
   const pool=new pg.Pool({connectionString:url.toString(),...(ssl?{ssl}:{}),max:4,connectionTimeoutMillis:5000,idleTimeoutMillis:10000});
   const db={query:(sql,args)=>pool.query(sql,args),async transaction(fn){const c=await pool.connect();try{await c.query('BEGIN');const out=await fn(c);await c.query('COMMIT');return out;}catch(e){await c.query('ROLLBACK');throw e;}finally{c.release();}},close:()=>pool.end()};
   if(migrate) await db.query(await schemaSql());
   return db;
 }
 if(cfg.production) throw Error('Embedded database is development-only');
 const {PGlite}=await import('@electric-sql/pglite');
 const p=new PGlite(memory?'memory://':'.qalb-data');
 await p.exec(await schemaSql());
 return {query:(sql,args)=>p.query(sql,args),transaction:fn=>p.transaction(fn),close:()=>p.close()};
}
export const one=async(db,sql,args=[]) => (await db.query(sql,args)).rows[0]||null;
