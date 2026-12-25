import {createStage45} from './stage45.js';
import {prepareImage,IMAGE_ACCEPT,imageProgress,imageError,imagePasteMarkup,bindImagePaste,openPhotoBrowser} from './image-upload.js';
// Stage 02: authenticated, private wellness and couple screens.
const copy={
 home:['Asosiy','Главная'],calendar:['Taqvim','Календарь'],couple:['Juftlik','Пара'],services:['Xizmatlar','Сервисы'],hello:['Salom','Привет'],cycle:['Sikl kunlari','Дни цикла'],cycleDay:['Sikl kuni','День цикла'],nextPeriod:['Keyingi hayzgacha taxminan','До следующей менструации примерно'],days:['kun','дн.'],cycleSetup:['Siklni sozlash','Настроить цикл'],cycleHint:['Oxirgi hayz sanasi va odatiy davomiyligini kiriting.','Укажите дату последней менструации и обычную длительность.'],lastStart:['Oxirgi hayz boshlangan kun','Начало последней менструации'],cycleLength:['Odatdagi sikl (kun)','Обычный цикл (дни)'],periodLength:['Hayz davomiyligi (kun)','Длительность (дни)'],estimate:['Taxminiy hisob','Примерный расчёт'],estimateNote:['Sana taxminiy; homiladorlikdan saqlanish uchun foydalanmang.','Даты приблизительны; не используйте для контрацепции.'],updateCycle:['Hayz sanasini yangilang','Обновите дату менструации'],period:['Qayd etilgan hayz','Отмеченная менструация'],predictedPeriod:['Taxminiy hayz','Примерная менструация'],ovulation:['Taxminiy ovulyatsiya','Примерная овуляция'],today:['Bugun','Сегодня'],daily:['Bugungi holatingiz','Ваше состояние сегодня'],addLog:['Qayd qo‘shish','Добавить запись'],editLog:['Qaydni tahrirlash','Изменить запись'],logs:['Qaydlar','Записи'],noLog:['Bu kunga hali qayd yo‘q','На этот день нет записей'],mood:['Kayfiyat','Настроение'],symptoms:['Alomatlar','Симптомы'],sleep:['Uyqu (soat)','Сон (часы)'],note:['Shaxsiy eslatma','Личная заметка'],privateNote:['Qaydlar faqat sizga ko‘rinadi.','Записи видите только вы.'],flow:['Hayz holati','Менструация'],noFlow:['Belgilanmagan','Не указано'],none:['Hayz yo‘q','Нет менструации'],start:['Hayz boshlandi','Началась'],light:['Yengil','Лёгкая'],medium:['O‘rtacha','Средняя'],heavy:['Ko‘p','Обильная'],end:['Hayz tugadi','Закончилась'],calm:['Tinch','Спокойно'],energy:['Serquvvat','Энергично'],happy:['Xursand','Радостно'],low:['Tetiksiz','Грустно'],tired:['Charchagan','Усталость'],cramps:['Qorin og‘rishi','Спазмы'],headache:['Bosh og‘rishi','Головная боль'],bloating:['Qorin dam bo‘lishi','Вздутие'],fatigue:['Holsizlik','Слабость'],acne:['Toshma','Высыпания'],backache:['Bel og‘rishi','Боль в спине'],breastTenderness:['Ko‘krak sezgirligi','Чувствительность груди'],nausea:['Ko‘ngil aynishi','Тошнота'],save:['Saqlash','Сохранить'],saved:['Saqlandi','Сохранено'],cancel:['Bekor qilish','Отмена'],delete:['O‘chirish','Удалить'],removeCycle:['Sikl sozlamalarini o‘chirish','Удалить настройки цикла'],confirmRemove:['O‘chirishni tasdiqlaysizmi?','Подтвердить удаление?'],partner:['Juftingiz','Ваш партнёр'],addPartner:['Juftingizni qo‘shing','Добавьте партнёра'],invite:['Taklif yuborish','Пригласить'],haveCode:['Taklifim bor','У меня приглашение'],privateSpace:['Ikki kishilik maxfiy makon','Ваше личное пространство'],chat:['Suhbat','Чат'],wishlist:['Wishlist','Желания'],memories:['Xotiralar','Воспоминания'],wishTitle:['Birgalikdagi istaklar','Общие желания'],wishPlaceholder:['Nimani birga qilishni xohlaysiz?','Что хотите сделать вместе?'],addWish:['Istak qo‘shish','Добавить желание'],noWish:['Hali istak yo‘q. Birinchi istakni qo‘shing.','Добавьте первое общее желание.'],chatEmpty:['Suhbatni birinchi xabardan boshlang.','Начните с первого сообщения.'],message:['Xabar yozing','Напишите сообщение'],send:['Yuborish','Отправить'],refresh:['Yangilash','Обновить'],addMemory:['Xotira qo‘shish','Добавить воспоминание'],memoryTitle:['Xotira nomi','Название'],memoryBody:['Xotira haqida','О воспоминании'],memoryDate:['Sana','Дата'],emptyMemory:['Birgalikdagi xotiralaringiz shu yerda saqlanadi.','Здесь будут ваши общие воспоминания.'],relationship:['Munosabatlar o‘yini','Игра для пары'],know:['Bir-biringizni biling','Узнайте друг друга'],questions:['Juftlik savollari','Вопросы для пары'],wishesGame:['Istaklar o‘yini','Игра желаний'],startGame:['Boshlash','Начать'],next:['Keyingi savol','Следующий вопрос'],restart:['Boshidan boshlash','Начать заново'],gameHint:['Savolga navbatma-navbat javob bering.','Отвечайте на вопрос по очереди.'],shareQuestion:['Juftimga yuborish','Отправить партнёру'],sent:['Yuborildi','Отправлено'],psychologists:['Oilaviy psixologlar','Семейные психологи'],soon:['Tez kunda','Скоро'],gamesDesc:['Birga vaqt o‘tkazing','Проведите время вместе'],back:['Orqaga','Назад'],loading:['Yuklanmoqda…','Загрузка…'],retry:['Qayta urinish','Повторить'],month:['Oy','Месяц'],cycleMode:['Sikl','Цикл'],trackCycle:['Siklni kuzatish','Отслеживать цикл'],notReady:['Avval sikl sozlamalarini kiriting','Сначала настройте цикл'],future:['Kelajak kuniga qayd kiritilmaydi','Будущие даты недоступны для записи'],done:['Bajarildi','Выполнено'],error:['Xatolik yuz berdi','Произошла ошибка'],relationshipSpace:['Juftingiz bilan birga','Вместе с партнёром'],personalDay:['Bugungi kuningiz','Ваш день сегодня'],chatLimit:['So‘nggi 100 ta xabar','Последние 100 сообщений'],noPartner:['Juftingizni taklif qiling yoki taklifni oching.','Пригласите партнёра или откройте приглашение.'],
};
Object.assign(copy,{tests:['Birgalikdagi testlar','Совместные тесты'],testHint:['Har bir savolni birga muhokama qiling. Bu psixologik tashxis emas.','Обсудите каждый вопрос вместе. Это не психологическая диагностика.'],testYes:['Ha','Да'],testSometimes:['Baʼzan','Иногда'],testNotYet:['Hali yo‘q','Пока нет'],testDone:['Suhbat yakunlandi','Разговор завершён'],testFinish:['Bir-biringizning javoblaringizni tinglang va birga kichik reja tuzing.','Выслушайте ответы друг друга и составьте небольшой план.'],attachmentSoon:['Fayl biriktirish keyin qo‘shiladi','Вложения появятся позже'],noSymptoms:['Alomat qayd etilmagan','Симптомы не отмечены']});
Object.assign(copy,{myData:['Mening qaydlarim','Мои записи'],partnerData:['Juftimning qaydlari','Записи партнёра'],sharing:['Ulashish sozlamalari','Настройки доступа'],shareLogs:['Kayfiyat, alomatlar, uyqu va shaxsiy qaydlar','Настроение, симптомы, сон и заметки'],shareCycle:['Hayz va sikl ma’lumotlari','Данные о менструации и цикле'],shareWarning:['Tanlasangiz, juftingizga avvalgi va yangi ma’lumotlar ko‘rinadi. Xohlagan payt o‘chirishingiz mumkin.','При включении партнёр увидит прошлые и новые данные. Доступ можно отключить.'],notShared:['Juftingiz bu ma’lumotlarni hali ulashmagan.','Партнёр пока не поделился данными.'],shared:['Juftingiz bilan ulashilmoqda','Доступно партнёру'],readOnly:['Faqat ko‘rish','Только просмотр'],link:['Havola (ixtiyoriy)','Ссылка (необязательно)'],image:['Rasm (ixtiyoriy)','Фото (необязательно)'],keepImage:['Mavjud rasmni saqlash','Сохранить фото'],edit:['Tahrirlash','Изменить'],invalidImage:['Rasmni ochib bo‘lmadi. Boshqa rasm tanlang.','Не удалось открыть фото. Выберите другое.'],automatic:['Qaydlar asosida avtomatik hisoblash','Автоматический расчёт по записям'],learned:['Qaydlar asosidagi sikl','Цикл по записям'],manual:['Siz kiritgan davomiylik','Указанная длительность'],history:['Qayd etilgan boshlanish sanalari','Даты начала'],markStart:['Hayz boshlandi','Началась менструация'],markEnd:['Hayz tugadi','Закончилась менструация'],markConfirm:['Belgilashni tasdiqlaysizmi?','Подтвердить отметку?'],lastRecorded:['Oxirgi boshlanish','Последнее начало']});
Object.assign(copy,{chooseImage:['Rasm tanlash','Выбрать фото'],changeImage:['Boshqa rasm','Другое фото'],prepareImage:['Rasm tayyorlanmoqda…','Подготовка фото…'],imageReady:['Rasm tayyor. Saqlash tugmasini bosing.','Фото готово. Нажмите «Сохранить».'],imageLarge:['Rasm juda katta. 40 MB gacha rasm tanlang.','Фото слишком большое. Выберите до 40 МБ.'],imageDecode:['Rasm ochilmadi. Boshqa rasmni yoki JPEG/PNG formatini tanlang.','Фото не открылось. Выберите другое фото или JPEG/PNG.'],removeImage:['Tanlangan rasmni olib tashlash','Убрать выбранное фото'],imageBrowser:['Rasm yuklanmasa, brauzerda oching','Если фото не загружается, откройте в браузере'],imageSaving:['Saqlanmoqda…','Сохранение…']});
const icons={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v5m10-5v5M3 11h18"/>',
 couple:'<path d="M12 21 4.2 13.4C-.4 8.9 6 2.3 10.5 6.7L12 8l1.5-1.3C18 2.3 24.4 8.9 19.8 13.4z"/>',
 services:'<path d="m12 3 10 5-10 5L2 8l10-5Zm-10 9 10 5 10-5M2 16l10 5 10-5"/>',
 calm:'<path d="M12 20c-1-5 0-8 0-13 3 4 6 7 0 13ZM12 20C6 19 3 15 3 9c5 1 8 5 9 11ZM12 20c6-1 9-5 9-11-5 1-8 5-9 11Z"/>',
 energy:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2m0-14-2 2M7 17l-2 2"/>',
 happy:'<path d="M12 21 4.2 13.4C-.4 8.9 6 2.3 10.5 6.7L12 8l1.5-1.3C18 2.3 24.4 8.9 19.8 13.4zM12 1v2M3 3l2 2m16-2-2 2"/>',
 low:'<path d="M5 16h13a4 4 0 0 0 .5-8A6.5 6.5 0 0 0 6 9 3.5 3.5 0 0 0 5 16ZM8 19l-1 2m6-2-1 2"/>',
 tired:'<path d="M19 15A8 8 0 0 1 9 5a8 8 0 1 0 10 10ZM17 3v4m-2-2h4"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',send:'<path d="m3 3 19 9-19 9 4-9-4-9ZM7 12h15"/>',
 check:'<path d="m5 12 4 4L19 6"/>',list:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="m7 8 1 1 2-2m2 2h5M7 13h3m2 0h5m-10 4h10"/>',
 memory:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="2"/><path d="m4 18 6-6 4 4 3-3 4 5"/>',
 edit:'<path d="m4 17-1 4 4-1L20 7l-4-4ZM14 5l5 5"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v9h14v-9M12 8v13M12 8c-7 0-8-6-4-5 2 0 4 5 4 5ZM12 8c7 0 8-6 4-5-2 0-4 5-4 5Z"/>',
 question:'<path d="M8 8a4 4 0 1 1 6 3.46c-2 1.3-2 2.54-2 3.54m0 4h.01"/><circle cx="12" cy="12" r="10"/>',
 smile:'<circle cx="12" cy="12" r="9"/><path d="M8 14s1 3 4 3 4-3 4-3M9 9h.01M15 9h.01"/>',pulse:'<path d="M12 21 4.2 13.4C-.4 8.9 6 2.3 10.5 6.7L12 8l1.5-1.3C18 2.3 24.4 8.9 19.8 13.4zM4 12h4l2-4 3 8 2-4h5"/>',
 close:'<path d="m6 6 12 12M18 6 6 18"/>',
};
const svg=(name,size=24)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(icons[name]||icons.couple)+'</svg>';
export const avatarMarkup=(person)=>typeof person?.avatar==='string'&&/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(person.avatar)?'<img src="'+person.avatar+'" alt="" draggable="false">':String((person?.name||'?').trim().slice(0,1).toUpperCase()).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const tabs=['home','calendar','couple','services'];
const moods=['calm','energy','happy','low','tired'],flows=['none','start','light','medium','heavy','end'],symptomKeys=['cramps','headache','bloating','fatigue','acne','backache','breastTenderness','nausea'];
const z=n=>String(n).padStart(2,'0');
const localToday=()=>{const d=new Date();return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());};
const parse=d=>new Date(d+'T00:00:00Z');
const iso=d=>d.toISOString().slice(0,10);
const shift=(d,n)=>{const a=parse(d);a.setUTCDate(a.getUTCDate()+n);return iso(a);};
const daysBetween=(a,b)=>Math.round((+parse(b)-+parse(a))/86400000);
const monthMove=(m,n)=>{const d=parse(m+'-01');d.setUTCMonth(d.getUTCMonth()+n);return iso(d).slice(0,7);};
const monthNames=[['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr'],['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь']];
const weekNames=[['Du','Se','Chor','Pay','Ju','Sha','Yak'],['Пн','Вт','Ср','Чт','Пт','Сб','Вс']];
const decks={
 relationship:[
 ['Birga o‘tkazgan eng yoqimli kunimiz qaysi?','Какой наш совместный день вам нравится больше всего?'],
 ['Bir-birimizga qanday qilib ko‘proq e’tibor bera olamiz?','Как мы можем проявлять больше внимания друг к другу?'],
 ['Men qiladigan qaysi kichik ish sizni xursand qiladi?','Какой мой маленький поступок вас радует?'],
 ['Kelasi hafta birga nima qilamiz?','Что мы сделаем вместе на следующей неделе?'],
 ['Qiyin paytda qanday yordam kutasiz?','Какой поддержки вы ждёте в трудные моменты?'],
 ['Bir-birimiz uchun minnatdor bo‘lgan uchta narsani aytaylik.','Назовите три вещи, за которые благодарны друг другу.'],
 ['Siz uchun hurmat qanday ko‘rinadi?','Как для вас выглядит уважение?'],
 ['Birgalikda qanday an’anani boshlashni istaysiz?','Какую общую традицию хотите начать?']],
 know:[['Ideal dam olish kuningiz qanday?','Как выглядят ваши идеальные выходные?'],['Bolalikdagi eng sevimli xotirangiz nima?','Какое любимое воспоминание из детства?'],['Sevimli taomingiz qaysi?','Какое ваше любимое блюдо?'],['Qaysi orzuni amalga oshirishni istaysiz?','Какую мечту хотите осуществить?'],['Qaysi kichik sovg‘a sizni quvontiradi?','Какой небольшой подарок вас обрадует?']],
 questions:[['Sizga mehrni qanday ko‘rsatishimni xohlaysiz?','Как вы хотите получать проявления заботы?'],['Juftlikda qanday chegaralar siz uchun muhim?','Какие границы важны для вас в паре?'],['Birga o‘rganishni istagan narsangiz nima?','Чему хотите научиться вместе?'],['Nima sizga tinchlik beradi?','Что даёт вам спокойствие?'],['Bugun nimani qadrlaysiz?','Что вы цените сегодня?']],
 wishesGame:[['Birga tashrif buyurmoqchi bo‘lgan joyni tanlang.','Выберите место, куда хотите пойти вместе.'],['Yangi taom tayyorlashni rejalashtiring.','Запланируйте приготовление нового блюда.'],['Har ikkingiz bitta kichik orzuni ayting.','Назовите по одной маленькой мечте.'],['Telefonlarsiz bir soat uchun reja tuzing.','Придумайте план на час без телефонов.'],['Birga suratga tushadigan joyni tanlang.','Выберите место для совместного фото.']]
};
export function createStage2({root,nav,api,go,getUser,getLanguage,paint,notice,onNavigationChange}){
 let active=null,uid=null,revision=0,month=localToday().slice(0,7),selected=localToday(),mode='month',healthOwner='self',health=new Map(),healthPending=new Set(),healthError=new Set(),space=null,spacePending=false,spaceError=false,spaceTab='chat',poll=null,game=null,gameIndex=0,testAnswers=[],mutating=false;
 const wishUploads=new WeakMap();let outsidePointer=false;
 const sheet=document.createElement('dialog');sheet.className='s2-sheet';sheet.setAttribute('aria-labelledby','s2-sheet-title');document.body.append(sheet);
 const stage45=createStage45({root,api,getUser,getLanguage,go,notice,onNavigationChange});
 const L=()=>getLanguage()==='ru'?1:0,T=k=>copy[k]?.[L()]||k;
 const button=(label,action,cls='primary',icon='')=>'<button type="button" class="'+cls+'" data-s2="'+action+'">'+(icon?svg(icon,19):'')+esc(T(label))+'</button>';
 const card=(body,cls='')=>'<section class="s2-card '+cls+'">'+body+'</section>';
 const title=k=>'<h1 class="s2-title">'+esc(T(k))+'</h1>';
 const dateLabel=day=>{const d=parse(day);return L()?d.getUTCDate()+' '+monthNames[1][d.getUTCMonth()].toLowerCase():d.getUTCDate()+'-'+monthNames[0][d.getUTCMonth()].toLowerCase();};
 const monthLabel=m=>monthNames[L()][Number(m.slice(5,7))-1]+' '+m.slice(0,4);
 const monthData=m=>health.get(m)||{cycle:null,logs:[]};
 const findLog=day=>monthData(day.slice(0,7)).logs.find(v=>v.day===day);
 const initials=name=>esc((name||'?').trim().slice(0,1).toUpperCase());
 const partnerAvatar=(partner,mini=false)=>'<div class="s2-avatars '+(mini?'mini':'')+'"><span>'+avatarMarkup(getUser())+'</span><span>'+avatarMarkup(partner)+'</span><b>♥</b></div>';
 function reset(){
  stage45.reset();
  uid=getUser()?.id||null;revision++;active=null;health=new Map();healthPending=new Set();healthError=new Set();space=null;spacePending=false;spaceError=false;spaceTab='chat';month=localToday().slice(0,7);selected=localToday();game=null;gameIndex=0;testAnswers=[];mode='month';healthOwner='self';stopPoll();closeSheet();
 }
 function guard(id,rev){return getUser()?.id===id&&revision===rev;}
 function stopPoll(){clearInterval(poll);poll=null;}
 function closeSheet(){if(sheet.open){if(sheet.close)sheet.close();else sheet.removeAttribute('open');}sheet.innerHTML='';onNavigationChange();}
 function openSheet(heading,body){
  sheet.innerHTML='<div class="sheet-head"><h2 id="s2-sheet-title">'+esc(T(heading))+'</h2><button type="button" class="app-control" data-s2="sheet-close"><span aria-hidden="true">×</span>'+esc(L()?'Закрыть':'Yopish')+'</button></div>'+body;
  if(!sheet.open){if(sheet.showModal)sheet.showModal();else sheet.setAttribute('open','');}
  onNavigationChange();
 }
 async function getHealth(m,force=false){
  if(!getUser()?.id||healthPending.has(m)||(!force&&health.has(m)))return;
  healthPending.add(m);healthError.delete(m);const id=uid,rev=revision,before=health.get(m);let changed=false;
  try{const r=await api('stage2/health',{month:m});if(guard(id,rev)){health.set(m,r);changed=JSON.stringify(before)!==JSON.stringify(r);}}
  catch(e){if(guard(id,rev)){healthError.add(m);health.delete(m);changed=true;}}
  finally{if(guard(id,rev)){healthPending.delete(m);if(changed&&(active==='home'||active==='calendar')&&!sheet.open)paint();}}
 }
 async function getSpace(force=false,quiet=false){
  if(!getUser()?.id||spacePending||(!force&&space))return;
  spacePending=true;const id=uid,rev=revision;
  try{const d=await api('stage2/couple',{});if(!guard(id,rev))return;const before=space;space=d;spaceError=false;
   if(active==='home'&&JSON.stringify(before?.partner)!==JSON.stringify(d.partner))paint();
   if(active==='couple'&&JSON.stringify(before)!==JSON.stringify(d)){
    // Poll only replaces the message list, leaving an in-progress draft intact.
    const list=root.querySelector('.s2-message-list');
    if(quiet&&spaceTab==='chat'&&list&&before?.partner?.id===space.partner?.id){const atBottom=list.scrollHeight-list.scrollTop-list.clientHeight<70;list.innerHTML=messagesHtml();const done=space.wishes.filter(w=>w.completed).length,total=space.wishes.length,progress=root.querySelector('.s2-progress');if(progress){progress.querySelector('small').textContent=done+'/'+total;progress.querySelector('i').style.setProperty('--progress',(total?done/total*100:0)+'%');}const avatars=root.querySelector('.s2-couple-hero .s2-avatars');if(avatars)avatars.outerHTML=partnerAvatar(space.partner);if(atBottom)list.scrollTop=list.scrollHeight;}
    else paint();
   }
  }catch(e){if(guard(id,rev)){spaceError=true;if(!quiet&&active==='couple')paint();}}
  finally{if(guard(id,rev)){spacePending=false;if(active==='couple'&&!space&&!quiet)paint();}}
 }
 function ensure(page){
  stage45.activate(page);
  if(page==='home'||page==='calendar'){const m=page==='home'?localToday().slice(0,7):month;if(!health.has(m)&&!healthPending.has(m)&&!healthError.has(m))void getHealth(m);}
  if(page==='couple'&&!space&&!spacePending&&!spaceError)void getSpace();
  if(!poll&&['home','calendar','couple'].includes(page))poll=setInterval(()=>{if(document.hidden||mutating||sheet.open)return;if(active==='couple')void getSpace(true,true);else if((active==='home'||active==='calendar')&&document.documentElement.dataset.keyboard!=='true')void getHealth(active==='home'?localToday().slice(0,7):month,true);},7000);
  if(!['home','calendar','couple'].includes(page))stopPoll();
 }
 function forecast(c,day){
  if(!c)return {};const elapsed=daysBetween(c.lastStart,day),next=shift(c.lastStart,c.cycleLength),fresh=localToday()<=shift(next,c.periodLength);
  const pred=elapsed>=0&&elapsed<c.periodLength||fresh&&day>=next&&day<shift(next,c.periodLength);
  return {next,elapsed,period:pred,ovulationDay:fresh&&day>=shift(next,-16)&&day<=shift(next,-10)&&day>=c.lastStart};
 }
 function safeLink(v){try{const u=new URL(v);if(!['http:','https:'].includes(u.protocol))return '';return '<a class="s2-external" href="'+esc(u.href)+'" target="_blank" rel="noopener noreferrer">'+esc(u.hostname)+' ↗</a>';}catch{return '';}}
 function marks(day){return day<=localToday()?'<div class="s2-cycle-marks">'+button('markStart','cycle-mark:start:'+day,'secondary')+button('markEnd','cycle-mark:end:'+day,'secondary')+'</div>':'';}
 function loading(){return card('<div class="s2-loading"><span class="loading-dots"><i></i><i></i><i></i></span>'+esc(T('loading'))+'</div>');}
 function problem(action){return card('<p class="s2-muted">'+T('error')+'</p>'+button('retry',action,'secondary','')); }
 function cycleCard(c,day,includeWeek=false,readOnly=false){
  if(!c&&readOnly)return card('<p class="s2-muted">'+T('notReady')+'</p>');
  if(!c)return card('<div class="s2-section-head"><h2>'+T('cycle')+'</h2><span class="s2-symbol">'+svg('calendar',25)+'</span></div><p class="s2-muted">'+T('cycleHint')+'</p>'+button('cycleSetup','cycle-open','primary','plus')+(includeWeek?weekStrip(day):''),'cycle-setup-card');
  const est=forecast(c,day),elapsed=est.elapsed,valid=elapsed>=0&&elapsed<c.cycleLength,days=Math.max(0,daysBetween(day,est.next)),value=valid?elapsed+1:'—';
  // A segmented ring represents elapsed cycle days, not fertility or certainty.
  const progress=valid?Math.min(100,Math.round((value/c.cycleLength)*100)):0;
  const rings=Array.from({length:6},(_,i)=>{const start=i*60+3,end=(i+1)*60-3;const arc=(angle)=>{const r=73,a=(angle-90)*Math.PI/180;return (84+r*Math.cos(a)).toFixed(2)+' '+(84+r*Math.sin(a)).toFixed(2);};return '<path d="M '+arc(start)+' A 73 73 0 0 1 '+arc(end)+'" stroke="'+(['#eab0cb','#e9a4c6','#e6b6d9','#d5a5df','#e4c2e8','#cfc5dd'][i])+'"/>';}).join('');
  return card((readOnly?'':'<button class="s2-cycle-edit s2-icon-only" type="button" data-s2="cycle-open" aria-label="'+T('cycleSetup')+'">'+svg('edit',17)+'</button>')+'<div class="s2-cycle-ring" aria-label="'+esc(T('estimate'))+'"><svg viewBox="0 0 168 168" aria-hidden="true" fill="none" stroke-width="9" stroke-linecap="round">'+rings+'<circle cx="84" cy="84" r="73" pathLength="100" stroke="#c63d75" stroke-dasharray="'+progress+' 100" transform="rotate(-90 84 84)"/></svg><div><strong>'+esc(value)+(valid?(L()?'':'-kun'):'')+'</strong><small>'+T('cycleDay')+'</small></div></div><div class="s2-cycle-caption">'+(valid?'<strong>'+(L()?'До менструации '+days+' дн.':'Keyingi hayzgacha '+days+' kun')+'</strong><span>'+T('estimate')+'</span>':'<strong>'+T('updateCycle')+'</strong>')+'</div><div class="s2-cycle-info">'+T('lastRecorded')+': '+esc(dateLabel(c.lastStart))+' · '+(c.learned?T('learned'):T('manual'))+': '+c.cycleLength+' '+T('days')+'</div>'+(!readOnly?marks(day):'')+'<p class="s2-disclaimer">'+T('estimateNote')+'</p>'+(includeWeek?weekStrip(day):''),'cycle-card');
 }
 function weekStrip(day){return '<div class="s2-week">'+Array.from({length:7},(_,i)=>{const d=shift(day,i-5),w=(parse(d).getUTCDay()+6)%7,log=findLog(d),cl=d===day?'selected':log?'logged':'';return '<button type="button" class="'+cl+'" data-s2="day-open:'+d+'"><small>'+weekNames[L()][w]+'</small><strong>'+Number(d.slice(8))+'</strong><i></i></button>';}).join('')+'</div>';}
 function shouldShowCycle(c){const u=getUser();return u?.gender==='female';}
 function logSummary(log){if(!log)return '<p class="s2-muted">'+T('noLog')+'</p>';return '<div class="s2-log-summary">'+(log.mood?'<span>'+svg(log.mood,17)+T(log.mood)+'</span>':'')+(log.flow?'<span>'+svg('calendar',17)+T(log.flow)+'</span>':'')+(log.symptoms?.length?'<span>'+svg('list',17)+log.symptoms.map(T).map(esc).join(', ')+'</span>':'')+(log.sleepHours!=null?'<span>'+svg('clock',17)+esc(log.sleepHours)+' '+(L()?'ч':'soat')+'</span>':'')+(log.note?'<p>'+esc(log.note)+'</p>':'')+'</div>';}
 function home(){
  const day=localToday(),m=day.slice(0,7),loaded=health.has(m),data=monthData(m),log=findLog(day),u=getUser(),partner=space?space.partner:u?.partner;
  let html='<div class="s2-greeting"><h1>'+T('hello')+', '+esc(u?.name||'')+'</h1><p>'+esc(dateLabel(day))+'</p></div>';
  if(!loaded)html+=healthError.has(m)?problem('health-retry'):loading();else{
   if(shouldShowCycle(data.cycle))html+=cycleCard(data.cycle,day,true);
   else if(data.partner?.shareCycle&&data.partner.cycle)html+=card('<h2>'+esc(data.partner.name)+' · '+T('readOnly')+'</h2>')+cycleCard(data.partner.cycle,day,false,true);
   else html+=card('<div class="s2-personal-hero"><div><h2>'+T('personalDay')+'</h2><p>'+T('relationshipSpace')+'</p></div><span class="s2-glass-heart">♡</span></div>'+weekStrip(day,m));
   html+=card('<h2>'+T('daily')+'</h2><div class="s2-moods">'+moods.map(k=>'<button type="button" class="'+(log?.mood===k?'active':'')+'" data-s2="mood:'+k+'"><span>'+svg(k,25)+'</span><small>'+T(k)+'</small></button>').join('')+'</div>'+(log?logSummary(log):'')+button(log?'editLog':'addLog','log-open:'+day,'primary','plus'));
  }
  if(loaded&&data.partner){if(data.partner.shareLogs)html+=card('<h2>'+esc(data.partner.name)+' · '+T('logs')+'</h2>'+logSummary(data.partner.logs.find(x=>x.day===day)));html+=card(button('sharing','sharing-open','secondary','edit'));}
  html+=card('<button type="button" class="s2-partner-link" data-s2="nav:couple">'+partnerAvatar(partner,true)+'<div><strong>'+T('partner')+'</strong><small>'+esc(partner?.name||T('addPartner'))+'</small></div>'+svg('right',20)+'</button>','s2-partner-card');
  return html+stage45.home();
 }
 function monthGrid(m,data){
  const first=m+'-01',d=parse(first),offset=(d.getUTCDay()+6)%7,last=Number(shift(monthMove(m,1)+'-01',-1).slice(8)),logMap=new Map(data.logs.map(x=>[x.day,x]));
  const days=Array.from({length:last},(_,i)=>{const day=m+'-'+z(i+1),l=logMap.get(day),est=forecast(data.cycle,day),recorded=l?.flow?['start','light','medium','heavy','end'].includes(l.flow):day===data.cycle?.lastStart;return {day,l,type:recorded?'recorded':est.period&&l?.flow!=='none'?'predicted':est.ovulationDay?'ovulation':''};});
  const cells=Array.from({length:offset},()=>'<span class="s2-day blank"></span>');
  days.forEach(({day,l,type},i)=>{const col=(offset+i)%7,joinLeft=col>0&&type&&days[i-1]?.type===type,joinRight=col<6&&type&&days[i+1]?.type===type,cls=['s2-day',day===selected?'selected':'',type,joinLeft?'join-left':'',joinRight?'join-right':'',day===localToday()?'today':''].filter(Boolean).join(' ');cells.push('<button type="button" class="'+cls+'" data-s2="select:'+day+'" aria-label="'+esc(dateLabel(day))+'" aria-pressed="'+(day===selected)+'"><span>'+Number(day.slice(8))+'</span>'+(l?'<i></i>':'')+'</button>');});
  return '<div class="s2-week-labels">'+weekNames[L()].map(x=>'<span>'+x+'</span>').join('')+'</div><div class="s2-month-grid">'+cells.join('')+'</div>';
 }
 function calendar(){
  const own=monthData(month),loaded=health.has(month),isPartner=healthOwner==='partner'&&!!own.partner,data=isPartner?own.partner:own,log=data.logs?.find(x=>x.day===selected),canCycle=!isPartner?shouldShowCycle(data.cycle):!!data.shareCycle;
  let html=title('calendar')+(own.partner?'<div class="s2-segment">'+button('myData','health-owner:self',(!isPartner?'active':'')+' s2-segment-btn')+button('partnerData','health-owner:partner',(isPartner?'active':'')+' s2-segment-btn')+'</div>'+button('sharing','sharing-open','secondary','edit'):'');
  if(!loaded)return html+(healthError.has(month)?problem('health-retry'):loading());
  if(isPartner&&!data.shareLogs&&!data.shareCycle)return html+card('<h2>'+esc(data.name)+'</h2><p>'+T('notShared')+'</p>')+stage45.calendar(selected);
  if(canCycle)html+='<div class="s2-segment">'+['month','cycleMode'].map(k=>button(k,'calendar-mode:'+k,(mode===k?'active':'')+' s2-segment-btn')).join('')+'</div>';
  if(mode==='cycleMode'&&canCycle)html+=cycleCard(data.cycle,localToday(),false,isPartner)+(!data.cycle||isPartner?'':card(button('cycleSetup','cycle-open','secondary','edit')+button('removeCycle','cycle-delete','link')));
  else{
   html+=card('<div class="s2-month-head">'+button('back','month:-1','s2-icon-only','left')+'<strong>'+esc(monthLabel(month))+'</strong>'+button('next','month:1','s2-icon-only','right')+'</div>'+monthGrid(month,data)+(canCycle?'<div class="s2-legend"><span><i class="period"></i>'+T('period')+'</span><span><i class="prediction"></i>'+T('predictedPeriod')+'</span><span><i class="ovulation"></i>'+T('ovulation')+'</span></div>':'') ,'s2-calendar-card');
   const controls=isPartner?logSummary(log):selected<=localToday()?'<div class="s2-log-tiles"><button type="button" data-s2="log-open:'+selected+'">'+svg('smile',28)+'<strong>'+T('mood')+'</strong>'+(log?.mood?'<small>'+T(log.mood)+'</small>':'')+'</button><button type="button" data-s2="log-open:'+selected+'">'+svg('pulse',28)+'<strong>'+T('symptoms')+'</strong>'+(log?.symptoms?.length?'<small>'+esc(log.symptoms.map(T).join(', '))+'</small>':'')+'</button></div>'+button(log?'editLog':'addLog','log-open:'+selected,'primary','plus')+(canCycle&&data.cycle?marks(selected):'')+(log?logSummary(log):''):'<p class="s2-muted">'+T('future')+'</p>';
   html+='<h2 class="s2-date-title">'+esc(dateLabel(selected))+'</h2>'+card('<h2>'+T('logs')+(isPartner?' · '+esc(data.name):'')+'</h2>'+controls,'s2-record-card');
   if(!isPartner&&canCycle&&!data.cycle)html+=button('trackCycle','cycle-open','secondary','calendar');
  }
  return html+stage45.calendar(selected);
 }
 function messagesHtml(){
  if(!space?.messages?.length)return '<div class="s2-chat-empty">'+svg('couple',35)+'<p>'+T('chatEmpty')+'</p></div>';
  let last='';return space.messages.map(x=>{const d=new Date(x.createdAt),day=d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate()),sep=day!==last?'<div class="s2-chat-date"><span>'+esc(day===localToday()?T('today'):dateLabel(day))+'</span></div>':'';last=day;return sep+'<div class="s2-message-row '+(x.mine?'mine':'theirs')+'"><span class="s2-message-avatar">'+avatarMarkup(x.mine?getUser():space.partner)+'</span><div class="s2-message '+(x.mine?'mine':'theirs')+'"><div>'+esc(x.body)+'</div><small>'+esc(d.toLocaleTimeString(L()?'ru-RU':'uz-UZ',{hour:'2-digit',minute:'2-digit'}))+'</small></div></div>';}).join('');
 }
 function wishlist(){return card('<div class="s2-section-head"><h2>'+T('wishTitle')+'</h2>'+button('addWish','wish-open','s2-icon-only','plus')+'</div>'+(!space.wishes.length?'<p class="s2-muted">'+T('noWish')+'</p>':space.wishes.map(w=>'<div class="s2-wish"><button type="button" class="s2-check '+(w.completed?'checked':'')+'" aria-label="'+T('done')+'" aria-pressed="'+w.completed+'" data-s2="wish-toggle:'+w.id+'">'+(w.completed?svg('check',18):'')+'</button><div class="s2-wish-content"><strong class="'+(w.completed?'completed':'')+'">'+esc(w.title)+'</strong>'+(w.hasImage?'<img class="s2-wish-photo" src="/api/stage2/wish/image?id='+esc(w.id)+'&amp;v='+esc(w.imageVersion||'')+'" alt="" loading="lazy">':'')+safeLink(w.link)+'</div><div class="s2-item-actions">'+button('edit','wish-edit:'+w.id,'s2-icon-only small','edit')+button('delete','wish-delete:'+w.id,'s2-icon-only small','close')+'</div></div>').join(''))+button('addWish','wish-open','primary','plus'));}
 function memories(){return card('<div class="s2-section-head"><h2>'+T('memories')+'</h2>'+button('addMemory','memory-open','s2-icon-only','plus')+'</div>'+(!space.memories.length?'<p class="s2-muted">'+T('emptyMemory')+'</p>':space.memories.map(m=>'<article class="s2-memory"><div class="s2-section-head"><small>'+esc(dateLabel(m.day))+'</small>'+(m.mine?'<div class="s2-item-actions">'+button('edit','memory-edit:'+m.id,'s2-icon-only small','edit')+button('delete','memory-delete:'+m.id,'s2-icon-only small','close')+'</div>':'')+'</div><strong>'+esc(m.title)+'</strong>'+(m.body?'<p>'+esc(m.body)+'</p>':'')+safeLink(m.link)+'</article>').join(''))+button('addMemory','memory-open','primary','plus'))+stage45.album();}
 function couple(){
  let html='';
  if(!space)return html+(spaceError?problem('space-retry'):loading());
  if(!space.partner)return html+card('<div class="s2-couple-hero">'+partnerAvatar(null)+'<h2>'+T('addPartner')+'</h2><p>'+T('noPartner')+'</p></div><div class="form"><button class="primary" data-act="pair">'+T('invite')+'</button><button class="secondary" data-act="code">'+T('haveCode')+'</button></div>');
  const finished=space.wishes.filter(w=>w.completed).length,ratio=space.wishes.length?finished/space.wishes.length*100:0;
  html+='<div class="s2-couple-hero">'+partnerAvatar(space.partner)+'<h2>'+esc(getUser()?.name)+' &amp; '+esc(space.partner.name)+'</h2></div><div class="s2-segment">'+['chat','wishlist','memories'].map(k=>button(k,'space:'+k,(spaceTab===k?'active':'')+' s2-segment-btn')).join('')+'</div>';
  if(spaceTab==='wishlist')return html+wishlist();if(spaceTab==='memories')return html+memories();
  html+=card('<button type="button" class="s2-partner-link" data-s2="space:wishlist"><span class="s2-symbol">'+svg('list',26)+'</span><div><strong>'+T('wishTitle')+'</strong><div class="s2-progress"><small>'+finished+'/'+space.wishes.length+'</small><i style="--progress:'+ratio+'%"></i></div></div>'+svg('right',20)+'</button>','s2-wish-preview');
  html+=card('<div class="s2-chat-head">'+button('refresh','space-refresh','s2-icon-only small','clock')+'</div><div class="s2-message-list" aria-live="polite">'+messagesHtml()+'</div><form class="s2-composer" data-s2-form="message"><input name="body" maxlength="1000" autocomplete="off" placeholder="'+esc(T('message'))+'" aria-label="'+esc(T('message'))+'" required><button aria-label="'+T('send')+'" type="submit">'+svg('send',22)+'</button></form>','s2-chat-card');
  return html;
 }
 function services(){
  if(game==='tests'){
   const qs=L()?['Мы спокойно выслушиваем друг друга?','Мы вместе планируем свободное время?','Мы уважаем личные границы друг друга?','Мы говорим о том, что нас радует?','Мы можем обсуждать разногласия без обид?']:['Bir-birimizni xotirjam tinglaymizmi?','Bo‘sh vaqtni birga rejalashtiramizmi?','Bir-birimizning chegaralarimizni hurmat qilamizmi?','Quvonchimiz haqida bir-birimizga aytamizmi?','Kelishmovchiliklarni xotirjam muhokama qila olamizmi?'];
   return title('tests')+card('<div class="s2-game-playing"><div class="s2-game-picture tests"></div>'+(gameIndex>=qs.length?'<h2>'+T('testDone')+'</h2><div class="s2-test-summary">'+['testYes','testSometimes','testNotYet'].map(k=>'<span>'+T(k)+' <b>'+testAnswers.filter(v=>v===k).length+'</b></span>').join('')+'</div><p>'+T('testFinish')+'</p>':'<small>'+(gameIndex+1)+' / '+qs.length+'</small><h2>'+esc(qs[gameIndex])+'</h2><p>'+T('testHint')+'</p>')+'</div>'+(gameIndex>=qs.length?button('restart','test-restart','primary','right'):['testYes','testSometimes','testNotYet'].map(k=>button(k,'test-answer:'+k,'secondary')).join('')),'s2-test-card');
  }
  if(game){const deck=decks[game],question=deck[gameIndex][L()];return title('services')+card('<div class="s2-game-playing"><small>'+esc(T(game))+' · '+(gameIndex+1)+'/'+deck.length+'</small><div class="s2-game-picture hero"></div><h2>'+esc(question)+'</h2><p>'+T('gameHint')+'</p></div>'+button(gameIndex===deck.length-1?'restart':'next','game-next','primary','right')+(getUser()?.partner?button('shareQuestion','game-share','secondary','send'):'') );}
  return '<div class="s2-service-heading">'+title('services')+'<p class="s2-subtitle">'+T('gamesDesc')+'</p></div>'+card('<div class="s2-feature-game"><div><h2>'+T('relationship')+'</h2>'+button('startGame','game:relationship','primary','right')+'</div><div class="s2-game-picture hero"></div></div>','s2-feature')+'<div class="s2-game-grid">'+[['know','talk'],['questions','hearts'],['wishesGame','gift'],['tests','tests']].map(([k,i])=>'<button type="button" data-s2="game:'+k+'" class="s2-card s2-game-tile"><span aria-hidden="true" class="s2-game-picture '+i+'"></span><strong>'+T(k)+'</strong>'+svg('right',19)+'</button>').join('')+'</div>'+stage45.services()+card('<div class="s2-coming"><span class="s2-symbol">'+svg('calm',32)+'</span><strong>'+T('psychologists')+'</strong><small>'+T('soon')+'</small></div>','s2-coming-card');
 }
 function render(page){
  if(!tabs.includes(page))return '';if(uid!==getUser()?.id)reset();
  const changed=active!==page;active=page;nav.hidden=false;nav.innerHTML=tabs.map(k=>'<button type="button" data-s2="nav:'+k+'" '+(k===page?'aria-current="page"':'')+'>'+svg(k,23)+'<span>'+T(k)+'</span></button>').join('');
  if(changed&&['home','calendar'].includes(page)){const m=page==='home'?localToday().slice(0,7):month;health.delete(m);healthError.delete(m);queueMicrotask(()=>void getHealth(m,true));}
  if(changed&&(page==='couple'||page==='home')){spaceError=false;queueMicrotask(()=>void getSpace(true));}
  queueMicrotask(()=>ensure(page));
  const body={home,calendar,couple,services}[page]();
  if(page==='couple'&&spaceTab==='chat')requestAnimationFrame(()=>{const list=root.querySelector('.s2-message-list');if(list)list.scrollTop=list.scrollHeight;});
  return '<div class="s2-screen" data-view="'+page+'" '+(page==='couple'&&spaceTab==='chat'&&space?.partner?'data-chat="true"':'')+'>'+body+'</div>';
 }
 function leave(){stage45.leave();if(uid!==getUser()?.id)reset();active=null;nav.hidden=true;stopPoll();}
 function cycleSheet(){
  if(!shouldShowCycle())return;
  const m=active==='calendar'?month:localToday().slice(0,7),c=monthData(m).cycle;
  openSheet('cycleSetup','<form class="form" data-s2-form="cycle"><p class="s2-muted">'+T('cycleHint')+'</p><label class="field">'+T('lastStart')+'<input type="date" name="lastStart" max="'+localToday()+'" value="'+esc(c?.lastStart||(active==='calendar'&&selected<=localToday()?selected:''))+'" required></label><label class="field">'+T('cycleLength')+'<input type="number" name="cycleLength" min="15" max="90" value="'+(c?.manualLength||28)+'" required></label><label class="field">'+T('periodLength')+'<input type="number" name="periodLength" min="1" max="20" value="'+(c?.periodLength||5)+'" required></label><label class="s2-toggle-row"><input type="checkbox" name="autoLength" '+(c?.autoLength!==false?'checked':'')+'>'+T('automatic')+'</label>'+(c?.history?.length?'<p class="s2-muted">'+T('history')+': '+c.history.slice(0,6).map(dateLabel).join(', ')+'</p>':'')+'<p class="s2-disclaimer">'+T('estimateNote')+'</p><button class="primary" type="submit">'+T('save')+'</button></form>');
 }
 function logSheet(day,moodOverride=''){
  if(day>localToday()){notice(T('future'));return;}const l=findLog(day),mood=moodOverride||l?.mood||'',flow=l?.flow||'',c=monthData(day.slice(0,7)).cycle;
  openSheet(l?'editLog':'addLog','<form data-s2-form="log" class="form"><input type="hidden" name="day" value="'+esc(day)+'"><p class="s2-muted">'+esc(dateLabel(day))+' · '+(monthData(day.slice(0,7)).sharing?.logs?T('shared'):T('privateNote'))+'</p><label class="field">'+T('mood')+'<select name="mood"><option value="">—</option>'+moods.map(k=>'<option value="'+k+'" '+(mood===k?'selected':'')+'>'+T(k)+'</option>').join('')+'</select></label>'+(shouldShowCycle(c)?'<label class="field">'+T('flow')+'<select name="flow"><option value="">'+T('noFlow')+'</option>'+flows.map(k=>'<option value="'+k+'" '+(flow===k?'selected':'')+'>'+T(k)+'</option>').join('')+'</select></label>':'')+'<fieldset class="s2-check-chips"><legend>'+T('symptoms')+'</legend>'+symptomKeys.map(k=>'<label><input type="checkbox" name="symptom" value="'+k+'" '+(l?.symptoms?.includes(k)?'checked':'')+'><span>'+T(k)+'</span></label>').join('')+'</fieldset><label class="field">'+T('sleep')+'<input type="number" name="sleep" min="0" max="24" step=".5" value="'+esc(l?.sleepHours??'')+'"></label><label class="field">'+T('note')+'<textarea name="note" maxlength="500" rows="3">'+esc(l?.note||'')+'</textarea></label><button class="primary" type="submit">'+T('save')+'</button>'+(l?button('delete','log-delete:'+day,'danger'):'')+'</form>');
 }
 function wishSheet(w){openSheet(w?'edit':'addWish','<form class="form" data-s2-form="wish"><input name="id" type="hidden" value="'+esc(w?.id||'')+'"><label class="field">'+T('wishTitle')+'<input name="title" placeholder="'+esc(T('wishPlaceholder'))+'" value="'+esc(w?.title||'')+'" required maxlength="150"></label><label class="field">'+T('link')+'<input type="url" name="link" placeholder="https://…" value="'+esc(w?.link||'')+'" maxlength="2000"></label><div class="image-upload"><label class="image-picker secondary">'+svg('memory',20)+'<span data-image-label>'+T('chooseImage')+'</span><input type="file" name="image" accept="'+IMAGE_ACCEPT+'" aria-label="'+T('chooseImage')+'"></label>'+imagePasteMarkup(!!L())+'<div class="image-status" data-image-status role="status" aria-live="polite"></div><img class="s2-wish-photo image-preview" data-image-preview alt="" hidden><button type="button" class="link image-remove" data-s2="image-clear" hidden>'+T('removeImage')+'</button></div>'+(w?.hasImage?'<img class="s2-wish-photo" src="/api/stage2/wish/image?id='+esc(w.id)+'" alt=""><label class="s2-toggle-row"><input type="checkbox" name="keepImage" checked>'+T('keepImage')+'</label>':'')+'<button class="primary" type="submit">'+T('save')+'</button>'+(window.Telegram?.WebApp?.platform==='ios'?'<button class="link image-browser" type="button" data-s2="image-browser">'+T('imageBrowser')+'</button>':'')+'</form>');}
 function imageStatus(form,text,error=false){const status=form.querySelector('[data-image-status]');if(status){status.textContent=text;status.classList.toggle('image-error',error);}}
 function clearWishImage(form){const state=wishUploads.get(form);if(state)state.cancelled=true;wishUploads.delete(form);form.elements.image.value='';const preview=form.querySelector('[data-image-preview]');preview.removeAttribute('src');preview.hidden=true;form.querySelector('[data-s2="image-clear"]').hidden=true;form.querySelector('[data-image-label]').textContent=T('chooseImage');form.querySelector('button[type=submit]').disabled=false;imageStatus(form,'');}
 async function selectWishImage(input,file=input.files?.[0]){
  const form=input.form;if(!form||!file)return;
  // Keep the temporary iOS file attached until a local copy has been read.
  const previous=wishUploads.get(form);if(previous?.pending)return;
  const state={pending:true,data:null,error:false,cancelled:false};wishUploads.set(form,state);
  const submit=form.querySelector('button[type=submit]'),preview=form.querySelector('[data-image-preview]'),remove=form.querySelector('[data-s2="image-clear"]');
  submit.disabled=true;preview.hidden=true;preview.removeAttribute('src');remove.hidden=false;
  form.querySelector('[data-image-label]').textContent=T('changeImage');imageStatus(form,T('prepareImage'));
  try{
   const jpeg=await prepareImage(file,{onProgress:v=>{if(!state.cancelled&&form.isConnected)imageStatus(form,imageProgress(v,!!L()));},onCopied:()=>{if(wishUploads.get(form)===state){input.value='';}}});
   if(state.cancelled||!form.isConnected||wishUploads.get(form)!==state)return;
   state.data=jpeg;state.pending=false;preview.src=jpeg;preview.hidden=false;imageStatus(form,T('imageReady'));submit.disabled=false;
  }catch(e){
   if(state.cancelled||!form.isConnected||wishUploads.get(form)!==state)return;
   state.pending=false;state.error=true;input.value='';imageStatus(form,imageError(e.code,!!L())||T('imageDecode'),true);
   // The user can choose again or remove the failed selection; never silently save without it.
  }
 }
 function memorySheet(m){openSheet(m?'edit':'addMemory','<form class="form" data-s2-form="memory"><input type="hidden" name="id" value="'+esc(m?.id||'')+'"><label class="field">'+T('memoryTitle')+'<input name="title" maxlength="100" value="'+esc(m?.title||'')+'" required></label><label class="field">'+T('memoryDate')+'<input name="day" type="date" value="'+esc(m?.day||localToday())+'" max="'+localToday()+'" required></label><label class="field">'+T('memoryBody')+'<textarea name="body" maxlength="500" rows="4">'+esc(m?.body||'')+'</textarea></label><label class="field">'+T('link')+'<input type="url" name="link" placeholder="https://…" maxlength="2000" value="'+esc(m?.link||'')+'"></label><button class="primary" type="submit">'+T('save')+'</button></form>');}
 function sharingSheet(){const d=monthData(active==='calendar'?month:localToday().slice(0,7));if(!d.partner)return;openSheet('sharing','<form class="form" data-s2-form="sharing"><p class="s2-muted">'+T('shareWarning')+'</p><label class="s2-toggle-row"><input type="checkbox" name="logs" '+(d.sharing?.logs?'checked':'')+'>'+T('shareLogs')+'</label>'+(shouldShowCycle()?'<label class="s2-toggle-row"><input type="checkbox" name="cycle" '+(d.sharing?.cycle?'checked':'')+'>'+T('shareCycle')+'</label>':'')+'<button class="primary" type="submit">'+T('save')+'</button></form>');}
 async function mutation(fn,el){
  if(mutating)return;mutating=true;if(el)el.disabled=true;try{await fn();}catch(e){notice(e.message||T('error'));}finally{mutating=false;if(el)el.disabled=false;}
 }
 async function refreshHealth(m){health.delete(m);healthError.delete(m);await getHealth(m,true);}
 function act(evt){
  const b=evt.target.closest('[data-s2]');if(!b)return;evt.preventDefault();const [name,param,extra]=b.dataset.s2.split(':');if(mutating&&name!=='nav')return;
  if(name==='nav'){go(param);return;}
  if(name==='sheet-close'){closeSheet();return;}
  if(name==='health-owner'){healthOwner=param;mode='month';paint();return;}
  if(name==='sharing-open'){sharingSheet();return;}
  if(name==='image-clear'){const f=b.closest('form');if(f)clearWishImage(f);return;}
  if(name==='image-browser'){openPhotoBrowser('wishlist');return;}
  if(name==='wish-edit'){wishSheet(space.wishes.find(w=>w.id===param));return;}
  if(name==='memory-edit'){memorySheet(space.memories.find(m=>m.id===param&&m.mine));return;}
  if(name==='calendar-mode'){mode=param;paint();return;}
  if(name==='month'){month=monthMove(month,Number(param));selected=month===localToday().slice(0,7)?localToday():month+'-01';paint();return;}
  if(name==='select'){selected=param;paint();return;}
  if(name==='day-open'){healthOwner='self';selected=param;month=param.slice(0,7);go('calendar');return;}
  if(name==='space'){spaceTab=param;paint();return;}
  if(name==='cycle-open'){cycleSheet();return;}
  if(name==='mood'){logSheet(localToday(),param);return;}
  if(name==='log-open'){logSheet(param);return;}
  if(name==='wish-open'){wishSheet();return;}
  if(name==='memory-open'){memorySheet();return;}
  if(name==='game'){game=param;gameIndex=0;testAnswers=[];paint();return;}
  if(name==='test-answer'){testAnswers.push(param);gameIndex++;paint();return;}
  if(name==='test-restart'){gameIndex=0;testAnswers=[];paint();return;}
  if(name==='game-next'){gameIndex=(gameIndex+1)%decks[game].length;paint();return;}
  void mutation(async()=>{
   if(name==='health-retry'){await getHealth(active==='home'?localToday().slice(0,7):month,true);}
   else if(name==='space-retry'||name==='space-refresh'){await getSpace(true,name==='space-refresh');}
   else if(name==='cycle-mark'){if(shouldShowCycle()&&confirm(dateLabel(extra)+' · '+T(param==='start'?'markStart':'markEnd')+' — '+T('markConfirm'))){await api('stage2/cycle/mark',{day:extra,flow:param});health.clear();await refreshHealth(active==='calendar'?month:localToday().slice(0,7));notice(T('saved'));}}
   else if(name==='cycle-delete'){if(confirm(T('confirmRemove'))){await api('stage2/cycle/delete',{});health.clear();await refreshHealth(month);notice(T('saved'));}}
   else if(name==='log-delete'){if(confirm(T('confirmRemove'))){await api('stage2/log/delete',{day:param});closeSheet();await refreshHealth(param.slice(0,7));notice(T('saved'));}}
   else if(name==='wish-toggle'){const w=space.wishes.find(x=>x.id===param);if(w){await api('stage2/wish/toggle',{id:param,completed:!w.completed});await getSpace(true);}}
   else if(name==='wish-delete'||name==='memory-delete'){if(confirm(T('confirmRemove'))){await api('stage2/'+(name==='wish-delete'?'wish':'memory')+'/delete',{id:param});await getSpace(true);}}
   else if(name==='game-share'){await api('stage2/message',{body:decks[game][gameIndex][L()]});notice(T('sent'));}
  },b);
 }
 function submit(evt){
  const f=evt.target;if(!f?.dataset.s2Form)return;evt.preventDefault();const d=new FormData(f),kind=f.dataset.s2Form;
  void mutation(async()=>{
   if(kind==='cycle'){await api('stage2/cycle',{lastStart:d.get('lastStart'),cycleLength:Number(d.get('cycleLength')),periodLength:Number(d.get('periodLength')),autoLength:d.has('autoLength')});closeSheet();health.clear();await refreshHealth(active==='calendar'?month:localToday().slice(0,7));notice(T('saved'));}
   else if(kind==='log'){const day=String(d.get('day'));const body={day,mood:d.get('mood')||null,flow:d.get('flow')||null,symptoms:d.getAll('symptom'),sleepHours:d.get('sleep')===''||d.get('sleep')===null?null:Number(d.get('sleep')),note:d.get('note')||''};await api('stage2/log',body);closeSheet();health.clear();await refreshHealth(day.slice(0,7));notice(T('saved'));}
   else if(kind==='message'){const input=f.elements.body,body=String(d.get('body'));await api('stage2/message',{body});if(input.value===body)input.value='';await getSpace(true,true);requestAnimationFrame(()=>{const list=root.querySelector('.s2-message-list');if(list&&active==='couple'&&spaceTab==='chat')list.scrollTop=list.scrollHeight;});}
   else if(kind==='sharing'){await api('stage2/sharing',{logs:d.has('logs'),cycle:d.has('cycle')});closeSheet();health.clear();await refreshHealth(active==='calendar'?month:localToday().slice(0,7));notice(T('saved'));}
   else if(kind==='wish'){const id=d.get('id'),upload=wishUploads.get(f);if(upload?.pending||upload?.error)throw Error(T(upload.pending?'prepareImage':'imageDecode'));const image=upload?.data||null,button=f.querySelector('button[type=submit]'),input=f.elements.image;button.textContent=T('imageSaving');input.disabled=true;try{await api('stage2/wish'+(id?'/update':''),{id,title:d.get('title'),link:d.get('link'),image,keepImage:!image&&d.has('keepImage')});closeSheet();await getSpace(true);notice(T('saved'));}catch(e){imageStatus(f,e.message||T('error'),true);throw e;}finally{button.textContent=T('save');input.disabled=false;}}
   else if(kind==='memory'){const id=d.get('id');await api('stage2/memory'+(id?'/update':''),{id,title:d.get('title'),body:d.get('body'),day:d.get('day'),link:d.get('link')});closeSheet();await getSpace(true);notice(T('saved'));}
  },f.querySelector('button[type=submit]'));
 }
 root.addEventListener('pointerdown',e=>{if(e.target.closest('.s2-composer button[type=submit]')&&document.activeElement?.closest('.s2-composer input'))e.preventDefault();});
 for(const node of [root,nav,sheet]){node.addEventListener('click',act);node.addEventListener('submit',submit);}
 for(const event of ['input','change'])sheet.addEventListener(event,e=>{if(e.target.matches('input[type=file][name=image]'))void selectWishImage(e.target);});
 bindImagePaste(sheet,selectWishImage,()=>!!L());
 const outsideSheet=e=>{const r=sheet.getBoundingClientRect();return e.target===sheet&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom);};
 sheet.addEventListener('pointerdown',e=>{outsidePointer=outsideSheet(e);});
 sheet.addEventListener('click',e=>{const close=outsidePointer&&outsideSheet(e);outsidePointer=false;if(close)closeSheet();});
 sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet();});
 function back(){
  if(stage45.back())return true;
  if(sheet.open){closeSheet();return true;}
  if(active==='services'&&game){game=null;paint();return true;}
  if(active==='couple'&&spaceTab!=='chat'){spaceTab='chat';paint();return true;}
  return false;
 }
 return {render,leave,reset,tabs,back,hasOpenDialog:()=>sheet.open||stage45.hasOpenDialog(),openSpace(tab){if(uid!==getUser()?.id)reset();spaceTab=tab;go('couple');}};
}
