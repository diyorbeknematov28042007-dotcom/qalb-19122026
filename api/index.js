import {config} from '../server/config.js';
import {createDb} from '../server/db.js';
import {makeHandler} from '../server/app.js';
let pending;
export default async function handler(req,res){
 try{pending??=(async()=>{const cfg=config();return makeHandler(await createDb(cfg),cfg);})();return (await pending)(req,res);}
 catch(e){pending=undefined;console.error('Qalb startup:',e.name);res.statusCode=503;res.setHeader('Content-Type','application/json');res.end(JSON.stringify({error:'Server sozlanmoqda.'}));}
}
