import {chromium} from 'playwright';
import http from 'node:http';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {createDb} from '../server/db.js';
import {makeHandler} from '../server/app.js';
import {sha,randomToken} from '../server/security.js';

// Authenticated chat fixture, isolated local database; no real Telegram users or messages.
const cfg={production:false,secret:'viewport-test-secret-012345678901234',botToken:'fake-viewport-token',botUsername:'FakeBot'};
const db=await createDb(cfg,{memory:true}),ids=[randomUUID(),randomUUID()],token=randomToken(),cid=randomUUID();
for(let i=0;i<2;i++){await db.query("INSERT INTO qalb.accounts(id,username,password_hash,telegram_id,name,gender,birth_date,goal,onboarded) VALUES($1,$2,'test',$3,$4,$5,'2000-01-01','relationship',true)",[ids[i],'viewport_test_'+i,String(i+900),i?'Partner':'My Name',i?'female':'male']);}
await db.query("INSERT INTO qalb.sessions VALUES($1,$2,now()+interval '1 day')",[sha(token),ids[0]]);
await db.query("INSERT INTO qalb.couples(id) VALUES($1)",[cid]);
await db.query("INSERT INTO qalb.couple_members(user_id,couple_id) VALUES($1,$2),($3,$2)",[ids[0],cid,ids[1]]);
for(let i=0;i<12;i++){await db.query("INSERT INTO qalb.couple_messages(id,couple_id,author_id,body) VALUES($1,$2,$3,$4)",[randomUUID(),cid,ids[i%2],"Test xabar "+i]);}
const api=makeHandler(db,cfg,{fetcher:async()=>new Response(JSON.stringify({ok:true,result:{}}))});
const files={'/':['index.html','text/html'],'/app.js':['app.js','application/javascript'],'/stage45.js':['stage45.js','application/javascript'],'/stage2.js':['stage2.js','application/javascript'],'/style.css':['style.css','text/css'],'/image-upload.js':['image-upload.js','application/javascript'],'/vendor/heic-to.js':['vendor/heic-to.js','application/javascript']};
for(const art of ['logo','landscape'])files['/art/'+art+'.webp']=['art/'+art+'.webp','image/webp'];
const server=http.createServer(async(req,res)=>{const path=new URL(req.url,'http://localhost').pathname;if(path.startsWith('/api/'))return api(req,res);if(!files[path]){res.statusCode=404;return res.end();}res.setHeader('Content-Type',files[path][1]);res.end(await readFile(new URL('../public/'+files[path][0],import.meta.url)));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));cfg.appUrl='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.context().addCookies([{name:'qalb_session',value:token,url:cfg.appUrl}]);
 await page.route('https://telegram.org/**',r=>r.fulfill({contentType:'application/javascript',body:`
  const events = {};
  window.Telegram = { WebApp: {
   platform: 'ios',
   isExpanded: false,
   isFullscreen: false,
   safeAreaInset: {top: 0, bottom: 34, left: 0, right: 0},
   contentSafeAreaInset: {top: 0, bottom: 0, left: 0, right: 0},
   viewportHeight: 430,
   viewportStableHeight: 430,
   expands: 0,
   ready() { this.hasReadied = true; },
   setHeaderColor() { throw new Error('Unsupported color'); },
   expand() {
    if (++this.expands < 2) return;
    this.isExpanded = true;
    this.viewportHeight = this.viewportStableHeight = 790;
    this.fire('viewportChanged');
   },
   isVersionAtLeast() { return true; },
   disableVerticalSwipes() { this.swipesDisabled = true; },
   enableVerticalSwipes() { this.swipesDisabled = false; },
   onEvent(key, fn) { (events[key] ??= []).push(fn); },
   fire(key) { for (const fn of events[key] || []) fn({isStateStable: true}); }
  } };
 `}));
 await page.goto(cfg.appUrl+'/?view=chat');
 await page.locator('.s2-composer input').waitFor();
 await page.waitForFunction(()=>Telegram.WebApp.isExpanded);
 assert.deepEqual(await page.evaluate(()=>[Telegram.WebApp.expands,Telegram.WebApp.hasReadied,Telegram.WebApp.swipesDisabled]),[2,true,true]);
 const expanded=await page.evaluate(()=>{
  const rect=selector=>document.querySelector(selector).getBoundingClientRect();
  return {brandTop:rect('.brand').top,navBottom:rect('#main-nav').bottom,navTop:rect('#main-nav').top,composerBottom:rect('.s2-composer').bottom,historyHeight:rect('.s2-message-list').height};
 });
 assert.ok(expanded.brandTop<=15,'the Telegram sheet already has a native header');
 assert.ok(expanded.composerBottom<=expanded.navTop&&expanded.historyHeight>250,JSON.stringify(expanded));
 assert.ok(expanded.navBottom<=790-34&&expanded.navBottom>=790-45,JSON.stringify(expanded));
 // A swipe temporarily changes the current height. Idle navigation follows the stable height.
 await page.evaluate(()=>{Telegram.WebApp.viewportHeight=580;Telegram.WebApp.fire('viewportChanged');});
 assert.equal(await page.evaluate(()=>document.documentElement.dataset.keyboard),'false');
 assert.equal((await page.locator('#main-nav').boundingBox()).y,expanded.navTop);
 // The smaller idle sheet remains usable even if the host cannot expand it.
 await page.evaluate(()=>{Telegram.WebApp.viewportHeight=Telegram.WebApp.viewportStableHeight=430;Telegram.WebApp.fire('viewportChanged');});
 assert.ok(await page.locator('.s2-composer').evaluate(el=>el.getBoundingClientRect().bottom<390));
 await page.locator('.s2-message-list').evaluate(el=>{el.scrollTop=0;});
 await page.locator('#main-nav button[data-s2="nav:services"]').click();
 assert.equal(await page.evaluate(()=>Telegram.WebApp.swipesDisabled),false);
 assert.ok(await page.locator('#main-nav').evaluate(el=>el.getBoundingClientRect().bottom<=430-34));
 await page.locator('#main-nav button[data-s2="nav:couple"]').click();
 await page.locator('.s2-composer input').waitFor();
 await page.evaluate(()=>{
  Object.assign(Telegram.WebApp,{isFullscreen:true,viewportStableHeight:844,viewportHeight:844});
  Telegram.WebApp.safeAreaInset.top=47;
  Telegram.WebApp.contentSafeAreaInset.top=48;
  Telegram.WebApp.fire('fullscreenChanged');
 });
 assert.ok(await page.locator('.brand').evaluate(el=>el.getBoundingClientRect().top>=95));
 await page.locator('.s2-composer input').fill('Sinov xabari');
 await page.locator('#main-nav').waitFor({state:'hidden'});
 const geometry=async()=>page.evaluate(()=>{const c=document.querySelector('.s2-composer').getBoundingClientRect(),l=document.querySelector('.s2-message-list'),b=l.getBoundingClientRect(),app=document.querySelector('.app').getBoundingClientRect();return {composerBottom:c.bottom,historyBottom:b.bottom,historyHeight:b.height,historyScroll:l.scrollHeight-l.scrollTop-l.clientHeight,appBottom:app.bottom,visibleHeight:parseFloat(document.documentElement.style.getPropertyValue('--qalb-visible-height')),offsetTop:parseFloat(document.documentElement.style.getPropertyValue('--qalb-visible-top'))};});
 const check=async(height)=>{await page.waitForFunction(h=>Math.abs(document.querySelector('.s2-composer').getBoundingClientRect().bottom-h)<=12,height);const g=await geometry();assert.ok(height-g.composerBottom>=0&&height-g.composerBottom<=12,JSON.stringify(g));assert.ok(g.historyHeight>75,JSON.stringify(g));assert.ok(g.historyBottom<=g.composerBottom);console.log('chat geometry',height,JSON.stringify(g));};
 // iOS where the browser layout viewport stays tall, Telegram emits a smaller height.
 await page.evaluate(()=>{Telegram.WebApp.viewportHeight=550;Telegram.WebApp.fire('viewportChanged');});
 await check(550);
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/keyboard-telegram-550.png'});
 // Safari can pan its visual viewport while a field gains focus.
 await page.evaluate(()=>{Object.defineProperty(visualViewport,'offsetTop',{configurable:true,get:()=>32});visualViewport.dispatchEvent(new Event('scroll'));});await check(582);
 await page.evaluate(()=>{delete visualViewport.offsetTop;visualViewport.dispatchEvent(new Event('scroll'));});await check(550);
 // WebView where visualViewport itself shrinks.
 await page.evaluate(()=>{Telegram.WebApp.viewportHeight=844;Telegram.WebApp.fire('viewportChanged');});
 await page.setViewportSize({width:390,height:550});await check(550);
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/keyboard-550.png'});
 await page.locator('.s2-composer button').click();await page.getByText('Sinov xabari',{exact:true}).waitFor();
 assert.ok(await page.locator('.s2-composer input').evaluate(e=>document.activeElement===e),'send retains input focus');
 await page.setViewportSize({width:390,height:430});await check(430);
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.activeElement.blur());await page.locator('#main-nav').waitFor({state:'visible'});
 assert.equal(await page.evaluate(()=>document.documentElement.dataset.chatKeyboard),'false');
 assert.deepEqual(errors,[]);console.log('Chat keyboard viewport and send focus tests passed.');
}finally{await browser.close();await new Promise(r=>server.close(r));await db.close();}
