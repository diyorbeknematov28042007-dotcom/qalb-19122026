import {prepareImage,IMAGE_ACCEPT,imageProgress,imageError,imagePasteMarkup,bindImagePaste,openPhotoBrowser} from './image-upload.js';
const e=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const moods={calm:['Xotirjam','Спокойно'],happy:['Xursand','Радостно'],tired:['Charchagan','Усталость'],low:['Kayfiyatim past','Грустно'],stressed:['Bezovta','Тревожно']};
const needs={none:['Hammasi yaxshi','Всё хорошо'],listen:['Meni tingla','Выслушай меня'],space:['Biroz vaqt ber','Дай мне время'],hug:['Quchoqlash','Обними меня'],talk:['Suhbatlashaylik','Давай поговорим'],help:['Yordam kerak','Нужна помощь']};
const games=[
 ['know','Meni qanchalik bilasan?','Насколько ты меня знаешь?','talk'],
 ['match','Bir xil tanlov','Одинаковый выбор','hearts'],
 ['roulette','Qalb ruletkasi','Рулетка сердца','hero'],
 ['date','Uchrashuv generatori','Идеи для свиданий','gift'],
 ['challenge','30 kunlik mehr','30 дней заботы','tests']
];
const questions=[
 ['Dam olishning eng yoqimli turi?','Какой отдых приятнее?',['Sayr','Kino','Uyda dam','Sayohat'],['Прогулка','Кино','Дома','Поездка']],
 ['Qaysi sovg‘a yoqadi?','Какой подарок приятнее?',['Gul','Kitob','Birga vaqt','Kutilmagan sovg‘a'],['Цветы','Книга','Время вместе','Сюрприз']],
 ['Ideal uchrashuv?','Идеальное свидание?',['Kafe','Tabiat','Uyda ovqat','Muzey'],['Кафе','Природа','Ужин дома','Музей']],
 ['Yoqimli xabar qachon?','Когда приятнее получить сообщение?',['Ertalab','Tushda','Kechqurun','Istalgan vaqtda'],['Утром','Днём','Вечером','Всегда']],
 ['Birga qaysi mashg‘ulot?','Какое занятие вместе?',['Ovqat pishirish','Sport','Stol o‘yini','Rasm chizish'],['Готовить','Спорт','Настольная игра','Рисовать']],
 ['Qaysi faslda sayr?','В какой сезон гулять?',['Bahor','Yoz','Kuz','Qish'],['Весна','Лето','Осень','Зима']],
 ['Qiyin kunni qanday yakunlaysan?','Как закончить трудный день?',['Suhbat','Musiqa','Jim dam olish','Sayr'],['Разговор','Музыка','Тишина','Прогулка']],
 ['Qaysi kichik e’tibor yoqadi?','Какой знак внимания приятнее?',['Maqtov','Yordam','Qo‘l yozuvi','Birga choy'],['Комплимент','Помощь','Записка','Чай вместе']]
];
const prompts=[
 ['Juftingizga minnatdor bo‘lgan uch narsani ayting.','Назовите три вещи, за которые благодарны.'],
 ['Birga ilk uchrashuvni eslang.','Вспомните первое свидание.'],
 ['Bir-biringizga yoqtirgan qo‘shig‘ingizni tavsiya qiling.','Посоветуйте друг другу любимую песню.'],
 ['Birga yangi xotira yaratish uchun reja tuzing.','Запланируйте новое совместное воспоминание.'],
 ['Bugun bir-biringizni fikrini bo‘lmasdan tinglang.','Сегодня выслушайте друг друга без перебивания.'],
 ['Eng kulgili birgalikdagi voqeani eslang.','Вспомните самый смешной общий случай.'],
 ['Bir-biringizga samimiy tilak yozing.','Напишите друг другу тёплое пожелание.'],
 ['Birga amalga oshirmoqchi bo‘lgan orzuni ayting.','Расскажите об общей мечте.']
];
const tasks=[
 ...prompts,
 ['Birgalikda qisqa sayr qiling.','Прогуляйтесь вместе.'],['Mehrli xabar yuboring.','Отправьте тёплое сообщение.'],['Birga choy iching.','Выпейте чай вместе.'],['Bir-biringizga yordam taklif qiling.','Предложите помощь.'],['Yangi taomni birga tanlang.','Выберите новое блюдо.'],['Birga suratga tushing.','Сделайте совместное фото.'],['Yoqtirgan filmni tanlang.','Выберите любимый фильм.'],['Birga telefonlarsiz 15 daqiqa suhbatlashing.','Поговорите 15 минут без телефонов.'],['Yaxshi fazilatini ayting.','Назовите хорошее качество партнёра.'],['Birgalikda kitob haqida suhbatlashing.','Обсудите книгу.'],['Kichik syurpriz o‘ylab toping.','Придумайте маленький сюрприз.'],['Birga sevimli joyingizni eslang.','Вспомните любимое место.'],['Juftingizning kunini so‘rang.','Спросите, как прошёл день.'],['Birga kelasi haftani rejalashtiring.','Запланируйте следующую неделю.'],['Bir-biringizga dam olishga imkon bering.','Дайте друг другу отдохнуть.'],['Birgalikdagi eski suratni toping.','Найдите старое совместное фото.'],['Samimiy maqtov ayting.','Сделайте искренний комплимент.'],['Birga kulgili o‘yin o‘ynang.','Сыграйте в весёлую игру.'],['O‘zaro qulay yangi an’ana o‘ylang.','Придумайте комфортную для обоих традицию.'],['Birga tong yoki quyosh botishini kuzating.','Посмотрите вместе рассвет или закат.'],['Bir-biringizdan nima yordam berishini so‘rang.','Спросите, какая помощь нужна.'],['30 kun ichidagi eng yaxshi xotirani tanlang.','Выберите лучшее воспоминание за 30 дней.']
];
const ideas={
 free:[['Bog‘da sayr va samimiy suhbat','Прогулка в парке и разговор'],['Uyda birga film tomosha qilish','Кино дома'],['Birga suratga tushish sayri','Фотопрогулка']],
 modest:[['Kichik kafeda choy va desert','Чай и десерт в кафе'],['Birgalikda piknik','Пикник вместе'],['Birga kitob do‘koniga borish','Поход в книжный магазин']],
 flexible:[['Birga yangi mashg‘ulot sinash','Попробовать новое занятие'],['Sevimli taom bilan kechki ovqat','Ужин с любимым блюдом'],['Muzey yoki ko‘rgazmaga borish','Музей или выставка']]
};
const diff=(a,b)=>Math.round((Date.parse(b+'T00:00:00Z')-Date.parse(a+'T00:00:00Z'))/86400000);
export function createStage45({root,api,getUser,getLanguage,go,notice,onNavigationChange}){
 let state=null,uid=null,pending=null,last=0,timer=null,active=null,sheetView='',q=0,gameKey='',prompt=-1,idea='',busy=false,upload=null,uploading=false,revision=0;
 const dialog=document.createElement('dialog');dialog.className='s2-sheet s45-sheet';document.body.append(dialog);
 const ru=()=>getLanguage()==='ru',t=(a,b)=>ru()?b:a,tx=arr=>arr?.[ru()?1:0]||'';
 const btn=(label,action,cls='secondary')=>'<button type="button" class="'+cls+'" data-s45="'+e(action)+'"'+(label==='+'?' aria-label="'+t('Qo‘shish','Добавить')+'"':'')+'>'+e(label)+'</button>';
 const primary=(label,action)=>btn(label,action,'primary');
 const card=(body,cls='')=>'<section class="s2-card s45-card '+cls+'">'+body+'</section>';
 const zone=(name,body,day='')=>'<div class="s45-zone" data-s45-zone="'+name+'" data-day="'+e(day)+'">'+body+'</div>';
 const heading=(label,action='')=>'<div class="s2-section-head"><h2>'+e(label)+'</h2>'+action+'</div>';
 const dateString=day=>new Date(day+'T12:00:00Z').toLocaleDateString(ru()?'ru-RU':'uz-Latn-UZ',{day:'numeric',month:'short',timeZone:'UTC'});
 const noPair=()=>'<p class="s2-muted">'+t('Birga foydalanish uchun juftingizni bog‘lang.','Подключите партнёра, чтобы пользоваться вместе.')+'</p>'+btn(t('Juftlik','Пара'),'pair');
 const eventOn=(v,d)=>v.day===d||v.yearly&&d>=v.day&&v.day.slice(5)===d.slice(5);
 function upcoming(v){let d=v.day;if(v.yearly&&d<state.today){d=state.today.slice(0,4)+d.slice(4);if(d<state.today)d=String(Number(state.today.slice(0,4))+1)+d.slice(4);if(d.endsWith('-02-29')&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)!==d)d=d.slice(0,8)+'28';}return d;}
 function eventRows(events){return events.map(v=>'<div class="s45-event"><span class="s45-event-icon">'+(v.kind==='plan'?'✓':v.kind==='start'?'♥':'♡')+'</span><div><strong class="'+(v.completed?'s45-done':'')+'">'+e(v.title)+'</strong><small>'+e(dateString(upcoming(v)))+(v.yearly?' · '+t('Har yili','Ежегодно'):'')+'</small></div>'+(v.kind==='plan'?btn(v.completed?'↶':'✓','toggle:'+v.id,'s2-icon-only small'):'')+btn('×','event-delete:'+v.id,'s2-icon-only small')+'</div>').join('');}
 function homeBody(){
  if(!state)return '';if(!state.partner)return '';
  const start=state.events.find(v=>v.kind==='start'),count=start?Math.max(1,diff(start.day,state.today)+1):0,own=state.checkin,peer=state.partnerCheckin;
  const next=state.events.filter(v=>!v.completed&&upcoming(v)>=state.today&&v.kind!=='start').sort((a,b)=>upcoming(a).localeCompare(upcoming(b))).slice(0,2);
  return card('<div class="s45-love-days"><div><small>'+t('Birga o‘tgan vaqt','Время вместе')+'</small><strong>'+(start?count+' '+t('kun','дн.'):'♡')+'</strong>'+(start?'<span>'+e(dateString(start.day))+'</span>':'')+'</div>'+btn(start?t('Tahrirlash','Изменить'):t('Sanani belgilash','Указать дату'),'start-date','secondary')+'</div>','s45-days')+
   card(heading(t('Qalb ritmi','Ритм сердца'),'<span class="s45-pink">♡</span>')+'<div class="s45-rhythm"><div><small>'+t('Siz','Вы')+'</small><strong>'+e(own?tx(moods[own.mood]):t('Bugungi holat','Сегодня'))+'</strong>'+(own?'<small>'+e(tx(needs[own.need]))+'</small>':'')+'</div><div><small>'+e(state.partner.name)+'</small><strong>'+e(peer?tx(moods[peer.mood]):t('Ulashilmagan','Не поделился(ась)'))+'</strong>'+(peer?'<small>'+e(tx(needs[peer.need]))+'</small>':'')+'</div></div>'+primary(own?t('Holatni yangilash','Обновить состояние'):t('Holatimni belgilash','Отметить состояние'),'checkin')+'<p class="s45-hint">'+t('Holatingiz faqat ruxsatingiz bilan ko‘rinadi.','Ваше состояние видно только с вашего разрешения.')+'</p>')+
   card(heading(t('Birgalikdagi rejalar','Общие планы'),btn('+','event:plan:'+state.today,'s2-icon-only'))+(next.length?eventRows(next):'<p class="s2-muted">'+t('Yangi reja tuzing.','Создайте новый план.')+'</p>')+btn(t('Taqvimni ochish','Открыть календарь'),'calendar'))+
   card(heading(t('Bugungi mehr','Забота сегодня'))+'<p>'+e(tx(prompts[Number(state.today.slice(8))%prompts.length]))+'</p>'+btn(t('Juftimga yuborish','Отправить партнёру'),'daily-share'));
 }
 function calendarBody(day){if(!state?.partner)return '';const selected=state.events.filter(v=>eventOn(v,day)),up=state.events.filter(v=>!v.completed&&upcoming(v)>=state.today&&!eventOn(v,day)&&v.kind!=='start').sort((a,b)=>upcoming(a).localeCompare(upcoming(b))).slice(0,6);
 return card(heading(t('Muhim sanalar va rejalar','Важные даты и планы'))+'<small>'+e(dateString(day))+'</small>'+eventRows(selected)+(selected.length?'':'<p class="s2-muted">'+t('Bu kunda umumiy reja yo‘q.','На этот день нет общих планов.')+'</p>')+'<div class="s45-actions">'+btn(t('+ Muhim sana','+ Важная дата'),'event:milestone:'+day)+btn(t('+ Reja','+ План'),'event:plan:'+day)+'</div>'+(up.length?'<h3>'+t('Yaqinlashayotgan','Предстоящие')+'</h3>'+eventRows(up):'')+'<p class="s45-hint">'+t('Bu sanalar juftingizga ham ko‘rinadi.','Эти даты видны обоим.')+'</p>');}
 function albumBody(){if(!state?.partner)return '';return card(heading(t('Fotoalbom','Фотоальбом'),btn('+','photo-open','s2-icon-only'))+(state.photos.length?'<div class="s45-photos">'+state.photos.map(p=>'<article><button class="s45-photo" type="button" data-s45="photo-view:'+p.id+'"><img src="/api/stage45/photo/image?id='+e(p.id)+'" loading="lazy" alt="'+e(p.title)+'"></button><strong>'+e(p.title)+'</strong><small>'+e(dateString(p.day))+'</small></article>').join('')+'</div>':'<p class="s2-muted">'+t('Birga o‘tgan go‘zal lahzalarni saqlang.','Сохраняйте ваши прекрасные моменты.')+'</p>')+primary(t('+ Rasm qo‘shish','+ Добавить фото'),'photo-open'));}
 function servicesBody(){return '<h2 class="s45-section-title">'+t('Birgalikda o‘ynang','Играйте вместе')+'</h2><div class="s2-game-grid s45-games">'+games.map(([k,a,b,art])=>'<button type="button" class="s2-card s45-tile" data-s45="game:'+k+'"><span class="s2-game-picture '+art+'"></span><strong>'+e(t(a,b))+'</strong><span class="s45-arrow">›</span></button>').join('')+'</div>';}
 function refresh(){if(!active)return;for(const el of root.querySelectorAll('[data-s45-zone]')){const name=el.dataset.s45Zone;el.innerHTML=name==='home'?homeBody():name==='calendar'?calendarBody(el.dataset.day):name==='album'?albumBody():servicesBody();}for(const el of root.querySelectorAll('[data-s2^="select:"]')){const d=el.dataset.s2.slice(7);el.classList.toggle('s45-event-day',!!state?.events?.some(v=>eventOn(v,d)));}}
 function reset(){revision++;uid=getUser()?.id||null;state=null;pending=null;last=0;clearInterval(timer);timer=null;active=null;close();}
 async function load(force=false){
  if(!getUser()?.id)return;if(uid!==getUser()?.id)reset();if(pending){if(!force)return pending;await pending;if(uid!==getUser()?.id)return;}if(!force&&Date.now()-last<8000)return;
  const rev=revision,id=uid;pending=(async()=>{try{const data=await api('stage45/state',{});if(rev!==revision||id!==getUser()?.id)return;const changed=JSON.stringify(state)!==JSON.stringify(data);state=data;last=Date.now();if(changed)refresh();}catch{if(rev===revision){state=null;refresh();}}finally{if(rev===revision)pending=null;}})();return pending;
 }
 function activate(page){if(uid!==getUser()?.id)reset();active=page;refresh();void load();if(!timer)timer=setInterval(()=>{if(active&&!document.hidden&&!busy&&!dialog.open&&document.documentElement.dataset.keyboard!=='true')void load(true);},10000);}
 function leave(){active=null;clearInterval(timer);timer=null;close();}
 function close(){
  sheetView='';upload=null;uploading=false;
  if(!dialog.open)return;
  dialog.close();dialog.innerHTML='';onNavigationChange();
 }
 function back(){
  if(!dialog.open)return false;
  if(!busy){
   if(sheetView==='idea-event')renderGame();
   else close();
  }
  return true;
 }
 function sheet(title,body,view=''){
  sheetView=view;
  const label=view==='idea-event'?t('Orqaga','Назад'):t('Yopish','Закрыть');
  const icon=view==='idea-event'?'‹':'×';
  dialog.innerHTML='<div class="sheet-head"><h2 id="s45-title">'+e(title)+'</h2><button type="button" class="app-control" data-s45="close"><span aria-hidden="true">'+icon+'</span>'+label+'</button></div>'+body;
  dialog.setAttribute('aria-labelledby','s45-title');
  if(!dialog.open)dialog.showModal();
  else dialog.scrollTop=0;
  onNavigationChange();
 }
 function options(map,value){return Object.entries(map).map(([k,v])=>'<option value="'+k+'" '+(k===value?'selected':'')+'>'+e(tx(v))+'</option>').join('');}
 function field(label,input){return '<label class="field">'+e(label)+input+'</label>';}
 const dateField=(day,max='')=>field(t('Sana','Дата'),'<input type="date" name="day" value="'+e(day)+'" '+(max?'max="'+max+'"':'')+' required>');
 const titleField=value=>field(t('Nomi','Название'),'<input name="title" maxlength="100" value="'+e(value||'')+'" required>');
 const save=()=>'<button class="primary" type="submit">'+t('Saqlash','Сохранить')+'</button>';
 function openCheck(){if(!state?.partner)return;const v=state.checkin;sheet(t('Qalb ritmi','Ритм сердца'),'<form class="form" data-s45-form="checkin">'+field(t('Kayfiyatingiz','Настроение'),'<select name="mood">'+options(moods,v?.mood)+'</select>')+field(t('Juftingizdan nima kutasiz?','Какая поддержка нужна?'),'<select name="need">'+options(needs,v?.need)+'</select>')+'<label class="s2-toggle-row"><input type="checkbox" name="shared" '+(v?.shared?'checked':'')+'>'+t('Juftimga ko‘rsatish','Показать партнёру')+'</label>'+save()+'</form>','checkin');}
 function openEvent(kind,day,title='',view='event'){const start=state?.events.find(v=>v.kind==='start');sheet(kind==='start'?t('Munosabat boshlangan sana','Начало отношений'):kind==='plan'?t('Umumiy reja','Общий план'):t('Muhim sana','Важная дата'),'<form class="form" data-s45-form="event"><input name="kind" type="hidden" value="'+kind+'">'+titleField(kind==='start'?(start?.title||t('Bizning kunimiz','Наш день')):title)+dateField(kind==='start'?(start?.day||day):day,kind==='start'?state.today:'')+(kind==='milestone'?'<label class="s2-toggle-row"><input type="checkbox" name="yearly">'+t('Har yili takrorlansin','Повторять ежегодно')+'</label>':'')+save()+'</form>',view);}
 function openPhoto(){upload=null;uploading=false;sheet(t('Yangi rasm','Новое фото'),'<form class="form" data-s45-form="photo">'+titleField('')+dateField(state.today,state.today)+'<label class="image-picker secondary"><span>'+t('Rasm tanlash','Выбрать фото')+'</span><input name="image" type="file" accept="'+e(IMAGE_ACCEPT)+'" aria-label="'+t('Rasm tanlash','Выбрать фото')+'"></label>'+imagePasteMarkup(ru())+'<div data-s45-preview class="image-status" role="status"></div><p class="image-status" data-photo-save-error role="alert"></p>'+save()+(window.Telegram?.WebApp?.platform==='ios'?btn(t('Rasm yuklanmasa, brauzerda oching','Если фото не загружается, откройте в браузере'),'photo-browser','link'):'')+'</form>','photo');}
 function renderGame(){
  const [k,a,b,art]=games.find(v=>v[0]===gameKey)||games[0];let body='<div class="s45-game-hero s2-game-picture '+art+'"></div>';
  if(k==='roulette'){body+='<div class="s45-prompt"><h3>'+e(prompt<0?t('Mehrli vazifani tanlang','Выберите доброе задание'):tx(prompts[prompt]))+'</h3></div>'+primary(t('Aylantirish','Крутить'),'spin')+(prompt>=0&&state?.partner?btn(t('Juftimga yuborish','Отправить партнёру'),'roulette-share'):'');}
  else if(k==='date'){body+='<form class="form" data-s45-form="date">'+field(t('Byudjet','Бюджет'),'<select name="budget"><option value="free">'+t('Bepul','Бесплатно')+'</option><option value="modest">'+t('Tejamkor','Экономно')+'</option><option value="flexible">'+t('Erkin','Свободный')+'</option></select>')+field(t('Vaqt','Время'),'<select name="duration"><option value="30">30 '+t('daqiqa','мин')+'</option><option value="60">1 '+t('soat','час')+'</option><option value="120">2 '+t('soat','часа')+'</option></select>')+'<button class="primary">'+t('G‘oya topish','Найти идею')+'</button></form>'+(idea?'<div class="s45-prompt"><h3>'+e(idea)+'</h3></div>'+(state?.partner?btn(t('Rejaga qo‘shish','Добавить в планы'),'idea-plan'):''):'');}
  else if(!state?.partner)body+=state?noPair():btn(t('Qayta yuklash','Повторить'),'game-refresh');
  else if(k==='challenge'){const c=state.challenge;if(!c)body+='<p>'+t('Har kuni bitta kichik mehr vazifasi. Ikkovingizning natijalaringiz alohida belgilanadi.','Каждый день небольшое доброе задание. У каждого свой прогресс.')+'</p>'+primary(t('30 kunni boshlash','Начать 30 дней'),'challenge-start');else{const d=Math.min(30,Math.max(1,diff(c.start,state.today)+1));body+='<div class="s45-challenge-summary"><strong>'+d+'/30</strong><small>'+t('Bugungi kun','Текущий день')+'</small><div>'+e(t('Siz','Вы'))+': '+c.mine.length+'/30 · '+e(state.partner.name)+': '+c.partner.length+'/30</div><progress value="'+c.mine.length+'" max="30"></progress></div><div class="s45-task-list">'+tasks.map((v,i)=>'<div class="s45-task"><span>'+(i+1)+'</span><div>'+e(tx(v))+'</div>'+(i<d?btn(c.mine.includes(i+1)?'✓':t('Bajarish','Готово'),'mark:'+(i+1),'secondary'):'<small>🔒</small>')+'</div>').join('')+'</div>';}}
  else {const answers=state.games[k]||[],v=answers[q]||{},question=questions[q],choices=question[ru()?3:2],count=answers.filter(x=>x.mine&&x.partner).length;body+='<div class="s45-question-nav">'+btn('‹','q-prev','s2-icon-only')+'<strong>'+(q+1)+' / 8 · '+count+' '+t('ochilgan','открыто')+'</strong>'+btn('›','q-next','s2-icon-only')+'</div><h3>'+e(question[ru()?1:0])+'</h3>';
   if(!v.mine){body+='<form class="form" data-s45-form="answer">'+field(t('Sizning tanlovingiz','Ваш выбор'),'<select name="answer">'+choices.map((x,i)=>'<option value="'+i+'">'+e(x)+'</option>').join('')+'</select>')+(k==='know'?field(t('Juftingiz nimani tanlaydi?','Что выберет партнёр?'),'<select name="guess">'+choices.map((x,i)=>'<option value="'+i+'">'+e(x)+'</option>').join('')+'</select>'):'')+'<button class="primary">'+t('Javob berish','Ответить')+'</button></form><p class="s45-hint">'+t('Javoblar ikkovingiz ham tanlagandan keyin ochiladi.','Ответы откроются, когда ответят оба.')+'</p>';}
   else if(!v.partner)body+='<p class="s45-prompt">'+t('Juftingizning javobini kutyapmiz…','Ждём ответ партнёра…')+'</p>'+btn(t('Yangilash','Обновить'),'game-refresh');
   else body+='<div class="s45-result"><p>'+t('Siz: ','Вы: ')+e(choices[v.mine.answer])+'</p><p>'+e(state.partner.name)+': '+e(choices[v.partner.answer])+'</p><strong>'+e(k==='know'?(v.mine.guess===v.partner.answer?t('To‘g‘ri topdingiz!','Вы угадали!'):t('Yangi narsani bildingiz!','Вы узнали что-то новое!')):(v.mine.answer===v.partner.answer?t('Tanlovlar bir xil!','Выбор совпал!'):t('Qiziqarli farq!','Интересное различие!')))+'</strong></div>'+btn(t('Keyingi savol','Следующий вопрос'),'q-next');
  }sheet(t(a,b),body,'game');
 }
 async function mutate(path,data,{keep=false,onError=notice}={}){if(busy)return false;busy=true;const id=uid,rev=revision;for(const b of dialog.querySelectorAll('button'))b.disabled=true;try{await api(path,data);if(rev!==revision||id!==getUser()?.id)return false;await load(true);if(!keep){close();notice(t('Saqlandi','Сохранено'));}return true;}catch(err){onError(err.message||t('Xatolik. Yangidan urinib ko‘ring.','Ошибка. Повторите попытку.'));return false;}finally{busy=false;for(const b of dialog.querySelectorAll('button'))b.disabled=false;}}
 async function action(key){if(busy)return;const [a,b,c]=key.split(':');
  if(a==='close'){back();return;}if(a==='photo-browser'){openPhotoBrowser('memories');return;}if(a==='calendar'||a==='pair'){close();go(a==='pair'?'couple':'calendar');return;}
  if(a==='game'){await load(true);gameKey=b;q=0;prompt=-1;idea='';renderGame();return;}
  if(a==='spin'){prompt=(prompt+1+Math.floor(Math.random()*(prompts.length-1)))%prompts.length;renderGame();dialog.querySelector('.s45-game-hero')?.classList.add('s45-spin');return;}
  if(a==='q-prev'||a==='q-next'){q=(q+(a==='q-prev'?7:1))%8;renderGame();return;}
  if(a==='game-refresh'){await load(true);renderGame();return;}
  if(!state?.partner)return;
  if(a==='checkin')openCheck();
  else if(a==='start-date')openEvent('start',state.today);
  else if(a==='event')openEvent(b,c);
  else if(a==='idea-plan')openEvent('plan',state.today,idea.slice(0,100),'idea-event');
  else if(a==='photo-open')openPhoto();
  else if(a==='photo-view'){const p=state.photos.find(x=>x.id===b);if(p)sheet(p.title,'<img class="s45-full-photo" src="/api/stage45/photo/image?id='+e(p.id)+'" alt="'+e(p.title)+'"><p>'+e(dateString(p.day))+'</p>'+(p.mine?btn(t('O‘chirish','Удалить'),'photo-delete:'+p.id):''),'photo-view');}
  else if(a==='toggle'){const v=state.events.find(x=>x.id===b);if(v)await mutate('stage45/event/toggle',{id:b,completed:!v.completed});}
  else if(a==='event-delete'||a==='photo-delete'){const isPhoto=a==='photo-delete';if(confirm(t('O‘chirilsinmi?','Удалить?')))await mutate('stage45/'+(isPhoto?'photo':'event')+'/delete',{id:b});}
  else if(a==='challenge-start'){if(await mutate('stage45/challenge/start',{},{keep:true}))renderGame();}
  else if(a==='mark'){if(await mutate('stage45/challenge/mark',{day:Number(b),done:!state.challenge.mine.includes(Number(b))},{keep:true}))renderGame();}
  else if(a==='daily-share'||a==='roulette-share'){if(await mutate('stage2/message',{body:tx(prompts[a==='daily-share'?Number(state.today.slice(8))%prompts.length:prompt])},{keep:a==='roulette-share'})&&a==='roulette-share')notice(t('Juftingizga yuborildi','Отправлено партнёру'));}
 }
 for(const target of [root,dialog])target.addEventListener('click',ev=>{const b=ev.target.closest('[data-s45]');if(b){ev.preventDefault();void action(b.dataset.s45);}});
 dialog.addEventListener('cancel',ev=>{ev.preventDefault();back();});
 async function photoSelection(input,file=input.files?.[0]){
  if(input.name!=='image')return;
  const form=input.form,preview=form?.querySelector('[data-s45-preview]');if(!file||uploading||!form||!preview)return;
  upload=null;uploading=true;const submit=form.querySelector('[type="submit"]');submit.disabled=true;
  const status=(msg,error=false)=>{if(form.isConnected){preview.textContent=msg;preview.classList.toggle('image-error',error);}};
  try{const data=await prepareImage(file,{maxSide:640,maxChars:190000,onProgress:v=>status(imageProgress(v,ru())),onCopied:()=>{input.value='';input.disabled=true;}});if(form.isConnected){upload=data;preview.classList.remove('image-error');preview.innerHTML='<img class="s45-upload-preview" src="'+e(data)+'" alt="">';}}
  catch(error){status(imageError(error.code,ru())||t('Rasmni o‘qib bo‘lmadi.','Не удалось прочитать фото.'),true);}
  finally{input.value='';input.disabled=false;if(form.isConnected){uploading=false;submit.disabled=false;}}
 }
 for(const event of ['input','change'])dialog.addEventListener(event,e=>{if(e.target.matches('input[type=file]'))void photoSelection(e.target);});
 bindImagePaste(dialog,photoSelection,ru);
 dialog.addEventListener('submit',async ev=>{const form=ev.target.closest('[data-s45-form]');if(!form)return;ev.preventDefault();if(busy||uploading)return;const d=Object.fromEntries(new FormData(form)),kind=form.dataset.s45Form;
  if(kind==='date'){const list=ideas[d.budget]||ideas.free;idea=tx(list[Math.floor(Math.random()*list.length)])+' · '+d.duration+' '+t('daqiqa','мин');renderGame();return;}
  if(kind==='checkin')await mutate('stage45/checkin',{mood:d.mood,need:d.need,shared:d.shared==='on'});
  if(kind==='event')await mutate('stage45/event',{title:d.title,kind:d.kind,day:d.day,yearly:d.yearly==='on'});
  if(kind==='photo'){
   const error=form.querySelector('[data-photo-save-error]');
   const showError=message=>{error.textContent=message;error.classList.toggle('image-error',!!message);};
   if(!upload){showError(t('Avval rasm tanlang.','Сначала выберите фото.'));return;}
   showError('');
   const input=form.elements.image;
   input.disabled=true;
   try{await mutate('stage45/photo',{title:d.title,day:d.day,image:upload},{onError:showError});}
   finally{input.disabled=false;}
  }
  if(kind==='answer'){if(await mutate('stage45/game/answer',{game:gameKey,question:q,answer:Number(d.answer),guess:gameKey==='know'?Number(d.guess):null},{keep:true}))renderGame();}
 });
 return {home:()=>zone('home',homeBody()),calendar:day=>zone('calendar',calendarBody(day),day),album:()=>zone('album',albumBody()),services:()=>zone('services',servicesBody()),activate,leave,reset,back,hasOpenDialog:()=>dialog.open};
}
