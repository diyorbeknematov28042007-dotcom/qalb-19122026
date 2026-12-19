import {createHash,createPublicKey,verify} from 'node:crypto';
import {randomToken,keyed,equal,sha,telegramProfile} from './security.js';
const issuer='https://oauth.telegram.org';
const redirectUri=cfg=>cfg.appUrl+'/api/telegram/oidc/callback';
export const oidcEnabled=cfg=>!!(cfg.oidcClientId&&cfg.oidcClientSecret&&/^\d+$/.test(cfg.oidcClientId));
const b64=value=>Buffer.from(JSON.stringify(value)).toString('base64url');
const decode=value=>JSON.parse(Buffer.from(value,'base64url').toString('utf8'));
export function startOidc(cfg,session=''){
 const state=randomToken(),verifier=randomToken();
 const payload=b64({state,verifier,session:sha(session),expires:Date.now()+10*60*1000});
 const cookie=payload+'.'+keyed(cfg.secret,'telegram-oidc:'+payload);
 const params=new URLSearchParams({client_id:cfg.oidcClientId,redirect_uri:redirectUri(cfg),response_type:'code',scope:'openid profile telegram:bot_access',state,code_challenge:createHash('sha256').update(verifier).digest('base64url'),code_challenge_method:'S256'});
 return {cookie,url:issuer+'/auth?'+params};
}
export function readOidcState(cfg,cookie,state,session=''){
 try{
  const [payload,signature,extra]=String(cookie||'').split('.');
  if(extra!==undefined||!payload||!equal(keyed(cfg.secret,'telegram-oidc:'+payload),signature))return null;
  const d=decode(payload);
  if(!equal(d.state,state)||!equal(d.session,sha(session))||!Number.isSafeInteger(d.expires)||d.expires<=Date.now()||!/^[-\w]{43}$/.test(d.verifier))return null;
  return d;
 }catch{return null;}
}
export async function verifyTelegramIdToken(token,clientId,fetcher=fetch){
 if(typeof token!=='string'||token.length>16000)throw Error('Invalid ID token');
 const parts=token.split('.');
 if(parts.length!==3||parts.some(p=>!/^[-_A-Za-z0-9]+$/.test(p)))throw Error('Invalid ID token');
 const [h,p,s]=parts,header=decode(h),claims=decode(p);
 if(header.alg!=='RS256'||typeof header.kid!=='string'||!header.kid||header.crit!==undefined)throw Error('Invalid token header');
 const r=await fetcher(issuer+'/.well-known/jwks.json',{signal:AbortSignal.timeout(10000),redirect:'error'});
 if(!r.ok)throw Error('JWKS unavailable');
 const jwks=await r.json();
 const jwk=Array.isArray(jwks.keys)&&jwks.keys.find(k=>k.kid===header.kid&&k.kty==='RSA'&&(!k.alg||k.alg==='RS256')&&(!k.use||k.use==='sig'));
 if(!jwk||!verify('RSA-SHA256',Buffer.from(h+'.'+p),createPublicKey({key:jwk,format:'jwk'}),Buffer.from(s,'base64url')))throw Error('Invalid Telegram signature');
 const now=Math.floor(Date.now()/1000);
 const aud=Array.isArray(claims.aud)?claims.aud:[claims.aud];
 if(claims.iss!==issuer||!aud.includes(clientId)||(aud.length>1&&claims.azp!==clientId)|| (claims.azp!==undefined&&claims.azp!==clientId)||!Number.isSafeInteger(claims.exp)||claims.exp<=now||!Number.isSafeInteger(claims.iat)||claims.iat>now+60||claims.iat<now-600||(claims.nbf!==undefined&&(!Number.isSafeInteger(claims.nbf)||claims.nbf>now))||typeof claims.sub!=='string'||!claims.sub)throw Error('Invalid Telegram claims');
 // Do not assume the OIDC subject equals the Telegram Bot API/Mini App user ID.
 // The profile scope provides the explicit Telegram ID, allowing safe linking.
 const raw=claims.id;
 if(!(typeof raw==='string'||Number.isSafeInteger(raw))||!/^\d{1,16}$/.test(String(raw))||String(raw)==='0')throw Error('Missing Telegram profile ID');
 return {id:String(raw),fingerprint:sha(token),profile:telegramProfile(claims)};
}
export async function exchangeOidc(cfg,code,verifier,fetcher=fetch){
 if(typeof code!=='string'||!code||code.length>4000)throw Error('Missing authorization code');
 const r=await fetcher(issuer+'/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded',Authorization:'Basic '+Buffer.from(cfg.oidcClientId+':'+cfg.oidcClientSecret).toString('base64')},body:new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:redirectUri(cfg),client_id:cfg.oidcClientId,code_verifier:verifier}),signal:AbortSignal.timeout(10000),redirect:'error'});
 if(!r.ok)throw Error('Telegram token exchange failed');
 const j=await r.json();
 return verifyTelegramIdToken(j.id_token,cfg.oidcClientId,fetcher);
}
