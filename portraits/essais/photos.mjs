// Fait les photos légères à partir des 16 JPG : node essais/photos.mjs (ou npm run photos). À relancer quand un animal change.
import sharp from'sharp';import{readdirSync,mkdirSync}from'fs';
const D='public/img/animaux/';mkdirSync(D+'petit',{recursive:true});
for(const f of readdirSync(D).filter(f=>f.endsWith('.jpg'))){const n=f.slice(0,-4);await sharp(D+f).webp({quality:76}).toFile(`${D}${n}.webp`);await sharp(D+f).resize(360,360).webp({quality:72}).toFile(`${D}petit/${n}.webp`)}
