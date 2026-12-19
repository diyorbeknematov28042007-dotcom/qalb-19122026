import { randomBytes } from 'node:crypto';
export function config(env=process.env) {
 const production=env.NODE_ENV==='production'||!!env.VERCEL;
 const c={production, appUrl:(env.APP_URL||'http://localhost:3000').replace(/\/$/,''), secret:env.APP_SECRET||randomBytes(32).toString('hex'), databaseUrl:env.DATABASE_URL||'', databaseCa:env.DATABASE_CA||'', botToken:env.TELEGRAM_BOT_TOKEN||'', oidcClientId:env.TELEGRAM_OIDC_CLIENT_ID||'', oidcClientSecret:env.TELEGRAM_OIDC_CLIENT_SECRET||'', botUsername:(env.TELEGRAM_BOT_USERNAME||'').replace(/^@/,''), webhookSecret:env.TELEGRAM_WEBHOOK_SECRET||'', cronSecret:env.CRON_SECRET||'', schedulerSecret:env.QALB_SCHEDULER_SECRET||'', port:Number(env.PORT||3000)};
 if(production && (!c.databaseUrl || !env.APP_SECRET || env.APP_SECRET.length<32 || !c.appUrl.startsWith('https://'))) throw Error('Production requires DATABASE_URL, APP_SECRET (32+ chars), HTTPS APP_URL');
 return c;
}
