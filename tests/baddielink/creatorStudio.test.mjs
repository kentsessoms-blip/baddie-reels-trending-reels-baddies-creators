import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {STUDIO_GROUPS, STUDIO_TAB_IDS, resolveStudioTab, studioGroupFor} from '../../src/lib/creatorStudio.js';
import {vibesCreateHref} from '../../src/lib/vibesCreateIntent.js';
const read = p => readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('each of the 23 existing tabs is unique and accessible',()=>{
 const original = 'summary profile identity mytap get-tap featured links import reels video analytics growth contacts followers bookings tools ai templates theme card mycards orders pro'.split(' ');
 assert.deepEqual([...STUDIO_TAB_IDS].sort(),original.sort());
 for(const id of original){assert.equal(resolveStudioTab(id),id);assert.ok(studioGroupFor(id).tabs.some(([key])=>key===id));}
 assert.equal(STUDIO_GROUPS.length,5);
 for (const value of [null,'','__proto__','bad-tab']) assert.equal(resolveStudioTab(value),'summary');
});
test('all grouped tabs still render a matching panel and get-tap no longer falls back',()=>{
 const dashboard=read('src/pages/Dashboard.jsx');
 for(const id of STUDIO_TAB_IDS) assert.ok(dashboard.includes('tab === "'+id+'"'),id);
 assert.match(dashboard,/resolveStudioTab\(requestedTab\)/);
 assert.match(dashboard,/tab === "profile" && <><ProfileEditor/);
 assert.match(dashboard,/tab === "identity" && <MemberActions/);
});
test('existing route and composer intent are preserved',()=>{
 const router=read('src/App.jsx');
 for(const route of ['/reels','/baddielink','/tap','/dashboard','/creator/earnings','/messages','/hbcu-baddies','/baddietrucker','/pricing','/register','/vibes','/t/:code','/:username']) assert.ok(router.includes('path="'+route+'"'),route);
 assert.equal(vibesCreateHref(true),'/vibes?create=1');
 assert.equal(new URL(vibesCreateHref(false),'https://example.test').searchParams.get('returnTo'),'/vibes?create=1');
});
