// Read the picker-owned file before resetting/disabling its input. iOS WebViews can
// invalidate a native photo selection when the input is reset too early.
const telegramIOS=()=>window.Telegram?.WebApp?.platform==='ios';
const ios=()=>telegramIOS()||/iPhone|iPad|iPod/i.test(navigator.userAgent);
// An explicit JPEG-first list lets the iOS photo picker transcode incompatible photos.
export const IMAGE_ACCEPT=telegramIOS()?'image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp':'image/*,.heic,.heif,.jpg,.jpeg,.png,.webp,.avif';
const MAX_BYTES=40*1024*1024;
const validJpeg=s=>typeof s==='string'&&s.startsWith('data:image/jpeg;base64,')&&s.length>100;
export class UploadImageError extends Error{constructor(code){super(code);this.code=code;}}
function timeout(p,ms=16000,code='decode'){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new UploadImageError(code)),ms);})]).finally(()=>clearTimeout(timer));}
function readFile(blob,mode,ms=22000){return new Promise((resolve,reject)=>{const r=new FileReader();let timer;const finish=(fn,v)=>{clearTimeout(timer);r.onload=r.onerror=r.onabort=null;fn(v);};r.onload=()=>finish(resolve,r.result);r.onerror=r.onabort=()=>finish(reject,new UploadImageError('read'));timer=setTimeout(()=>{finish(reject,new UploadImageError('read'));try{r.abort();}catch{}},ms);try{r[mode](blob);}catch{finish(reject,new UploadImageError('read'));}});}
async function stableFile(file){
 if(!file)throw new UploadImageError('empty');
 if(file.size>MAX_BYTES)throw new UploadImageError('large');
 // FileReader works with the temporary file handles from the native iOS picker.
 // Copy the bytes to a fresh Blob while the selection is still attached.
 let bytes,readable=false;
 for(const read of [()=>readFile(file,'readAsArrayBuffer',8000),()=>timeout(file.arrayBuffer(),8000,'read'),()=>timeout(new Response(file).arrayBuffer(),8000,'read')]){
  try{
   bytes=await read();
   if(bytes instanceof ArrayBuffer){readable=true;if(bytes.byteLength)break;}
  }catch{}
 }
 if(!(bytes instanceof ArrayBuffer)||!bytes.byteLength)throw new UploadImageError(readable?'empty':'read');
 if(bytes.byteLength>MAX_BYTES)throw new UploadImageError('large');
 const head=new Uint8Array(bytes,0,Math.min(16,bytes.byteLength));
 const jpeg=head[0]===255&&head[1]===216, png=head[0]===137&&head[1]===80&&head[2]===78&&head[3]===71;
 const brands=new TextDecoder().decode(bytes.slice(4,36));
 const heif=brands.startsWith('ftyp')&&!/avif|avis/.test(brands)&&/heic|heix|hevc|hevx|mif1|msf1/.test(brands);
 const mime=jpeg?'image/jpeg':png?'image/png':heif?'image/heic':file.type||'';
 return {blob:new Blob([bytes],{type:mime}),heic:heif||(!jpeg&&!png&&(/heic|heif/i.test(mime)||/\.(heic|heif)$/i.test(file.name||'')))};
}
function loadSource(src,ms=10000){return timeout(new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.naturalWidth&&im.naturalHeight?resolve(im):reject(new UploadImageError('decode'));im.onerror=()=>reject(new UploadImageError('decode'));im.src=src;}),ms);}
async function loadBlob(blob){
 const url=URL.createObjectURL(blob);
 try{const image=await loadSource(url);return {image,dispose:()=>URL.revokeObjectURL(url)};}catch(e){URL.revokeObjectURL(url);throw e;}
}
const readDataUrl=async blob=>String(await readFile(blob,'readAsDataURL'));
async function heicDecode(file){
 const {heicTo}=await import('/vendor/heic-to.js');
 if(typeof createImageBitmap==='function'){
  try{
   const image=await timeout(heicTo({blob:file,type:'bitmap'}),35000);
   return {image,dispose:()=>image.close()};
  }catch(error){
   if(error?.name!=='NotSupportedError'&&error?.name!=='InvalidStateError')throw error;
  }
 }
 const output=await timeout(heicTo({blob:file,type:'image/jpeg',quality:.86}),35000);
 return loadBlob(output);
}
async function decode(file,isHeic){
 // Safari can read a data: URL even when a blob: URL image fails in WebKit.
 if(ios()&&!isHeic&&file.size<=12*1024*1024)try{return {image:await loadSource(await readDataUrl(file)),dispose:()=>{}};}catch{}
 try{return await loadBlob(file);}catch{}
 if(typeof createImageBitmap==='function'){try{const image=await timeout(createImageBitmap(file,{imageOrientation:'from-image'}));return {image,dispose:()=>image.close?.()};}catch{}}
 if(isHeic)return heicDecode(file);
 try{return {image:await loadSource(await readDataUrl(file)),dispose:()=>{}};}catch{throw new UploadImageError('decode');}
}
function canvasJpeg(image,{maxSide,maxChars,square,background}){
 const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
 if(!width||!height||width*height>70_000_000)throw new UploadImageError('large');
 const canvas=document.createElement('canvas');
 try{
  const crop=square?Math.min(width,height):null,sourceW=crop||width,sourceH=crop||height;
  for(const factor of [1,.8,.64,.48,.36]){
   const scale=Math.min(1,maxSide*factor/Math.max(sourceW,sourceH));
   canvas.width=Math.max(1,Math.round(sourceW*scale));canvas.height=Math.max(1,Math.round(sourceH*scale));
   const ctx=canvas.getContext('2d');if(!ctx)throw new UploadImageError('decode');
   ctx.fillStyle=background;ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
   ctx.drawImage(image,(width-sourceW)/2,(height-sourceH)/2,sourceW,sourceH,0,0,canvas.width,canvas.height);
   for(const quality of [.88,.76,.64,.52,.4,.28]){
    const jpeg=canvas.toDataURL('image/jpeg',quality);
    if(validJpeg(jpeg)&&jpeg.length<=maxChars)return jpeg;
   }
  }
  throw new UploadImageError('large');
 }finally{canvas.width=canvas.height=1;}
}
export async function prepareImage(file,{maxSide=640,maxChars=190000,square=false,background='#fff',onProgress=()=>{},onCopied=()=>{}}={}){
 let decoded;
 const settings={maxSide,maxChars,square,background};
 try{
  onProgress('read');const {blob:stable,heic}=await stableFile(file);onCopied();
  onProgress('decode');decoded=await decode(stable,heic);
  onProgress('encode');
  try{return canvasJpeg(decoded.image,settings);}catch(error){
   if(!heic||error.code==='large')throw error;
   decoded.dispose();decoded=null;decoded=await heicDecode(stable);return canvasJpeg(decoded.image,settings);
  }
 }catch(error){throw error instanceof UploadImageError?error:new UploadImageError('decode');}
 finally{decoded?.dispose();}
}
export function imageProgress(stage,ru=false){return ({read:ru?'Чтение фото…':'Rasm o‘qilmoqda…',decode:ru?'Открытие формата фото…':'Rasm formati ochilmoqda…',encode:ru?'Уменьшение размера…':'Rasm hajmi kichraytirilmoqda…'})[stage]||'';}
export function imageError(code,ru=false){return ({empty:ru?'Фото не получено. Выберите ещё раз.':'Rasm olinmadi. Qayta tanlang.',read:ru?'Telegram не передал фото. Попробуйте через браузер.':'Telegram rasmni o‘qishga bermadi. Brauzer orqali urinib ko‘ring.',large:ru?'Фото слишком большое. Выберите до 40 МБ.':'Rasm juda katta. 40 MB gacha rasm tanlang.',decode:ru?'Фото не открылось. Попробуйте JPEG/PNG или браузер.':'Rasm ochilmadi. JPEG/PNG yoki brauzer orqali urinib ko‘ring.'})[code]||'';}
export function imagePasteMarkup(ru){
 const title=ru?'Вставить фото':'Rasmni qo‘yish';
 const hint=ru?'Скопируйте фото и вставьте его сюда.':'Galereyada rasmni nusxalang va shu yerga qo‘ying.';
 return '<details class="image-paste"><summary>'+title+'</summary><label>'+hint+'<textarea rows="1" data-image-paste aria-label="'+title+'"></textarea></label><p data-paste-status role="status"></p></details>';
}
export function bindImagePaste(container,onImage,isRussian){
 container.addEventListener('paste',event=>{
  if(!event.target.matches('[data-image-paste]'))return;
  event.preventDefault();
  const clipboard=event.clipboardData;
  const image=Array.from(clipboard?.files||[]).find(file=>file.type.startsWith('image/'))||
   Array.from(clipboard?.items||[]).find(item=>item.kind==='file'&&item.type.startsWith('image/'))?.getAsFile();
  const status=event.target.closest('details').querySelector('[data-paste-status]');
  if(!image){status.textContent=isRussian()?'В буфере обмена нет фото.':'Nusxalangan rasm topilmadi.';return;}
  const input=event.target.closest('.image-paste').parentElement.querySelector('input[type=file]');
  if(!input||input.disabled)return;
  status.textContent='';
  event.target.closest('details').open=false;
  void onImage(input,image);
 });
}
export function openPhotoBrowser(view){const u=new URL(location.origin);u.searchParams.set('view',view);try{if(typeof window.Telegram?.WebApp?.openLink==='function')window.Telegram.WebApp.openLink(u.href,{try_instant_view:false});else location.href=u.href;}catch{location.href=u.href;}}
