// Shared local image pipeline. Originals never leave the device; only a resized JPEG is uploaded.
export const IMAGE_ACCEPT='image/*,.heic,.heif,.jpg,.jpeg,.png,.webp,.avif';
const MAX_BYTES=40*1024*1024;
const validJpeg=s=>typeof s==='string'&&s.startsWith('data:image/jpeg;base64,')&&s.length>100;
export class UploadImageError extends Error{constructor(code){super(code);this.code=code;}}
function timeout(p,ms=16000){let timer;return Promise.race([p,new Promise((_,reject)=>{timer=setTimeout(()=>reject(new UploadImageError('decode')),ms);})]).finally(()=>clearTimeout(timer));}
function loadSource(src){return timeout(new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>im.naturalWidth&&im.naturalHeight?resolve(im):reject(new UploadImageError('decode'));im.onerror=()=>reject(new UploadImageError('decode'));im.src=src;}));}
async function loadBlob(blob){
 // Blob URLs avoid huge base64 copies and work with native iOS photo decoding.
 const url=URL.createObjectURL(blob);
 try{return await loadSource(url);}finally{URL.revokeObjectURL(url);}
}
const readDataUrl=blob=>timeout(new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(String(r.result));r.onerror=()=>reject(new UploadImageError('decode'));r.onabort=()=>reject(new UploadImageError('decode'));r.readAsDataURL(blob);}));
async function heicFile(file){
 if(/heic|heif/i.test(file.type)||/\.(heic|heif)$/i.test(file.name||''))return true;
 try{const head=await file.slice(0,36).arrayBuffer();const s=new TextDecoder().decode(head);return s.slice(4,8)==='ftyp'&&/heic|heix|hevc|hevx|mif1|msf1/.test(s.slice(8));}catch{return false;}
}
async function decode(file){
 try{return await loadBlob(file);}catch{}
 if(await heicFile(file)){
  try{const {heicTo}=await import('/vendor/heic-to.js');const output=await timeout(heicTo({blob:file,type:'image/jpeg',quality:.9}),35000);return await loadBlob(output);}catch{}
 }
 // Some WebViews accept FileReader data URLs or ImageBitmap but not blob URLs.
 if(typeof createImageBitmap==='function'){try{return await timeout(createImageBitmap(file,{imageOrientation:'from-image'}));}catch{}}
 try{return await loadSource(await readDataUrl(file));}catch{throw new UploadImageError('decode');}
}
export async function prepareImage(file,{maxSide=640,maxChars=190000,square=false,background='#fff'}={}){
 if(!file?.size)throw new UploadImageError('empty');
 if(file.size>MAX_BYTES)throw new UploadImageError('large');
 let image;
 try{
  image=await decode(file);
  const width=image.naturalWidth||image.width,height=image.naturalHeight||image.height;
  if(!width||!height||width*height>70_000_000)throw new UploadImageError('large');
  const canvas=document.createElement('canvas');
  const crop=square?Math.min(width,height):null,sourceW=crop||width,sourceH=crop||height;
  // Shrink dimensions as well as quality instead of rejecting detailed phone photos.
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
 }catch(e){throw e instanceof UploadImageError?e:new UploadImageError('decode');}
 finally{image?.close?.();}
}
