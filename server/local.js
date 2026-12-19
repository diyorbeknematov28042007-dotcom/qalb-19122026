import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {config} from './config.js';
import {createDb} from './db.js';
import {makeHandler} from './app.js';
const c=config(),db=await createDb(c),api=makeHandler(db,c);
const publicFiles={'/':['index.html','text/html; charset=utf-8'],'/app.js':['app.js','application/javascript; charset=utf-8'],'/stage2.js':['stage2.js','application/javascript; charset=utf-8'],'/style.css':['style.css','text/css; charset=utf-8']};
const server=http.createServer(async(req,res)=>{const path=new URL(req.url,c.appUrl).pathname;if(path.startsWith('/api/'))return api(req,res);const entry=publicFiles[path];if(!entry){res.statusCode=404;return res.end('Not found');}try{res.setHeader('Content-Type',entry[1]);res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self' https://telegram.org; style-src 'self' 'unsafe-inline'; frame-src https://oauth.telegram.org; connect-src 'self' https://telegram.org; img-src 'self' data:; base-uri 'none'; object-src 'none'; form-action 'self'");res.end(await readFile(new URL('../public/'+entry[0],import.meta.url)));}catch{res.statusCode=500;res.end('Error');}});
server.listen(c.port,'0.0.0.0',()=>console.log('Yangi Qalb: '+c.appUrl));
