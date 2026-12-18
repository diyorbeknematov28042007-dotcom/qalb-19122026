import {config} from '../server/config.js';
const c=config();
if(!c.botToken||!c.webhookSecret||!c.appUrl.startsWith('https://'))throw Error('Set TELEGRAM_BOT_TOKEN, TELEGRAM_WEBHOOK_SECRET and HTTPS APP_URL first');
const call=async(method,data)=>{const r=await fetch('https://api.telegram.org/bot'+c.botToken+'/'+method,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});const j=await r.json();if(!r.ok||!j.ok)throw Error(method+' failed');return j.result;};
await call('setWebhook',{url:c.appUrl+'/api/telegram/webhook',secret_token:c.webhookSecret,allowed_updates:['message'],drop_pending_updates:false});
await call('setChatMenuButton',{menu_button:{type:'web_app',text:'Yangi Qalb',web_app:{url:c.appUrl}}});
await call('setMyCommands',{commands:[{command:'start',description:'Yangi Qalb’ni ochish'},{command:'settings',description:'Eslatmalar va sozlamalar'},{command:'stop',description:'Eslatmalarni o‘chirish'},{command:'reset',description:'Parolni tiklash'},{command:'help',description:'Yordam'}]});
console.log('Webhook, menu and commands configured for '+c.botUsername);
