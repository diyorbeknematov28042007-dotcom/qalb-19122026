import assert from 'node:assert/strict';
import {test} from 'node:test';

test('Telegram photo selection reads a native JPEG despite HEIC metadata and an unavailable FileReader', async t=>{
 const bytes=new Uint8Array([255,216,255,224,0,16,74,70,73,70,255,217]);
 const file=new File([bytes],'IMG_01.heic',{type:'image/heic'});
 const stages=[];
 let uploadedType,attachedCopy;
 t.mock.method(URL,'createObjectURL',blob=>{uploadedType=blob.type;return 'blob:fixture';});
 t.mock.method(URL,'revokeObjectURL',()=>{});
 globalThis.window={Telegram:{WebApp:{platform:'ios'}}};
 globalThis.FileReader=class {
  readAsArrayBuffer(){this.onerror?.();}
  readAsDataURL(){this.onerror?.();}
 };
 globalThis.Image=class {
  naturalWidth=100;
  naturalHeight=80;
  set src(_){this.onload?.();}
 };
 const jpeg='data:image/jpeg;base64,'+'a'.repeat(120);
 globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},fillRect(){}}),toDataURL:()=>jpeg})};
 t.after(()=>{for(const key of ['window','FileReader','Image','document'])delete globalThis[key];});
 const {IMAGE_ACCEPT,prepareImage}=await import('../public/image-upload.js');
 assert.equal(IMAGE_ACCEPT.split(',')[0],'image/jpeg');
 assert.ok(!IMAGE_ACCEPT.includes('heic'));
 const result=await prepareImage(file,{onProgress:stage=>stages.push(stage),onCopied:()=>{attachedCopy=stages.at(-1);}});
 assert.equal(attachedCopy,'read');
 assert.equal(uploadedType,'image/jpeg');
 assert.deepEqual(stages,['read','decode','encode']);
 assert.equal(result,jpeg);
});

test('Pasting an image uses the file picker pipeline and ignores copied text', async ()=>{
 const {bindImagePaste}=await import('../public/image-upload.js');
 const input={disabled:false};
 const status={textContent:''};
 const details={open:true,parentElement:{querySelector:()=>input},querySelector:()=>status};
 const field={matches:()=>true,closest:()=>details};
 const callbacks=[];
 let paste;
 bindImagePaste({addEventListener:(event,handler)=>{assert.equal(event,'paste');paste=handler;}},(...args)=>callbacks.push(args),()=>false);
 const receive=files=>paste({target:field,preventDefault(){},clipboardData:{files}});
 receive([]);
 assert.match(status.textContent,/topilmadi/);
 assert.equal(callbacks.length,0);
 const photo=new File(['test image'],'image.png',{type:'image/png'});
 receive([photo]);
 assert.deepEqual(callbacks,[[input,photo]]);
 assert.equal(status.textContent,'');
 assert.equal(details.open,false);
});
