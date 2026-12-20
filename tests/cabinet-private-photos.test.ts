import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {normalizeCabinetPhoto,validatePrivateCabinetPhotos} from '../lib/cabinet-private-photos';
import {MAX_CABINET_PHOTO_BYTES,MAX_CABINET_PHOTOS,MAX_CABINET_REQUEST_BYTES} from '../lib/cabinet-photo-limits';
const fixture=JSON.parse(readFileSync(new URL('./synthetic-private-photo.json',import.meta.url),'utf8'));
const jpeg=Buffer.from(fixture.jpegBase64,'base64');
test('private photo preserves valid JPEG and dimensions, strips metadata, rejects client metadata',()=>{
 const marker=Buffer.from([255,225,0,8,69,88,73,70,0,0]);
 const withExif=Buffer.concat([jpeg.subarray(0,2),marker,jpeg.subarray(2)]);
 const photo=normalizeCabinetPhoto({jpegBase64:withExif.toString('base64'),width:9999,height:9999,bytes:0});
 assert.equal(photo.width,24);assert.equal(photo.height,16);assert.equal(photo.bytes,Buffer.from(photo.jpegBase64,'base64').length);
 assert.equal(Buffer.from(photo.jpegBase64,'base64').includes(Buffer.from('EXIF')),false);
 assert.deepEqual(normalizeCabinetPhoto(photo),photo);
 assert.throws(()=>normalizeCabinetPhoto({...fixture,secureUrl:'https://example.test/photo.jpg'}));
});
test('malformed and oversized uploads, fake base64 and trailing payload fail closed',()=>{
 const bad=[null,{}, {jpegBase64:'aGVsbG8='},{jpegBase64:fixture.jpegBase64+'AAAA'},{jpegBase64:Buffer.concat([jpeg,Buffer.from('<script>')]).toString('base64')},{jpegBase64:Buffer.alloc(MAX_CABINET_PHOTO_BYTES+1).toString('base64')},{jpegBase64:jpeg.subarray(0,-2).toString('base64')}];
 for(const x of bad)assert.throws(()=>normalizeCabinetPhoto(x));
 const huge=Buffer.from(jpeg);const frame=huge.indexOf(Buffer.from([255,192]));huge.writeUInt16BE(60000,frame+5);assert.throws(()=>normalizeCabinetPhoto({jpegBase64:huge.toString('base64')}));
 assert.throws(()=>validatePrivateCabinetPhotos(Array(5).fill(fixture)));
 assert.equal(validatePrivateCabinetPhotos(Array(4).fill(fixture)).length,4);
 assert.ok(MAX_CABINET_PHOTOS*4*Math.ceil(MAX_CABINET_PHOTO_BYTES/3)+60000<MAX_CABINET_REQUEST_BYTES);
});
