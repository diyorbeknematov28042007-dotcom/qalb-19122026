import {mkdir,copyFile} from 'node:fs/promises';
// Keep the LGPL decoder separate, unmodified, and dynamically loadable.
// Source: https://github.com/hoppergee/heic-to/tree/v1.6.7
const vendor=new URL('../public/vendor/',import.meta.url);
await mkdir(vendor,{recursive:true});
await copyFile(new URL('../node_modules/heic-to/dist/csp/heic-to.js',import.meta.url),new URL('heic-to.js',vendor));
await copyFile(new URL('../node_modules/heic-to/LICENSE',import.meta.url),new URL('heic-to.LICENSE.txt',vendor));
