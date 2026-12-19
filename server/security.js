import {createHash,createHmac,randomBytes,scrypt as scryptCb,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
const scrypt=promisify(scryptCb);
export const randomToken=()=>randomBytes(32).toString('base64url');
export const sha=v=>createHash('sha256').update(v).digest('hex');
export const keyed=(key,v)=>createHmac('sha256',key).update(v).digest('hex');
export const equal=(a,b)=>typeof a==='string'&&typeof b==='string'&&Buffer.byteLength(a)===Buffer.byteLength(b)&&timingSafeEqual(Buffer.from(a),Buffer.from(b));
export async function passwordHash(password) {const salt=randomBytes(16).toString('hex');const derived=await scrypt(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});return salt+':'+derived.toString('hex');}
export async function passwordCheck(password,stored){if(typeof password!=='string'||password.length>128)return false;const [salt,hash]=(stored||'00000000000000000000000000000000:'+ '00'.repeat(64)).split(':');const result=await scrypt(password,salt,64,{N:32768,r:8,p:1,maxmem:64*1024*1024});return equal(result.toString('hex'),hash)&&!!stored;}
// Display metadata, never an authorization credential. Do not retain phone or photos.
export function telegramProfile(data={}){
 const str=(v,n)=>typeof v==='string'?v.trim().slice(0,n):'';
 const name=str(data.name,120)||[str(data.first_name,64),str(data.last_name,64)].filter(Boolean).join(' ').slice(0,120);
 const raw=str(data.preferred_username||data.username,32).replace(/^@/,'');
 return {name:name||null,username:/^[A-Za-z0-9_]{1,32}$/.test(raw)?raw:null};
}
export function telegramIdentity(input,botToken,now=Date.now()){
 if(!botToken||!input||typeof input!=='object')return null;
 let fields,secret,id,profileData;
 if(typeof input.initData==='string' && input.initData.length<12000){
  const params=new URLSearchParams(input.initData);const pairs=[...params];if(new Set(pairs.map(a=>a[0])).size!==pairs.length)return null;
  fields=Object.fromEntries(pairs);secret=createHmac('sha256','WebAppData').update(botToken).digest();
  try{profileData=JSON.parse(fields.user);id=profileData.id;}catch{return null;}
 }else if(input.widget&&typeof input.widget==='object'){
  const accepted=['id','first_name','last_name','username','photo_url','auth_date','hash'];fields={};for(const k of accepted)if(input.widget[k]!==undefined)fields[k]=String(input.widget[k]);
  secret=createHash('sha256').update(botToken).digest();id=fields.id;profileData=fields;
 }else return null;
 const auth=Number(fields.auth_date);if(!Number.isSafeInteger(auth)||auth*1000>now+30000||now-auth*1000>5*60*1000||!/^\d{1,16}$/.test(String(id)))return null;
 const hash=fields.hash;delete fields.hash;
 const check=Object.entries(fields).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>k+'='+v).join('\n');
 if(!equal(createHmac('sha256',secret).update(check).digest('hex'),hash))return null;
 return {id:String(id),fingerprint:sha(hash),start:fields.start_param||'',profile:telegramProfile(profileData)};
}
