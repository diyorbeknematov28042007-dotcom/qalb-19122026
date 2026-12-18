import {config} from '../server/config.js';
import {createDb} from '../server/db.js';
const c=config();if(!c.databaseUrl)throw Error('Set DATABASE_URL to migrate the dedicated production database');
const db=await createDb(c,{migrate:true});console.log('Qalb schema ready');await db.close();
