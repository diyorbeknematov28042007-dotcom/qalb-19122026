import {createStage2,avatarMarkup} from './stage2.js';
import {prepareImage,IMAGE_ACCEPT,imageProgress,imageError,imagePasteMarkup,bindImagePaste,openPhotoBrowser} from './image-upload.js';
const root=document.querySelector('#screen'),langButton=document.querySelector('#lang'),appShell=document.querySelector('.app'),notice=document.querySelector('#notice'),mainNav=document.querySelector('#main-nav'),profileNav=document.querySelector('#profile-nav');
const tg=window.Telegram?.WebApp;
const backButton=document.querySelector('#app-back'),closeButton=document.querySelector('#app-close');
const isMini=!!(tg?.initData||(tg?.platform&&tg.platform!=='unknown'));
const doc=document.documentElement;
function syncInsets(){
 if(!isMini)return;
 doc.dataset.telegram='true';
 doc.dataset.fullscreen=String(!!tg.isFullscreen);
 for(const side of ['top','bottom','left','right']){
  for(const [key,obj] of [['device',tg.safeAreaInset],['content',tg.contentSafeAreaInset]]){
   const property='--qalb-'+key+'-'+side;
   const value=obj?.[side];
   if(Number.isFinite(value)&&value>=0)doc.style.setProperty(property,value+'px');
   else doc.style.removeProperty(property);
  }
 }
 const height=telegramHeight('viewportStableHeight')||telegramHeight('viewportHeight');
 if(height)doc.style.setProperty('--qalb-viewport-height',height+'px');
 else doc.style.removeProperty('--qalb-viewport-height');
}
function telegramHeight(key){
 const height=tg?.[key];
 return isMini&&Number.isFinite(height)&&height>0?height:0;
}
function telegramColors(shade){
 if(!isMini)return;
 for(const method of ['setHeaderColor','setBackgroundColor','setBottomBarColor']){
  try{tg[method]?.(shade);}catch{}
 }
}
const dict={
 welcome:['Xush kelibsiz','Добро пожаловать'],tagline:['O‘zingizni anglang. Bir-biringizni tushuning.','Понимайте себя и друг друга.'],login:['Kirish','Войти'],register:['Ro‘yxatdan o‘tish','Регистрация'],username:['Login','Логин'],password:['Parol','Пароль'],confirm:['Parolni tasdiqlang','Повторите пароль'],show:['Ko‘rsatish','Показать'],hide:['Yashirish','Скрыть'],telegram:['Telegram orqali kirish','Войти через Telegram'],tgLink:['Telegram akkauntini bog‘lang','Привяжите Telegram'],tgDesc:['Akkauntingizga Telegram orqali xavfsiz kirish uchun uni bog‘lang.','Привяжите Telegram для безопасного входа в аккаунт.'],tgConnect:['Telegram orqali tasdiqlash','Подтвердить через Telegram'],tgMissing:['Telegram integratsiyasi hali sozlanmagan.','Интеграция Telegram пока не настроена.'],forgot:['Parolni unutdingizmi?','Забыли пароль?'],or:['yoki','или'],next:['Davom etish','Продолжить'],name:['Sizni kim deb chaqiraylik?','Как к вам обращаться?'],nameField:['Ism yoki taxallus','Имя или псевдоним'],about:['O‘zingiz haqingizda','О себе'],gender:['Jins','Пол'],female:['Ayol','Женский'],male:['Erkak','Мужской'],other:['Ko‘rsatmaslik','Не указывать'],birth:['Tug‘ilgan sana','Дата рождения'],goal:['Maqsadingiz qanday?','Ваша цель?'],cycle:['Hayz siklini kuzatish','Отслеживать цикл'],planning:['Homiladorlikni rejalashtirish','Планировать беременность'],pregnancy:['Homiladorlikni kuzatish','Отслеживать беременность'],relationship:['Juftlik munosabatlari','Отношения в паре'],support:['Juftimni qo‘llab-quvvatlash','Поддерживать партнёра'],wellness:['Shaxsiy salomatlik','Личное здоровье'],fatherhood:['Otalikka tayyorgarlik','Подготовка к отцовству'],pair:['Juftingizni qo‘shing','Добавьте партнёра'],pairDesc:['Juftingizga taklif yuboring. Har biringiz alohida akkauntdan foydalanasiz.','Пригласите партнёра. У каждого будет свой аккаунт.'],create:['Taklif yaratish','Создать приглашение'],haveCode:['Menda taklif kodi bor','У меня есть код'],skip:['Hozircha o‘tkazib yuborish','Пока пропустить'],code:['Taklif kodi','Код приглашения'],share:['Telegram orqali yuborish','Отправить в Telegram'],copy:['Havolani nusxalash','Скопировать ссылку'],copied:['Nusxalandi','Скопировано'],expires:['Taklif 24 soat amal qiladi.','Приглашение действует 24 часа.'],cancel:['Bekor qilish','Отменить'],accept:['Taklifni qabul qilish','Принять приглашение'],reject:['Rad etish','Отклонить'],inviteTitle:['Sizni juftlikka taklif qilishdi','Вас пригласили в пару'],privacy:['Shaxsiy ma’lumotlaringiz juftingizga avtomatik ulashilmaydi.','Личные данные не передаются партнёру автоматически.'],ready:['Hammasi tayyor!','Всё готово!'],readyDesc:['Profilingiz muvaffaqiyatli yaratildi.','Ваш профиль создан.'],openProfile:['Profilni ochish','Открыть профиль'],profile:['Profil','Профиль'],edit:['Tahrirlash','Редактировать'],save:['Saqlash','Сохранить'],saved:['Saqlandi','Сохранено'],paired:['Juftlik bog‘langan','Пара подключена'],unpaired:['Juftlik bog‘lanmagan','Партнёр не подключён'],leave:['Juftlikni uzish','Разъединить пару'],leaveConfirm:['Juftlik uzilsa umumiy suhbat, istaklar va xotiralar ikkala akkaunt uchun o‘chiriladi. Davom etamizmi?','Общий чат, желания и воспоминания будут удалены для обоих. Продолжить?'],notify:['Eslatmalar','Напоминания'],notifyDesc:['Telegram orqali maxfiy, umumiy eslatmalar.','Приватные общие напоминания через Telegram.'],time:['Eslatma vaqti','Время напоминания'],security:['Xavfsizlik','Безопасность'],changePassword:['Parolni o‘zgartirish','Изменить пароль'],currentPassword:['Joriy parol','Текущий пароль'],newPassword:['Yangi parol','Новый пароль'],logout:['Chiqish','Выйти'],delete:['Akkauntni o‘chirish','Удалить аккаунт'],deleteDesc:['Profil va bog‘lanishlaringiz o‘chiriladi. Bu amalni qaytarib bo‘lmaydi.','Профиль и связи будут удалены. Это действие необратимо.'],reset:['Parolni tiklash','Восстановить пароль'],resetDesc:['Bog‘langan Telegram akkauntingiz orqali parolni tiklang.','Восстановите пароль через привязанный Telegram.'],openBot:['Botni ochish','Открыть бота'],notMatch:['Parollar mos emas.','Пароли не совпадают.'],choose:['Tanlang','Выберите'],error:['Xatolik yuz berdi. Qayta urinib ko‘ring.','Произошла ошибка. Попробуйте ещё раз.'],back:['Orqaga','Назад'],stage:['Asosiy oyna va taqvim keyingi bosqichda qo‘shiladi.','Главный экран и календарь будут добавлены позже.'],footer:['Salomatlik · Muhabbat · Oila','Здоровье · Любовь · Семья']
};
Object.assign(dict,{openHome:['Asosiy oynani ochish','На главный экран'],pairHeading:['Juftlik','Пара'],reminderOn:['Yoqilgan','Включено'],reminderOff:['O‘chirilgan','Выключено'],tgRegister:['Telegram orqali ro‘yxatdan o‘tish','Регистрация через Telegram'],inviteReceived:['Juftlikka taklif olgansiz','У вас приглашение в пару'],inviteSignIn:['Davom etish uchun o‘z akkauntingizga kiring.','Войдите в свой аккаунт, чтобы продолжить.'],inviteLoading:['Taklif tekshirilmoqda…','Проверяем приглашение…'],inviteInput:['Kod yoki taklif havolasi','Код или ссылка приглашения'],inviteInputHint:['6 xonali kod yoki havolani kiriting','Введите 6 цифр или ссылку'],tgAccount:['Bog‘langan Telegram','Привязанный Telegram'],tgVerified:['Telegram tasdiqlangan','Telegram подтверждён'],refreshAccount:['Yangilash','Обновить'],pairSend:['Taklif yuborish','Отправить приглашение'],copyCode:['Kodni nusxalash','Скопировать код'],linkReady:['Juftingiz havolani ochsa, taklif avtomatik chiqadi.','Партнёр откроет ссылку и увидит приглашение.'],reminderSettings:['Eslatmalar sozlamalari','Настройки напоминаний'],inviteAlready:['Avval joriy juftlikni uzing.','Сначала разъедините текущую пару.'],loading:['Yuklanmoqda…','Загрузка…']});
Object.assign(dict,{avatarAdd:['Rasm qo‘yish','Добавить фото'],avatarChange:['Rasmni almashtirish','Изменить фото'],avatarRemove:['Rasmni olib tashlash','Удалить фото'],avatarPrivacy:['Tanlangan surat sizga va bog‘langan juftingizga ko‘rinadi.','Выбранное фото видно вам и вашему партнёру.'],avatarInvalid:['Rasmni ochib bo‘lmadi. JPEG yoki PNG tanlang.','Не удалось открыть фото. Выберите JPEG или PNG.']});
Object.assign(dict,{coupleNotifications:['Juftlik bildirishnomalari','Уведомления пары'],coupleNotifyHint:['Yangi xabar, istak yoki xotira yangilansa bot xabar beradi. Botni avval ishga tushiring.','Бот сообщит о новых сообщениях, желаниях и воспоминаниях. Сначала запустите бота.'],dailyReminder:['Kunlik eslatma','Ежедневное напоминание']});
let language=localStorage.getItem('qalb-lang')==='ru'?'ru':'uz',user=null,config={},page='login',busy=false,verified=false,invite=null,preview=null,returnPage='profile',onboarding=false,doneScreen=false,registrationAccount=null,refreshingAccount=false;
let pendingInvite=sessionStorage.getItem('qalb-invite')||'',resetToken='',requestedView=sessionStorage.getItem('qalb-view')||'';
const url=new URL(location.href);
function inviteValue(value){
 let v=String(value||'').trim();
 try{const parsed=new URL(v);v=parsed.searchParams.get('startapp')||parsed.searchParams.get('invite')||'';}catch{}
 v=v.replace(/^invite_/,'');return /^(?:\d{6}|[A-Za-z0-9_-]{43})$/.test(v)?v:'';
}
function retainInvite(value){const v=inviteValue(value);if(v){pendingInvite=v;sessionStorage.setItem('qalb-invite',v);}}
retainInvite(url.searchParams.get('invite'));retainInvite(url.searchParams.get('tgWebAppStartParam'));retainInvite(tg?.initDataUnsafe?.start_param);
if(['pair','reminders','profile','home','chat','wishlist','memories'].includes(url.searchParams.get('view'))){requestedView=url.searchParams.get('view');sessionStorage.setItem('qalb-view',requestedView);}
if(url.searchParams.has('invite')||url.searchParams.has('view')){url.searchParams.delete('invite');url.searchParams.delete('view');history.replaceState(null,'',url.pathname+url.search+url.hash);}
if(location.hash.startsWith('#reset=')){resetToken=location.hash.slice(7);history.replaceState(null,'',location.pathname+location.search);}
const t=k=>dict[k]?.[language==='ru'?1:0]||k;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const telegramIcon='<svg class="tg-icon" aria-hidden="true" viewBox="0 0 24 24" fill="currentColor"><path d="M21.6 3.5 2.7 10.8c-1 .4-.9 1 .2 1.3l4.8 1.5 1.8 5.5c.2.6.7.7 1.1.3l2.6-2.5 5.1 3.8c.7.5 1.2.2 1.4-.6l3.2-15.3c.2-1-.4-1.7-1.3-1.3zM9.2 13.3l9.6-6c.5-.3.8 0 .4.4l-7.9 7.2-.4 3.3-1.7-4.9z"/></svg>';
const eyeIcon=hidden=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>'+(hidden?'':'<path d="m3 3 18 18"/>')+'</svg>';
const btn=(label,act,cls='primary')=>'<button type="button" class="'+cls+'" data-act="'+act+'">'+((act==='telegram'||act==='telegram-oidc'||act==='share')?telegramIcon:'')+esc(t(label))+'</button>';
const submit=label=>'<button class="primary" type="submit">'+esc(t(label))+'</button>';
const field=(name,label,value='',type='text',attrs='')=>'<div class="field"><label for="'+name+'">'+esc(t(label))+'</label><div class="input-row"><input id="'+name+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" '+attrs+' required>'+ (type==='password'?'<button type="button" class="eye" data-act="eye" aria-label="'+t('show')+'">'+eyeIcon(true)+'</button>':'') +'</div></div>';
const error='<div class="error" role="alert"></div>';
const form=(id,body)=>'<form class="form" data-form="'+id+'">'+body+error+'</form>';
function showNotice(msg){notice.textContent=msg;notice.hidden=false;clearTimeout(showNotice.timer);showNotice.timer=setTimeout(()=>notice.hidden=true,2600);}
async function api(path,data){const options=data===undefined?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)};const r=await fetch('/api/'+path,{credentials:'same-origin',...options});let j;try{j=await r.json();}catch{throw Error(t('error'));}if(!r.ok)throw Error(j.error||t('error'));return j;}
function setUser(u){user=u;if(u)registrationAccount=null;if(u?.language){language=u.language;localStorage.setItem('qalb-lang',language);} }
const stage2=createStage2({root,nav:mainNav,api,go,getUser:()=>user,getLanguage:()=>language,paint:()=>render(),notice:showNotice,onNavigationChange:syncNavigation});
profileNav.addEventListener('click',()=>go('profile'));
backButton.addEventListener('click',goBack);
closeButton.addEventListener('click',()=>tg?.close?.());
appShell.querySelector('.brand a').addEventListener('click',e=>{if(user?.onboarded){e.preventDefault();go('home');}});
let avatarRequest=0,avatarUploading=false;
let keyboardTimer,profileReturn='home',viewportFrame=0,restingHeight=0,restingWidth=0;
let chatSwipesDisabled=false;
function syncChatSwipes(chatOpen){
 if(!isMini||chatOpen===chatSwipesDisabled||!tg.isVersionAtLeast?.('7.7'))return;
 try{
  if(chatOpen)tg.disableVerticalSwipes();
  else tg.enableVerticalSwipes();
  chatSwipesDisabled=chatOpen;
 }catch{}
}
function keyboardInsets(){
 const vv=window.visualViewport,focus=document.activeElement,focused=focus?.matches('textarea,input:not([type]),input[type=text],input[type=password],input[type=email],input[type=search],input[type=tel],input[type=url],input[type=number]');
 const layoutHeight=window.innerHeight;
 const visualHeight=vv?.height>0&&(!vv.scale||vv.scale===1)?vv.height:layoutHeight;
 const stableHeight=telegramHeight('viewportStableHeight')||telegramHeight('viewportHeight')||layoutHeight;
 const visibleHeight=Math.min(layoutHeight,visualHeight,telegramHeight('viewportHeight')||layoutHeight);
 const visibleTop=Math.max(0,Math.min(vv?.offsetTop||0,layoutHeight-visibleHeight));
 const widthChanged=restingWidth!==window.innerWidth;
 if(widthChanged){restingHeight=Math.min(layoutHeight,stableHeight);restingWidth=window.innerWidth;}
 // A shorter Telegram sheet is only keyboard occlusion after a text field was focused.
 const wasKeyboard=doc.dataset.keyboard==='true'&&!widthChanged;
 const shrunk=(focused||wasKeyboard)&&(Math.max(restingHeight,stableHeight)-visibleHeight>80||layoutHeight-visualHeight>80);
 if(!focused&&!shrunk)restingHeight=Math.min(layoutHeight,stableHeight);
 const keyboard=!!focused||!!shrunk;
 const chat=root.querySelector('.s2-screen[data-chat="true"]');
 const chatKeyboard=!!chat&&(!!focus?.closest('.s2-composer')||shrunk);
 const list=chat?.querySelector('.s2-message-list');
 const nearBottom=list&&list.scrollHeight-list.scrollTop-list.clientHeight<80;
 const chatHeight=chatKeyboard?visibleHeight:Math.min(layoutHeight,stableHeight);
 const changed=doc.dataset.chatKeyboard!==String(chatKeyboard)||doc.style.getPropertyValue('--qalb-chat-height')!==chatHeight+'px'||doc.style.getPropertyValue('--qalb-visible-top')!==visibleTop+'px';
 appShell.dataset.keyboard=String(keyboard);doc.dataset.keyboard=String(keyboard);
 doc.dataset.chat=String(!!chat);doc.dataset.chatKeyboard=String(chatKeyboard);doc.dataset.keyboardOccluded=String(!!shrunk);
 doc.dataset.shortChat=String(chatHeight<440);
 doc.style.setProperty('--qalb-visible-height',visibleHeight+'px');doc.style.setProperty('--qalb-visible-top',visibleTop+'px');
 doc.style.setProperty('--qalb-chat-height',chatHeight+'px');
 syncChatSwipes(!!chat);
 if(list&&changed&&nearBottom){
  cancelAnimationFrame(viewportFrame);
  viewportFrame=requestAnimationFrame(()=>{list.scrollTop=list.scrollHeight;});
 }
 clearTimeout(keyboardTimer);
 if(!chatKeyboard&&shrunk&&focused){
  keyboardTimer=setTimeout(()=>document.activeElement?.scrollIntoView?.({block:'nearest',behavior:'auto'}),100);
 }
}
function syncViewport(){
 syncInsets();
 keyboardInsets();
}
window.visualViewport?.addEventListener('resize',keyboardInsets);
window.visualViewport?.addEventListener('scroll',keyboardInsets);
window.addEventListener('resize',syncViewport);
document.addEventListener('focusin',keyboardInsets);document.addEventListener('focusout',()=>setTimeout(keyboardInsets,120));
if(isMini){
 for(const event of ['safeAreaChanged','contentSafeAreaChanged','viewportChanged','fullscreenChanged','activated']){
  try{tg.onEvent?.(event,syncViewport);}catch{}
 }
 try{tg.expand?.();}catch{}
 try{tg.ready?.();}catch{}
 try{tg.BackButton?.onClick(goBack);}catch{}
 // Some WebViews only accept expansion after their opening animation starts.
 setTimeout(()=>{
  if(tg.isExpanded===false&&tg.isActive!==false&&!tg.isFullscreen&&doc.dataset.keyboard!=='true'){
   try{tg.expand?.();}catch{}
  }
 },450);
 telegramColors(matchMedia('(prefers-color-scheme:dark)').matches?'#50365E':'#F6DFEA');
}
syncViewport();
const parentPage={register:'login',forgot:'login',reset:'login',name:'telegram',about:'name',goal:'about',code:'pair',ready:'home',calendar:'home',couple:'home',services:'home',edit:'profile',reminders:'profile',password:'profile',delete:'profile'};
function syncNavigation(){
 const canBack=!!parentPage[page]||['telegram','pair','profile','invite-loading','preview'].includes(page);
 backButton.hidden=!canBack;
 backButton.lastElementChild.textContent=t('back');
 closeButton.hidden=!isMini||canBack||typeof tg?.close!=='function';
 closeButton.lastElementChild.textContent=language==='ru'?'Закрыть':'Yopish';
 if(isMini)try{
  if(canBack||stage2.hasOpenDialog())tg.BackButton?.show();
  else tg.BackButton?.hide();
 }catch{}
}
function goBack(){
 if(stage2.back())return;
 if(busy)return;
 if(page==='telegram')return run(async()=>{await api('logout',{});setUser(null);go('login');});
 if(page==='profile')return go(profileReturn);
 if(page==='pair')return go(onboarding?'goal':'couple');
 if(page==='invite-loading'||page==='preview'){
  if(pendingInvite)clearPending();
  else return go('code');
  return go(onboarding?'pair':'couple');
 }
 if(page==='reset')resetToken='';
 if(parentPage[page])go(parentPage[page]);
}
function go(p){if(p==='profile'&&stage2.tabs.includes(page))profileReturn=page;page=p;render();keyboardInsets();window.scrollTo(0,0);try{tg?.HapticFeedback?.selectionChanged();}catch{}}
async function openPendingInvite(){
 if(!pendingInvite)return go('pair');
 if(user?.partner){clearPending();go('couple');showNotice(t('inviteAlready'));return;}
 const value=pendingInvite;go('invite-loading');
 try{const result=await api('invite/preview',{value});if(page==='invite-loading'&&pendingInvite===value){preview={...result,value};go('preview');}}
 catch(e){if(page==='invite-loading'&&pendingInvite===value){clearPending();go(user?.onboarded?'couple':'pair');showNotice(e.message);}}
}
function route(){
 onboarding=!!user&&!user.onboarded;
 if(!user)return go(resetToken?'reset':'login');
 if(!user.telegramLinked)return go('telegram');
 if(!user.name)return go('name');
 if(!user.birthDate||!user.gender)return go('about');
 if(!user.goal)return go('goal');
 if(pendingInvite)return openPendingInvite();
 if(!user.onboarded)return go('pair');
 const view=requestedView;requestedView='';sessionStorage.removeItem('qalb-view');
 if(view==='pair')return go(user.partner?'couple':'pair');
 if(view==='reminders')return go('reminders');
 if(view==='profile')return go('profile');
 if(['chat','wishlist','memories'].includes(view))return stage2.openSpace(view);
 return go('home');
}
async function refreshTelegramAccount(force=false){
 if(refreshingAccount||!user?.telegramLinked||(!force&&user.telegramAccount?.name))return;
 refreshingAccount=true;const id=user.id;
 try{const result=await api('telegram/profile',{...(tg?.initData?{initData:tg.initData}:{})});
 if(user?.id===id&&result.user){setUser(result.user);if(page==='profile'){const card=root.querySelector('.telegram-account');if(card)card.outerHTML=telegramCard(user.telegramAccount,'tgAccount',true);}}}
 catch{}finally{refreshingAccount=false;}
}
function telegramCard(account,title='tgAccount',refresh=false){if(!account)return '';
 const name=account.name||account.username||'Telegram';
 const detail=account.username?'@'+account.username:'ID '+account.id;
 return '<div class="telegram-account"><span class="tg-bubble">'+telegramIcon+'</span><div class="tg-account-copy"><span class="tg-account-label">'+t(title)+'</span><strong>'+esc(name)+'</strong><small>'+esc(detail)+'</small></div>'+(refresh?'<button type="button" class="icon-link" data-act="refresh-telegram" aria-label="'+t('refreshAccount')+'">↻</button>':'<span class="verified-mark" aria-hidden="true">✓</span>')+'</div>';
}
function pendingBanner(){return pendingInvite?'<div class="invite-banner"><span aria-hidden="true">♡</span><div><strong>'+t('inviteReceived')+'</strong><small>'+t('inviteSignIn')+'</small></div></div>':'';}
function header(title,desc=''){return '<div class="heading"><h1>'+esc(t(title))+'</h1>'+(desc?'<p>'+esc(t(desc))+'</p>':'')+'</div>';}
function steps(i){return '<div class="stepbar"><div class="progress">'+Array.from({length:6},(_,n)=>'<span class="'+(n<i?'active':'')+'"></span>').join('')+'</div></div>';}
const panel=body=>'<section class="panel">'+body+'</section>';
const hero=()=>'<div class="hero"><span class="brand-mark large">♡</span><h1>Yangi Qalb</h1><p>'+t('tagline')+'</p></div>';
const pairMark='<div class="pair-mark" aria-hidden="true"><span>♡</span><b>∞</b><span>♡</span></div>';
function telegramButton(){const label=page==='register'?'tgRegister':page==='login'?'telegram':'tgConnect';return tg?.initData?btn(label,'telegram','secondary'):config.oidcEnabled?btn(label,'telegram-oidc','secondary'):config.botUsername?'<div class="widget-slot" id="widget"></div>':'<p class="fine">'+t('tgMissing')+'</p>';}
// Redirect-mode avoids the legacy widget's eval-based data-onauth callback.
// Return the signed data in a fragment, not a server URL, and bind it to this tab.
function widget(){
 const slot=document.getElementById('widget');if(!slot)return;
 const state=crypto.randomUUID();sessionStorage.setItem('qalb-widget-state',state);
 const authUrl=new URL('/',location.origin);authUrl.hash='telegram_auth?state='+state;
 const script=document.createElement('script');script.async=true;script.src='https://telegram.org/js/telegram-widget.js?22';
 script.setAttribute('data-telegram-login',config.botUsername);script.setAttribute('data-size','large');script.setAttribute('data-radius','16');script.setAttribute('data-auth-url',authUrl.href);
 script.addEventListener('error',()=>{slot.textContent=t('tgMissing');});slot.append(script);
}
function takeWidgetAuth(){
 const prefix='#telegram_auth?';if(!location.hash.startsWith(prefix))return null;
 const params=new URLSearchParams(location.hash.slice(prefix.length));const state=sessionStorage.getItem('qalb-widget-state');
 sessionStorage.removeItem('qalb-widget-state');history.replaceState(null,'',location.pathname+location.search);
 if(!state||params.get('state')!==state||!params.has('hash')||!params.has('id'))throw Error(t('error'));
 const payload={};for(const k of ['id','first_name','last_name','username','photo_url','auth_date','hash'])if(params.has(k))payload[k]=params.get(k);
 return payload;
}
async function handleWidgetAuth(){const payload=takeWidgetAuth();if(payload){telegramResult(await api('telegram',{widget:payload}));return true;}return false;}
window.addEventListener('hashchange',()=>{if(location.hash.startsWith('#telegram_auth?'))run(async()=>{await handleWidgetAuth();});});
function telegramResult(r){if(r.registrationRequired){verified=true;registrationAccount=r.telegramAccount;go('register');}else{setUser(r.user);route();}}
function render(){
 document.documentElement.lang=language;appShell.dataset.page=page;langButton.textContent=language.toUpperCase();
 const main=stage2.tabs.includes(page)&&!!user?.onboarded;
 if(appShell.dataset.stage2!==String(main))telegramColors(main?'#EFCFDD':matchMedia('(prefers-color-scheme:dark)').matches?'#50365E':'#F6DFEA');
 appShell.dataset.stage2=String(main);profileNav.hidden=!main;langButton.hidden=main;
 appShell.querySelector('.brand a span:last-child').textContent=main&&page==='couple'?(language==='ru'?'Пара':'Juftlik'):'Yangi Qalb';
 if(main){profileNav.innerHTML=avatarMarkup(user);root.innerHTML=stage2.render(page);keyboardInsets();syncNavigation();return;}
 stage2.leave();let html='';
 if(page==='login')html=hero()+panel(pendingBanner()+'<h1>'+t('login')+'</h1>'+form('login',field('username','username','','text','autocomplete="username" autocapitalize="none"')+field('password','password','','password','autocomplete="current-password"')+submit('login'))+'<div class="or">'+t('or')+'</div>'+telegramButton()+'<div class="split">'+btn('forgot','forgot','link')+btn('register','register','link')+'</div>');
 else if(page==='register')html=panel(steps(1)+header('register')+(verified?telegramCard(registrationAccount,'tgVerified'):'')+form('register',field('username','username','','text','autocomplete="username" autocapitalize="none" minlength="5" maxlength="32"')+field('password','password','','password','autocomplete="new-password" minlength="8" maxlength="128"')+field('confirm','confirm','','password','autocomplete="new-password" minlength="8" maxlength="128"')+submit('next'))+(!verified?'<div class="or">'+t('or')+'</div>'+telegramButton():'')+btn('login','login','link'));
 else if(page==='telegram')html=panel(steps(2)+header('tgLink','tgDesc')+'<div class="center tg-symbol">'+telegramIcon+'</div>'+telegramButton()+error+btn('logout','logout','link'));
 else if(page==='name')html=panel(steps(3)+header('name')+telegramCard(user.telegramAccount,'tgVerified')+form('name',field('name','nameField',user.name||'','text','maxlength="50" autocomplete="given-name"')+submit('next')));
 else if(page==='about')html=panel(steps(4)+header('about')+form('about','<div class="field"><label for="gender">'+t('gender')+'</label><select id="gender" name="gender" required><option value="">'+t('choose')+'</option>'+['female','male','other'].map(v=>'<option value="'+v+'" '+(user.gender===v?'selected':'')+'>'+t(v)+'</option>').join('')+'</select></div>'+field('birthDate','birth',user.birthDate||'','date','min="1900-01-01" max="'+new Date().toISOString().slice(0,10)+'"')+submit('next')));
 else if(page==='goal'){const goals=user.gender==='male'?['support','relationship','planning','fatherhood','wellness']:['cycle','planning','pregnancy','relationship','wellness','support'];html=panel(steps(5)+header('goal')+'<div class="form">'+goals.map((g,i)=>'<button class="choice" data-act="goal:'+g+'"><span class="glyph">'+['♡','✧','◉','∞','✿','☾'][i]+'</span>'+t(g)+'<span class="check">›</span></button>').join('')+error+'</div>');}
 else if(page==='pair')html=panel((onboarding?steps(6):'')+pairMark+header('pair')+(invite?'<div class="invite-card"><p class="fine">'+t('linkReady')+'</p><div class="code">'+esc(invite.code)+'</div><button class="link" data-act="copy-code">'+t('copyCode')+'</button><p class="fine">'+t('expires')+'</p></div><div class="form">'+btn('share','share')+btn('copy','copy','secondary')+btn('cancel','cancel-invite','link')+'</div>':'<p>'+t('pairDesc')+'</p><div class="form">'+btn('pairSend','create-invite')+btn('haveCode','code','secondary')+'</div>')+error+(onboarding?btn('skip','complete','link'):''));
 else if(page==='code')html=panel(pairMark+header('haveCode')+form('preview','<div class="field"><label for="value">'+t('inviteInput')+'</label><input id="value" name="value" autocomplete="off" autocapitalize="none" maxlength="500" placeholder="'+t('inviteInputHint')+'" required></div>'+submit('next')));
 else if(page==='invite-loading')html=panel('<div class="loading compact"><span class="pair-mark loading-heart" aria-hidden="true">♡</span><span class="loading-dots"><i></i><i></i><i></i></span><p>'+t('inviteLoading')+'</p></div>');
 else if(page==='preview')html=panel(pairMark+header('inviteTitle')+'<h2 class="invite-name">'+esc(preview?.name)+'</h2><p>'+t('privacy')+'</p><div class="form">'+btn('accept','accept')+btn('reject','reject','secondary')+error+'</div>');
 else if(page==='ready')html=panel('<div class="hero"><span class="brand-mark large">✓</span></div>'+header('ready','readyDesc')+btn('openHome','home'));
 else if(page==='profile')html='<div class="profile-return"><h1>'+t('profile')+'</h1>'+btn('logout','logout','secondary')+'</div>'+panel('<div class="profile-head"><span class="avatar">'+avatarMarkup(user)+'</span><div><h1>'+esc(user.name)+'</h1><p>@'+esc(user.username)+'</p></div></div>'+'<div class="avatar-actions"><label class="secondary image-picker"><span>'+t(user.avatar?'avatarChange':'avatarAdd')+'</span><input type="file" id="avatar-file" accept="'+IMAGE_ACCEPT+'" aria-label="'+t(user.avatar?'avatarChange':'avatarAdd')+'"></label>'+(user.avatar?btn('avatarRemove','avatar-remove','link'):'')+'</div>'+imagePasteMarkup(language==='ru')+'<div class="image-status" id="avatar-upload-status" role="status" aria-live="polite"></div>'+(tg?.platform==='ios'?'<button type="button" class="link image-browser" data-act="avatar-browser">'+(language==='ru'?'Если фото не загружается, откройте в браузере':'Rasm yuklanmasa, brauzerda oching')+'</button>':'')+'<p class="avatar-privacy">'+t('avatarPrivacy')+'</p>'+telegramCard(user.telegramAccount,'tgAccount',true)+'<div class="row-line"><span>'+t('goal')+'</span><b>'+esc(t(user.goal))+'</b></div>'+btn('edit','edit','secondary'))+panel('<h1>'+ (user.partner?t('paired'):t('pairHeading'))+'</h1>'+(user.partner?'<p>'+esc(user.partner.name)+'</p>'+btn('leave','leave','secondary'):btn('pair','pair','secondary')))+panel('<h1>'+t('notify')+'</h1><div class="row-line"><span>'+ (user.reminders?esc(user.reminderTime):t('reminderOff'))+'</span><b>'+ (user.reminders?t('reminderOn'):'—')+'</b></div>'+btn('reminderSettings','reminders','secondary'))+panel('<h1>'+t('security')+'</h1><div class="form">'+btn('changePassword','password','secondary')+btn('delete','delete','danger')+'</div>');
 else if(page==='reminders')html=panel(header('notify','notifyDesc')+form('reminders','<label class="row-line">'+t('dailyReminder')+'<input class="toggle" type="checkbox" name="enabled" '+(user.reminders?'checked':'')+'></label>'+field('time','time',user.reminderTime,'time')+'<label class="row-line">'+t('coupleNotifications')+'<input class="toggle" type="checkbox" name="coupleEnabled" '+(user.coupleNotifications!==false?'checked':'')+'></label><p class="fine">'+t('coupleNotifyHint')+'</p>'+submit('save')));
 else if(page==='edit')html=panel(header('edit')+form('edit',field('name','nameField',user.name,'text','maxlength="50"')+'<div class="field"><label for="gender">'+t('gender')+'</label><select name="gender" id="gender">'+['female','male','other'].map(v=>'<option value="'+v+'" '+(user.gender===v?'selected':'')+'>'+t(v)+'</option>').join('')+'</select></div>'+field('birthDate','birth',user.birthDate,'date','min="1900-01-01" max="'+new Date().toISOString().slice(0,10)+'"')+'<div class="field"><label for="goal">'+t('goal')+'</label><select name="goal" id="goal">'+['cycle','planning','pregnancy','relationship','support','wellness','fatherhood'].map(v=>'<option value="'+v+'" '+(user.goal===v?'selected':'')+'>'+t(v)+'</option>').join('')+'</select></div>'+submit('save')));
 else if(page==='password')html=panel(header('changePassword')+form('password',field('current','currentPassword','','password','autocomplete="current-password"')+field('password','newPassword','','password','autocomplete="new-password" minlength="8"')+field('confirm','confirm','','password','autocomplete="new-password" minlength="8"')+submit('save')));
 else if(page==='delete')html=panel(header('delete','deleteDesc')+form('delete',field('password','password','','password','autocomplete="current-password"')+'<button type="submit" class="danger">'+t('delete')+'</button>'));
 else if(page==='forgot')html=panel(header('reset','resetDesc')+(config.botUsername?'<a class="primary" href="https://t.me/'+esc(config.botUsername)+'?start=reset">'+t('openBot')+'</a>':'<p>'+t('tgMissing')+'</p>'));
 else if(page==='reset')html=panel(header('reset')+form('reset',field('password','newPassword','','password','minlength="8" autocomplete="new-password"')+field('confirm','confirm','','password','minlength="8" autocomplete="new-password"')+submit('save')));
 root.innerHTML='<div class="screen">'+html+'</div>';widget();syncInsets();syncNavigation();
}
async function run(fn,button=null){if(busy)return;busy=true;if(button){button.classList.add('is-loading');button.setAttribute('aria-busy','true');}root.querySelectorAll('button[type=submit],button[data-act]').forEach(b=>b.disabled=true);let e=root.querySelector('.error');if(e)e.textContent='';try{await fn();}catch(err){e=root.querySelector('.error');if(e)e.textContent=err.message;else showNotice(err.message);}finally{busy=false;if(button){button.classList.remove('is-loading');button.removeAttribute('aria-busy');}root.querySelectorAll('button').forEach(b=>b.disabled=false);}}
async function complete(){setUser((await api('complete',{})).user);onboarding=false;go('ready');}
async function copyText(value){try{if(navigator.clipboard){await navigator.clipboard.writeText(value);return;}}catch{}const input=document.createElement('textarea');input.value=value;input.className='clipboard-helper';document.body.append(input);input.select();input.setSelectionRange(0,input.value.length);const ok=document.execCommand('copy');input.remove();if(!ok)throw Error(t('error'));}
function clearPending(){pendingInvite='';sessionStorage.removeItem('qalb-invite');preview=null;}
root.addEventListener('submit',event=>{event.preventDefault();const f=event.target;if(!f.dataset.form)return;const d=Object.fromEntries(new FormData(f));run(async()=>{if(d.confirm!==undefined&&d.confirm!==d.password)throw Error(t('notMatch'));switch(f.dataset.form){
 case 'login':setUser((await api('login',d)).user);route();refreshTelegramAccount();break;
 case 'register':setUser((await api('register',{...d,language})).user);route();break;
 case 'name':setUser((await api('profile',{name:d.name})).user);go('about');break;
 case 'about':setUser((await api('profile',d)).user);go('goal');break;
 case 'edit':setUser((await api('profile',{...d,language})).user);go('profile');showNotice(t('saved'));break;
 case 'preview':{const value=d.value.trim();if(!inviteValue(value))throw Error(t('inviteInputHint'));preview={...(await api('invite/preview',{value})),value};go('preview');break;}
 case 'reminders':setUser((await api('notifications',{enabled:d.coupleEnabled==='on'})).user);setUser((await api('reminders',{enabled:d.enabled==='on',time:d.time,timezone:Intl.DateTimeFormat().resolvedOptions().timeZone||'Asia/Tashkent'})).user);if(user.reminders&&tg?.requestWriteAccess)tg.requestWriteAccess(async allowed=>{if(!allowed){try{setUser((await api('reminders',{enabled:false,time:d.time})).user);go('profile');showNotice(language==='ru'?'Разрешите уведомления в Telegram':'Telegram eslatmalariga ruxsat berilmadi.');}catch(e){showNotice(e.message);}}});go('profile');showNotice(t('saved'));break;
 case 'password':await api('password',d);go('profile');showNotice(t('saved'));break;
 case 'reset':await api('reset',{password:d.password,token:resetToken});resetToken='';user=null;go('login');showNotice(t('saved'));break;
 case 'delete':await api('account/delete',d);user=null;clearPending();go('login');break;
 }},f.querySelector('button[type=submit]'));});
root.addEventListener('click',event=>{const b=event.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;if(a==='eye'){const input=b.parentElement.querySelector('input');input.type=input.type==='password'?'text':'password';b.innerHTML=eyeIcon(input.type==='password');b.setAttribute('aria-label',t(input.type==='password'?'show':'hide'));return;}
 if(a==='avatar-browser'){openPhotoBrowser('profile');return;}
 
 if(['login','register','forgot','home','calendar','couple','services','profile','pair','code','edit','password','delete','reminders'].includes(a)){if(a==='pair')onboarding=!!user&&!user.onboarded;go(a);return;}
 if(a==='back'){goBack();return;}
 run(async()=>{if(a==='telegram-oidc'){const {url}=await api('telegram/oidc/start',{});location.assign(url);}
 else if(a==='telegram'){if(!tg?.initData)throw Error(t('tgMissing'));telegramResult(await api('telegram',{initData:tg.initData}));}
 else if(a.startsWith('goal:')){setUser((await api('profile',{goal:a.split(':')[1]})).user);route();}
 else if(a==='create-invite'){invite=await api('invite/create',{});render();}
 else if(a==='cancel-invite'){await api('invite/cancel',{});invite=null;render();}
 else if(a==='copy'||a==='copy-code'){await copyText(a==='copy'?invite.link:invite.code);showNotice(t('copied'));}
 else if(a==='share'){const link='https://t.me/share/url?url='+encodeURIComponent(invite.link)+'&text='+encodeURIComponent(language==='ru'?'Приглашаю тебя в пару в Yangi Qalb 🤍':'Yangi Qalb’da juft bo‘laylik 🤍');if(tg?.openTelegramLink)tg.openTelegramLink(link);else window.open(link,'_blank','noopener');}
 else if(a==='accept'){setUser((await api('invite/accept',{value:preview.value})).user);clearPending();invite=null;if(onboarding)await complete();else{stage2.reset();go('couple');}}
 else if(a==='reject'){clearPending();go(onboarding?'pair':'couple');}
 else if(a==='complete'){clearPending();await complete();}
 else if(a==='leave'){if(window.confirm(t('leaveConfirm'))){setUser((await api('couple/leave',{})).user);invite=null;stage2.reset();go('couple');}}
 else if(a==='avatar-remove'){if(avatarUploading)return;setUser((await api('profile/avatar',{avatar:null})).user);stage2.reset();render();showNotice(t('saved'));}
 else if(a==='refresh-telegram'){await refreshTelegramAccount(true);showNotice(t('saved'));}
 else if(a==='logout'){await api('logout',{});user=null;verified=false;registrationAccount=null;invite=null;go('login');}
 },b);
});
async function uploadAvatar(input,file){
 if(input.id!=='avatar-file'||!file||avatarUploading)return;
 const id=user?.id,request=++avatarRequest;avatarUploading=true;
 const status=root.querySelector('#avatar-upload-status');const remove=root.querySelector('[data-act="avatar-remove"]');if(remove)remove.disabled=true;
 const writeStatus=(msg,error=false)=>{if(status?.isConnected){status.textContent=msg;status.classList.toggle('image-error',error);}};
 writeStatus(language==='ru'?'Подготовка фото…':'Rasm tayyorlanmoqda…');
 try{
  const avatar=await prepareImage(file,{square:true,maxSide:144,maxChars:12000,background:'#f5d9e4',onProgress:v=>writeStatus(imageProgress(v,language==='ru')),onCopied:()=>{input.value='';input.disabled=true;}});
  if(request!==avatarRequest||user?.id!==id||!input.isConnected)return;
  writeStatus(language==='ru'?'Сохранение…':'Rasm saqlanmoqda…');
  const response=await api('profile/avatar',{avatar});
  if(request!==avatarRequest||user?.id!==id)return;
  setUser(response.user);
  if(page==='profile'){stage2.reset();render();}
  showNotice(t('saved'));
 }catch(e){const msg=imageError(e.code,language==='ru')||e.message||t('avatarInvalid');writeStatus(msg,true);if(!status?.isConnected)showNotice(msg);}
 finally{if(request===avatarRequest){avatarUploading=false;input.value='';input.disabled=false;if(remove)remove.disabled=false;}}
}
for(const event of ['input','change'])root.addEventListener(event,e=>{if(e.target.id==='avatar-file')void uploadAvatar(e.target,e.target.files?.[0]);});
bindImagePaste(root,uploadAvatar,()=>language==='ru');
langButton.addEventListener('click',()=>{language=language==='uz'?'ru':'uz';localStorage.setItem('qalb-lang',language);render();if(user?.name)api('profile',{language}).catch(()=>{});});
(async()=>{try{const [c,m]=await Promise.all([api('config'),api('me')]);config=c;setUser(m.user);const oidcResult=location.hash;if(oidcResult==='#telegram_register'||oidcResult==='#telegram_error'){history.replaceState(null,'',location.pathname+location.search);if(oidcResult==='#telegram_register'&&m.registrationPending){verified=true;registrationAccount=m.registrationAccount;go('register');}else{route();showNotice(language==='ru'?'Не удалось подтвердить Telegram. Попробуйте снова.':'Telegram tasdiqlanmadi. Qayta urinib ko‘ring.');}}else if(resetToken)go('reset');else if(!(await handleWidgetAuth())){if(m.registrationPending&&!user){verified=true;registrationAccount=m.registrationAccount;go('register');}else route();}refreshTelegramAccount();}catch(e){route();showNotice(e.message);}})();

