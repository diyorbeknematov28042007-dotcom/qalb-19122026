import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createHash,generateKeyPairSync,sign} from 'node:crypto';
import {createDb} from '../server/db.js';
import {makeHandler} from '../server/app.js';
import {verifyTelegramIdToken} from '../server/telegram-oidc.js';
const {publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048});
const jwk={...publicKey.export({format:'jwk'}),kid:'test-key',alg:'RS256',use:'sig'};
const cfg={production:false,secret:'test-app-secret-012345678901234',oidcClientId:'1234567',oidcClientSecret:'test-only'};
const encode=o=>Buffer.from(JSON.stringify(o)).toString('base64url');
const now=()=>Math.floor(Date.now()/1000);
function token(extra={},head={}){const h=encode({alg:'RS256',kid:jwk.kid,...head}),p=encode({iss:'https://oauth.telegram.org',aud:cfg.oidcClientId,sub:'oidc-subject',id:987654321,name:'Telegram Test',preferred_username:'tg_test',iat:now(),exp:now()+300,...extra});return h+'.'+p+'.'+sign('RSA-SHA256',Buffer.from(h+'.'+p),privateKey).toString('base64url');}
const keys=async()=>({ok:true,json:async()=>({keys:[jwk]})});
test('OIDC JWT validates signature and issuer/audience/time/profile ID',async()=>{
 assert.equal((await verifyTelegramIdToken(token(),cfg.oidcClientId,keys)).id,'987654321');
 for(const t of [token({aud:'another'}),token({iss:'https://evil.invalid'}),token({exp:now()-1}),token({id:null}),token({iat:now()+200}),token({},{alg:'none'}),token().split('.').map((p,i)=>i===2?'AAAA':p).join('.')])await assert.rejects(verifyTelegramIdToken(t,cfg.oidcClientId,keys));
});
test('OIDC redirect: PKCE, state, proof registration, existing login, cookie binding',async()=>{
 const db=await createDb(cfg,{memory:true});let expectedChallenge,exchanges=0,telegramId=987654321;
 const fetcher=async(url,opts)=>{
  if(url.endsWith('/jwks.json'))return keys();
  assert.equal(url,'https://oauth.telegram.org/token');assert.equal(opts.headers.Authorization,'Basic '+Buffer.from(cfg.oidcClientId+':'+cfg.oidcClientSecret).toString('base64'));
  assert.equal(opts.body.get('redirect_uri'),cfg.appUrl+'/api/telegram/oidc/callback');
  assert.equal(createHash('sha256').update(opts.body.get('code_verifier')).digest('base64url'),expectedChallenge);
  exchanges++;return {ok:true,json:async()=>({id_token:token({id:telegramId,iat:now(),exp:now()+300,jti:String(exchanges)})})};
 };
 const server=http.createServer(makeHandler(db,cfg,{fetcher}));await new Promise(r=>server.listen(0,'127.0.0.1',r));cfg.appUrl='http://127.0.0.1:'+server.address().port;
 function client(){let jar={};return async(path,body,override={})=>{
  const r=await fetch(cfg.appUrl+'/api/'+path,{method:body===undefined?'GET':'POST',redirect:'manual',headers:{origin:cfg.appUrl,cookie:Object.entries(jar).map(([k,v])=>k+'='+v).join('; '),'content-type':'application/json',...override},...(body===undefined?{}:{body:JSON.stringify(body)})});
  for(const header of r.headers.getSetCookie()){const [k,v]=header.split(';')[0].split('=');if(v)jar[k]=v;else delete jar[k];}
  return {status:r.status,location:r.headers.get('location'),body:r.status===303?null:await r.json()};
 };}
 async function begin(c){const r=await c('telegram/oidc/start',{});assert.equal(r.status,200);const u=new URL(r.body.url);assert.equal(u.origin,'https://oauth.telegram.org');assert.equal(u.searchParams.get('code_challenge_method'),'S256');expectedChallenge=u.searchParams.get('code_challenge');return u.searchParams.get('state');}
 const callback=s=>'telegram/oidc/callback?code=test-code&state='+encodeURIComponent(s);
 const a=client(),b=client();
 try{
  assert.equal((await a('config')).body.oidcEnabled,true);
  let state=await begin(a);
  assert.match((await b(callback(state))).location,/#telegram_error$/);
  assert.match((await a(callback('bad-state'))).location,/#telegram_error$/);
  assert.equal(exchanges,0);
  state=await begin(a);
  assert.match((await a(callback(state))).location,/#telegram_register$/);
  assert.equal((await a('me')).body.registrationPending,true);assert.equal((await a('me')).body.registrationAccount.username,'tg_test');
  assert.match((await a(callback(state))).location,/#telegram_error$/);
  assert.equal(exchanges,1);
  assert.equal((await a('register',{username:'oidc_test',password:'long-password-123'})).body.user.telegramLinked,true);
  assert.equal((await a('me')).body.registrationPending,false);assert.equal((await a('me')).body.user.telegramAccount.name,'Telegram Test');
  assert.equal((await a('logout',{})).status,200);
  state=await begin(a);
  assert.equal((await a(callback(state))).location,cfg.appUrl+'/');
  assert.equal((await a('me')).body.user.username,'oidc_test');
  // A flow started under one session may not link another current session.
  telegramId=987654322;
  state=await begin(a);
  await a('logout',{});
  assert.match((await a(callback(state))).location,/#telegram_error$/);
  assert.equal(exchanges,2);
  await b('register',{username:'second_test',password:'long-password-456'});
  state=await begin(b);
  assert.equal((await b(callback(state))).location,cfg.appUrl+'/');
  assert.equal((await b('me')).body.user.telegramLinked,true);
 }finally{await new Promise(r=>server.close(r));await db.close();}
});
