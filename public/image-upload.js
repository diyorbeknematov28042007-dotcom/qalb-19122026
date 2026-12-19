// Read the picker-owned file before resetting/disabling its input. iOS WebViews can
// invalidate a native photo selection when the input is reset too early.
const ios=()=>window.Telegram?.WebApp?.platform==='ios'||/iPhone|iPad|iPod/i.test(navigator.userAgent);
export const IMAGE_ACCEPT=ios()?'image/*':'image/*,.heic,.heif,.jpg,.jpeg,.png,.webp,.avif';
const MAX_BYTES=40*1024*1024;
const validJpeg=s=>typeof s==='string'&&s.startsWith('data:image/jpeg;base64,')&&s.length>100;
export class UploadImageError extends Error{constructor(code){super(code);this.code=code;}}
function timeout(p,ms=16000,code='decode'){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new UploadImageError(code)),ms);})]).finally(()=>clearTimeout(timer));}
function readFile(blob,mode,ms=22000){return new Promise((resolve,reject)=>{const r=new FileReader();let timer;const finish=(fn,v)=>{clearTimeout(timer);r.onload=r.onerror=r.onabort=null;fn(v);};r.onload=()=>finish(resolve,r.result);r.onerror=r.onabort=()=>finish(reject,new UploadImageError('read'));timer=setTimeout(()=>{finish(reject,new UploadImageError('read'));try{r.abort();}catch{}},ms);try{r[mode](blob);}catch{finish(reject,new UploadImageError('read'));}});}
async function stableFile(file){
 if(!file?.size)throw new UploadImageError('empty');if(file.size>MAX_BYTES)throw new UploadImageError('large');
 // FileReader works with the temporary file handles from the native iOS picker.
 // Copy the bytes to a fresh Blob while the selection is still attached.
 let bytes;try{bytes=await readFile(file,'readAsArrayBuffer');}catch{try{bytes=await timeout(file.arrayBuffer(),22000,'read');}catch{throw new UploadImageError('read');}}
 if(!(bytes instanceof ArrayBuffer)||!bytes.byteLength)throw new UploadImageError('empty');
 if(bytes.byteLength>MAX_BYTES)throw new UploadImageError('large');
 const head=new Uint8Array(bytes,0,Math.min(16,bytes.byteLength));
 const jpeg=head[0]===255&&head[1]===216, png=head[0]===137&&head[1]===80&&head[2]===78&&head[3]===71;
 const mime=jpeg?'image/jpeg':png?'image/png':file.type||'';
 return new File([bytes],file.name||'photo',{type:mime});
}
function loadSource(src,ms=10000){return timeout(new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.naturalWidth&&im.naturalHeight?resolve(im):reject(new UploadImageError('decode'));im.onerror=()=>reject(new UploadImageError('decode'));im.src=src;}),ms);}
async function loadBlob(blob){
 const url=URL.createObjectURL(blob);
 try{const image=await loadSource(url);return {image,dispose:()=>URL.revokeObjectURL(url)};}catch(e){URL.revokeObjectURL(url);throw e;}
}
const readDataUrl=async blob=>String(await readFile(blob,'readAsDataURL'));
async function heicFile(file){
 if(/heic|heif/i.test(file.type)||/\.(heic|heif)$/i.test(file.name||''))return true;
 try{const head=await file.slice(0,36).arrayBuffer(),s=new TextDecoder().decode(head);return s.slice(4,8)==='ftyp'&&/heic|heix|hevc|hevx|mif1|msf1/.test(s.slice(8));}catch{return false;}
}
async function heicDecode(file){const {heicTo}=await import('/vendor/heic-to.js');const output=await timeout(heicTo({blob:file,type:'image/jpeg',quality:.86}),35000);return loadBlob(output);}
async function decode(file,isHeic){
 // Safari can read a data: URL even when a blob: URL image fails in WebKit.
 if(ios()&&!isHeic&&file.size<=12*1024*1024)try{return {image:await loadSource(await readDataUrl(file)),dispose:()=>{}};}catch{}
 try{return await loadBlob(file);}catch{}
 if(isHeic)try{return await heicDecode(file);}catch{}
 if(typeof createImageBitmap==='function'){try{const image=await timeout(createImageBitmap(file,{imageOrientation:'from-image'}));return {image,dispose:()=>image.close?.()};}catch{}}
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
  onProgress('read');const stable=await stableFile(file);onCopied();
  onProgress('decode');const heic=await heicFile(stable);decoded=await decode(stable,heic);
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
export function openPhotoBrowser(view){const u=new URL(location.origin);u.searchParams.set('view',view);try{if(typeof window.Telegram?.WebApp?.openLink==='function')window.Telegram.WebApp.openLink(u.href,{try_instant_view:false});else location.href=u.href;}catch{location.href=u.href;}}
