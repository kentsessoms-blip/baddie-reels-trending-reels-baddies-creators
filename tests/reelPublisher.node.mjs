import test from 'node:test';
import assert from 'node:assert/strict';
import { SOCIAL_CHANNELS, normalizePost, postManifest, validateVideo, validSchedule, channelCaption, toggleChannel, scopeFor, mediaWarnings, MAX_VIDEO_BYTES } from '../src/lib/reelPublisher.mjs';
const file={name:'original.mp4',size:1000,type:'video/mp4'};
test('only approved roadmap IDs, unique and custom captions scoped',()=>{
  const d=normalizePost({caption:'General caption',destinations:['instagram','x','instagram','not-a-provider'],variants:{instagram:'Unique',bad:'ignore'}});
  assert.equal(SOCIAL_CHANNELS.length,6);assert.deepEqual(d.destinations,['instagram','x']);assert.equal(channelCaption(d,'instagram'),'Unique');assert.equal(channelCaption(d,'x'),'General caption');assert.equal(channelCaption(d,'bad'),'');
  assert.deepEqual(toggleChannel(d,'bad'),d);assert.deepEqual(toggleChannel(d,'x').destinations,['instagram']);
});
test('file limits and format guard',()=>{
  assert.equal(validateVideo(file),'');assert.ok(validateVideo({name:'file.exe',size:20,type:'video/mp4'}));assert.ok(validateVideo({...file,size:MAX_VIDEO_BYTES+1}));assert.ok(validateVideo({...file,type:'text/html'}));assert.ok(validateVideo(null));
});
test('manifest never claims a video was published; rights and schedule required',()=>{
  const d={title:'Test',caption:'Caption #test',destinations:['youtube'],rights:true};
  assert.throws(()=>postManifest({...d,rights:false},'BadBoy',file));
  assert.throws(()=>postManifest({...d,schedule:'2000-01-01T00:00'},'BadBoy',file));
  assert.throws(()=>postManifest({...d,destinations:[]},'BadBoy',file));
  const m=postManifest(d,'BadBoy',file);assert.equal(m.status,'manual_export_only');assert.equal(m.channels[0].status,'not_published');assert.equal(m.channels[0].caption,'Caption #test');
  assert.equal(validSchedule(''),true);assert.equal(validSchedule('invalid'),false);
});
test('profile/brand scopes are isolated, and aspect warning does not claim conversion',()=>{
  assert.notEqual(scopeFor('BadBoy','u1','p1'),scopeFor('BadBoy','u2','p1'));assert.notEqual(scopeFor('BadBoy','u1','p1'),scopeFor('Baddie','u1','p1'));assert.throws(()=>scopeFor('BadBoy','','p1'));
  assert.equal(mediaWarnings({width:1080,height:1920,duration:20}).length,0);
  assert.equal(mediaWarnings({width:1920,height:1080,duration:201}).length,2);
});
