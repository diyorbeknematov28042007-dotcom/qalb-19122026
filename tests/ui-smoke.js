import {chromium} from 'playwright';
import http from 'node:http';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHmac} from 'node:crypto';
import {createDb} from '../server/db.js';
import {makeHandler} from '../server/app.js';
const cfg={production:false,secret:'local-ui-test-secret-012345678901234',botToken:'fake-ui-test-token',botUsername:'FakeBot'};
const db=await createDb(cfg,{memory:true});
const api=makeHandler(db,cfg,{fetcher:async()=>new Response(JSON.stringify({ok:true,result:{}}))});
const files={'/':['index.html','text/html'],'/app.js':['app.js','application/javascript'],'/stage45.js':['stage45.js','application/javascript'],'/stage2.js':['stage2.js','application/javascript'],'/style.css':['style.css','text/css'],'/image-upload.js':['image-upload.js','application/javascript'],'/vendor/heic-to.js':['vendor/heic-to.js','application/javascript']};
for(const art of ['logo','hero','talk','hearts','gift','tests','flower','landscape'])files['/art/'+art+'.webp']=['art/'+art+'.webp','image/webp'];
const csp=JSON.parse(await readFile(new URL('../vercel.json',import.meta.url),'utf8')).headers[0].headers.find(h=>h.key==='Content-Security-Policy').value;
const server=http.createServer(async(req,res)=>{const path=new URL(req.url,'http://localhost').pathname;if(path.startsWith('/api/'))return api(req,res);if(!files[path]){res.statusCode=404;return res.end();}res.setHeader('Content-Security-Policy',csp);res.setHeader('Content-Type',files[path][1]+'; charset=utf-8');res.end(await readFile(new URL('../public/'+files[path][0],import.meta.url)));});
await new Promise(r=>server.listen(0,'127.0.0.1',r));cfg.appUrl='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']});
try{
 const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,colorScheme:'light',reducedMotion:'reduce'});
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 // A synthetic Telegram object is used only in this test; production checks real signatures.
 function mockTelegram(id,first_name,start_param='',fullscreen=true){const data={auth_date:String(Math.floor(Date.now()/1000)),user:JSON.stringify({id,first_name,username:'user_'+id}),...(start_param?{start_param}:{})};const key=createHmac('sha256','WebAppData').update(cfg.botToken).digest(),hash=createHmac('sha256',key).update(Object.entries(data).sort().map(([k,v])=>k+'='+v).join('\n')).digest('hex');const initData=new URLSearchParams({...data,hash}).toString();return 'window.Telegram={WebApp:{platform:"ios",initData:'+JSON.stringify(initData)+',initDataUnsafe:'+JSON.stringify({start_param})+',isFullscreen:'+fullscreen+',safeAreaInset:{top:'+(fullscreen?47:0)+',bottom:34,left:0,right:0},contentSafeAreaInset:{top:'+(fullscreen?48:0)+',bottom:0,left:0,right:0},viewportHeight:844,ready(){},expand(){},onEvent(){},BackButton:{visible:false,onClick(fn){this.callback=fn},show(){this.visible=true},hide(){this.visible=false}},close(){window.testMiniAppClosed=true}}};';}
 // Simulate a picker-owned iOS temporary file lease: reading must finish while
 // the original input still owns the selected File. This catches early reset bugs.
 await page.addInitScript(()=>{
  const original=FileReader.prototype.readAsArrayBuffer;window.photoLeaseChecks=[];
  const picked=new WeakMap();
  document.addEventListener('input',ev=>{const input=ev.target;if(input instanceof HTMLInputElement&&input.type==='file'&&input.files[0])picked.set(input.files[0],input);},true);
  FileReader.prototype.readAsArrayBuffer=function(file){
   const input=picked.get(file);if(input){window.photoLeaseChecks.push({name:file.name,held:input.files[0]===file});this.addEventListener('progress',()=>window.photoLeaseChecks.push({name:file.name,held:input.files[0]===file}),{once:true});}
   return original.call(this,file);
  };
 });
 await page.route('https://telegram.org/**',r=>r.fulfill({contentType:'application/javascript',body:mockTelegram(999999,'UI Test')}));
 await page.goto(cfg.appUrl);
 await page.getByRole('heading',{name:'Kirish'}).waitFor();
 await page.locator('#app-close').click();
 assert.equal(await page.evaluate(()=>window.testMiniAppClosed),true);
 await page.getByRole('button',{name:'Parolni unutdingizmi?'}).click();
 assert.equal(await page.evaluate(()=>Telegram.WebApp.BackButton.visible),true);
 await page.evaluate(()=>Telegram.WebApp.BackButton.callback());
 await page.getByRole('heading',{name:'Kirish'}).waitFor();
 assert.equal(await page.evaluate(()=>Telegram.WebApp.BackButton.visible),false);
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/qalb-login.png',fullPage:true});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 assert.ok(await page.locator('.brand').evaluate(e=>e.getBoundingClientRect().top>=95));
 assert.ok(await page.getByRole('button',{name:'Ro‘yxatdan o‘tish',exact:true}).evaluate(e=>e.getBoundingClientRect().bottom<=innerHeight-34));
 assert.equal(await page.locator('[data-act="telegram"] svg').count(),1);
 await page.getByRole('button',{name:'Ro‘yxatdan o‘tish',exact:true}).click();
 await page.locator('#username').fill('ui_test');
 await page.locator('#password').fill('strong-pass-123');
 await page.locator('#confirm').fill('strong-pass-123');
 await page.getByRole('button',{name:'Davom etish'}).click();
 await page.getByRole('heading',{name:'Telegram akkauntini bog‘lang'}).waitFor();
 await page.getByRole('button',{name:'Telegram orqali tasdiqlash'}).click();
 await page.locator('#name').fill('Aziza');
 await page.getByRole('button',{name:'Davom etish'}).click();
 await page.locator('#gender').selectOption('female');await page.locator('#birthDate').fill('2000-01-01');
 await page.getByRole('button',{name:'Davom etish'}).click();
 await page.getByRole('button',{name:/Hayz siklini kuzatish/}).click();
 const response=page.waitForResponse(r=>r.url().endsWith('/api/invite/create')&&r.ok());
 await page.getByRole('button',{name:'Taklif yuborish',exact:true}).click();await page.locator('.code').waitFor();const invitation=await (await response).json();
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/qalb-pair.png',fullPage:true});
 await page.getByRole('button',{name:'Hozircha o‘tkazib yuborish'}).click();
 await page.getByRole('button',{name:'Asosiy oynani ochish'}).click();await page.locator('#profile-nav').click();
 await page.getByRole('heading',{name:'Aziza'}).waitFor();
 const avatarChooser=page.waitForEvent('filechooser');await page.locator('#avatar-file').click();await (await avatarChooser).setFiles(new URL('./fixtures/phone.heic',import.meta.url).pathname);await page.locator('#avatar-file[aria-label="Rasmni almashtirish"]').waitFor();assert.equal(await page.locator('.profile-head .avatar img').count(),1);assert.ok(await page.evaluate(()=>window.photoLeaseChecks.length>=1&&window.photoLeaseChecks.every(v=>v.held)));
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await page.reload();await page.locator('#profile-nav').waitFor();await page.locator('#profile-nav').click();await page.getByRole('heading',{name:'Aziza'}).waitFor();
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/qalb-profile.png',fullPage:true});
 assert.ok(await page.getByText('@user_999999',{exact:true}).isVisible());
 // Recipient opens a Telegram startapp link directly; no manual code input.
 const token=new URL(invitation.link).searchParams.get('startapp');
 const recipient=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 recipient.on('pageerror',e=>errors.push(e.message));
 await recipient.route('https://telegram.org/**',r=>r.fulfill({contentType:'application/javascript',body:mockTelegram(999998,'Partner Test',token,false)}));
 await recipient.goto(cfg.appUrl+'/?tgWebAppStartParam='+token);
 await recipient.getByText('Juftlikka taklif olgansiz').waitFor();
 await recipient.getByRole('button',{name:'Telegram orqali kirish'}).click();
 await recipient.getByRole('heading',{name:'Ro‘yxatdan o‘tish'}).waitFor();
 await recipient.getByText('@user_999998',{exact:true}).waitFor();
 await recipient.locator('#username').fill('partner_test');await recipient.locator('#password').fill('secure-password-123');await recipient.locator('#confirm').fill('secure-password-123');
 await recipient.getByRole('button',{name:'Davom etish'}).click();await recipient.locator('#name').fill('Aziz');await recipient.getByRole('button',{name:'Davom etish'}).click();
 await recipient.locator('#gender').selectOption('male');await recipient.locator('#birthDate').fill('2000-02-02');await recipient.getByRole('button',{name:'Davom etish'}).click();
 await recipient.getByRole('button',{name:/Juftimni qo‘llab-quvvatlash/}).click();await recipient.getByRole('heading',{name:'Sizni juftlikka taklif qilishdi'}).waitFor();
 assert.ok(await recipient.getByText('Aziza',{exact:true}).isVisible());assert.equal(await recipient.locator('#value').count(),0);
 if(process.env.SCREENSHOT_DIR)await recipient.screenshot({path:process.env.SCREENSHOT_DIR+'/qalb-invite.png',fullPage:true});
 await recipient.getByRole('button',{name:'Taklifni qabul qilish'}).click();await recipient.getByRole('button',{name:'Asosiy oynani ochish'}).click();await recipient.locator('#main-nav').getByRole('button',{name:'Juftlik'}).click();await recipient.getByRole('heading',{name:'Aziz & Aziza'}).waitFor();assert.equal(await recipient.locator('.s2-avatars img').count(),1);
 await page.reload();await page.locator('#main-nav').waitFor();await page.getByRole('heading',{name:/Salom, Aziza/}).waitFor();
 await page.getByRole('button',{name:'Siklni sozlash'}).click();await page.locator('dialog input[name=lastStart]').fill(new Date(Date.now()-5*86400000).toISOString().slice(0,10));await page.locator('dialog').getByRole('button',{name:'Saqlash'}).click();
 await page.locator('.s2-cycle-ring').waitFor();if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/home-clean.png',fullPage:true});await page.getByRole('button',{name:'Qayd qo‘shish'}).click();await page.locator('dialog select[name=mood]').selectOption('happy');await page.locator('dialog textarea[name=note]').fill('My private note');await page.locator('dialog').getByRole('button',{name:'Saqlash'}).click();await page.getByText('My private note',{exact:true}).waitFor();
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/stage2-home.png',fullPage:true});
 await page.locator('#main-nav').getByRole('button',{name:'Taqvim'}).click();await page.locator('.s2-month-grid').waitFor();
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/stage2-calendar.png',fullPage:true});
 await page.locator('#main-nav').getByRole('button',{name:'Juftlik'}).click();await page.getByRole('heading',{name:'Aziza & Aziz'}).waitFor();await page.locator('.s2-composer input').fill('Salom, Aziz');await page.locator('#main-nav').waitFor({state:'hidden'});
 // Emulate the iPhone keyboard reducing Telegram's visible viewport. The composer
 // must sit directly at its bottom, without the previous empty 130px strip.
 await page.setViewportSize({width:390,height:550});
 await page.waitForFunction(()=>document.documentElement.dataset.chatKeyboard==='true'&&Math.abs(document.querySelector('.s2-composer').getBoundingClientRect().bottom-innerHeight)<=12);
 const kb=await page.evaluate(()=>{const c=document.querySelector('.s2-composer').getBoundingClientRect(),l=document.querySelector('.s2-message-list').getBoundingClientRect();return {composerBottom:c.bottom,historyBottom:l.bottom,historyHeight:l.height,viewport:innerHeight};});
 assert.ok(kb.viewport-kb.composerBottom>=0&&kb.viewport-kb.composerBottom<=12);assert.ok(kb.historyHeight>100);assert.ok(kb.historyBottom<=kb.composerBottom);
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/keyboard-550.png'});
 await page.locator('.s2-composer button').click();await page.getByText('Salom, Aziz',{exact:true}).waitFor();
 assert.ok(await page.locator('.s2-composer input').evaluate(e=>document.activeElement===e));
 await page.setViewportSize({width:390,height:430});await page.waitForFunction(()=>Math.abs(document.querySelector('.s2-composer').getBoundingClientRect().bottom-innerHeight)<=12);
 await page.setViewportSize({width:390,height:844});await page.evaluate(()=>document.activeElement.blur());await page.locator('#main-nav').waitFor({state:'visible'});
 await recipient.getByRole('button',{name:'Yangilash'}).click();await recipient.getByText('Salom, Aziz',{exact:true}).waitFor();
 if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/stage2-couple.png',fullPage:true});
 await page.getByRole('button',{name:'Wishlist',exact:true}).click();await page.getByRole('button',{name:'Istak qo‘shish',exact:true}).last().click();await page.locator('dialog input[name=title]').fill('Birga sayr qilish');await page.locator('dialog input[name=link]').fill('https://example.com/wish');await page.locator('dialog input[name=image]').setInputFiles({name:'broken.jpg',mimeType:'image/jpeg',buffer:Buffer.from('not a photo')});await page.locator('dialog .image-error').waitFor();
 const wishChooser=page.waitForEvent('filechooser');await page.locator('dialog input[name=image]').click();await (await wishChooser).setFiles(new URL('./fixtures/phone.heic',import.meta.url).pathname);await page.locator('dialog [data-image-preview]').waitFor({state:'visible'});assert.equal(await page.locator('dialog input[name=image]').inputValue(),'');
 // Re-select the same file without closing the sheet; the native input must be reusable.
 const repeatChooser=page.waitForEvent('filechooser');await page.locator('dialog input[name=image]').click();await (await repeatChooser).setFiles(new URL('./fixtures/phone.heic',import.meta.url).pathname);await page.locator('dialog [data-image-preview]').waitFor({state:'visible'});await page.locator('dialog').getByRole('button',{name:'Saqlash'}).click();await page.getByText('Birga sayr qilish',{exact:true}).waitFor();await page.locator('.s2-wish-photo').waitFor();await page.waitForFunction(()=>document.querySelector('.s2-wish-photo')?.naturalWidth>0);await recipient.getByRole('button',{name:'Wishlist',exact:true}).click();await recipient.getByText('Birga sayr qilish',{exact:true}).waitFor({timeout:16000});await recipient.waitForFunction(()=>document.querySelector('.s2-wish-photo')?.naturalWidth>0);
 await page.getByRole('button',{name:'Xotiralar',exact:true}).click();await page.getByRole('button',{name:'Xotira qo‘shish',exact:true}).last().click();await page.locator('dialog input[name=title]').fill('Birga piknik');await page.locator('dialog input[name=link]').fill('https://example.com/memory');await page.locator('dialog').getByRole('button',{name:'Saqlash'}).click();await page.getByText('Birga piknik',{exact:true}).waitFor();assert.equal(await page.locator('.s2-memory a').getAttribute('href'),'https://example.com/memory');
 await page.locator('#main-nav').getByRole('button',{name:'Xizmatlar'}).click();await page.getByRole('button',{name:'Boshlash'}).click();await page.locator('.s2-game-playing').waitFor();await page.getByRole('button',{name:'Keyingi savol'}).click();await page.getByRole('button',{name:'Orqaga'}).click();
 assert.equal(await page.locator('.s2-game-tile').count(),4);await page.getByRole('button',{name:'Birgalikdagi testlar'}).click();for(let i=0;i<5;i++)await page.getByRole('button',{name:'Ha',exact:true}).click();await page.getByRole('heading',{name:'Suhbat yakunlandi'}).waitFor();await page.getByRole('button',{name:'Orqaga'}).click();
 await page.waitForTimeout(2750);if(process.env.SCREENSHOT_DIR)await page.screenshot({path:process.env.SCREENSHOT_DIR+'/stage2-services.png',fullPage:true});
 for(const tab of ['Asosiy','Taqvim','Juftlik','Xizmatlar']){await page.locator('#main-nav').getByRole('button',{name:tab}).click();assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);const bottom=await page.locator('#main-nav').boundingBox();assert.ok(bottom.y+bottom.height<=844-34);}
 // Stage 04–05 end-to-end mobile controls, two-account sync, and actual HEIC album upload.
 const s45=page.locator('.s45-sheet');await page.locator('#main-nav').getByRole('button',{name:'Asosiy'}).click();
 await page.locator('[data-s45="checkin"]').click();await s45.locator('[name=mood]').selectOption('happy');await s45.locator('[name=need]').selectOption('talk');await s45.locator('[name=shared]').check();await s45.getByRole('button',{name:'Saqlash'}).click();await s45.waitFor({state:'hidden'});await page.locator('.s45-rhythm').getByText('Xursand',{exact:true}).waitFor();
 await page.locator('[data-s45="start-date"]').click();await s45.locator('[name=day]').fill('2025-01-01');await s45.getByRole('button',{name:'Saqlash'}).click();await s45.waitFor({state:'hidden'});
 await page.locator('#main-nav').getByRole('button',{name:'Taqvim'}).click();await page.locator('[data-s45^="event:plan:"]').click();await s45.locator('[name=title]').fill('Sinov rejasi');await s45.getByRole('button',{name:'Saqlash'}).click();await s45.waitFor({state:'hidden'});await page.getByText('Sinov rejasi',{exact:true}).waitFor();assert.ok(await page.locator('.s45-event-day').count()>0);
 await page.locator('#main-nav').getByRole('button',{name:'Juftlik'}).click();await page.getByRole('button',{name:'Xotiralar',exact:true}).click();await page.locator('[data-s45="photo-open"]').last().click();await s45.locator('[name=title]').fill('Sinov foto');await s45.locator('.image-paste summary').click();
 const heic=await readFile(new URL('./fixtures/phone.heic',import.meta.url));
 await s45.locator('[data-image-paste]').evaluate((field,bytes)=>{
  const data=new DataTransfer();data.items.add(new File([new Uint8Array(bytes)],'phone.heic',{type:'image/heic'}));
  field.dispatchEvent(new ClipboardEvent('paste',{clipboardData:data,bubbles:true,cancelable:true}));
 },Array.from(heic));
 await s45.locator('.s45-upload-preview').waitFor();await s45.getByRole('button',{name:'Saqlash'}).click();await s45.waitFor({state:'hidden'});await page.waitForFunction(()=>document.querySelector('.s45-photo img')?.naturalWidth>0);assert.ok(await page.evaluate(()=>window.photoLeaseChecks.length>=3&&window.photoLeaseChecks.every(v=>v.held)));
 await page.locator('#main-nav').getByRole('button',{name:'Xizmatlar'}).click();await page.locator('[data-s45="game:roulette"]').click();await s45.locator('[data-s45="spin"]').click();await s45.locator('[data-s45="roulette-share"]').waitFor();await s45.locator('[data-s45="close"]').click();
 await page.locator('[data-s45="game:date"]').click();await s45.getByRole('button',{name:'G‘oya topish'}).click();await s45.locator('[data-s45="idea-plan"]').click();await s45.locator('[name=title]').waitFor();await s45.getByRole('button',{name:'Orqaga'}).click();await s45.getByRole('button',{name:'G‘oya topish'}).waitFor();await s45.getByRole('button',{name:'Yopish'}).click();await s45.waitFor({state:'hidden'});
 await page.locator('[data-s45="game:challenge"]').click();await s45.locator('[data-s45="challenge-start"]').click();await s45.locator('[data-s45="mark:1"]').click();await s45.locator('.s45-challenge-summary').getByText(/1\/30/).first().waitFor();await s45.locator('[data-s45="close"]').click();
 await page.locator('[data-s45="game:know"]').click();await s45.locator('[name=answer]').selectOption('2');await s45.locator('[name=guess]').selectOption('1');await s45.getByRole('button',{name:'Javob berish'}).click();await s45.getByText('Juftingizning javobini kutyapmiz…').waitFor();await s45.locator('[data-s45="close"]').click();
 await recipient.locator('#main-nav').getByRole('button',{name:'Xizmatlar'}).click();const rs=recipient.locator('.s45-sheet');await recipient.locator('[data-s45="game:know"]').click();await rs.locator('[name=answer]').selectOption('1');await rs.locator('[name=guess]').selectOption('2');await rs.getByRole('button',{name:'Javob berish'}).click();await rs.getByText('To‘g‘ri topdingiz!').waitFor();await rs.locator('[data-s45="close"]').click();
 console.log('Stage 04–05 mobile controls, HEIC album, calendar and shared game passed.');
 const navBounds=await page.locator('#main-nav').boundingBox();assert.ok(navBounds.y+navBounds.height<=844-34);assert.ok(navBounds.x>=0);

 // Small handset and collapsed sheet: safe padding, scrollable form, no horizontal overflow.
 const small=await browser.newPage({viewport:{width:320,height:568},isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 await small.route('https://telegram.org/**',r=>r.fulfill({contentType:'application/javascript',body:mockTelegram(999997,'Small','',false)}));await small.goto(cfg.appUrl);await small.getByRole('heading',{name:'Kirish'}).waitFor();
 assert.equal(await small.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
 await small.getByRole('button',{name:'Ro‘yxatdan o‘tish',exact:true}).scrollIntoViewIfNeeded();
 assert.ok(await small.getByRole('button',{name:'Ro‘yxatdan o‘tish',exact:true}).isVisible());
 assert.deepEqual(errors,[]);console.log('Stage 01 + 02: safe area, 320px layout, onboarding, private calendar, couple chat/wishlist/memories and games passed.');
}finally{await browser.close();await new Promise(r=>server.close(r));await db.close();}
