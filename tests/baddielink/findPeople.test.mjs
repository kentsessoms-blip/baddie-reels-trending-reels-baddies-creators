import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { filterPeople, loadPeopleDirectory, publicHandle, PEOPLE_PATH } from "../../src/lib/peopleDirectory.mjs";

test("searches only the sanitized directory by name and handle; follows filter uses server or latest confirmed state", () => {
  const items = [
    { username: "isla", display_name: "Isla Rose", viewer_following: false },
    { username: "imani", display_name: "Imani Jones", viewer_following: true },
  ];
  assert.deepEqual(filterPeople(items, "ROSE").map(x=>x.username), ["isla"]);
  assert.deepEqual(filterPeople(items, "@IMANI").map(x=>x.username), ["imani"]);
  assert.deepEqual(filterPeople(items, "", true, { isla: { following: true }, imani: { following:false } }).map(x=>x.username), ["isla"]);
});
test("public profile links resolve only on established HTTPS BaddieLink domains", () => {
  assert.equal(publicHandle("@isla.rose"), "isla.rose");
  assert.equal(publicHandle("https://baddie.id/profile/isla.rose?source=qr"), "isla.rose");
  assert.equal(publicHandle("https://www.baddielink.me/isla"), "isla");
  for (const url of ["https://baddie.id.example.org/profile/isla", "https://baddie.id@evil.test/profile/isla", "javascript:alert(1)", "https://baddie.id/profile/%2Fetc", "https://baddie.id/profile/isla/other", "https://user@baddie.id/profile/isla", "http://baddie.id/profile/isla"]) assert.equal(publicHandle(url), "");
});
test("reads only existing approved discovery endpoint, bounds and deduplicates paginated results", async () => {
  const calls=[];
  const out=await loadPeopleDirectory(async (name, body)=>{
    calls.push([name, body]);
    return { data: { items: body.offset ? [{username:"Isla"}, {username:"Imani"}] : [{username:"isla"}, {username:"bad /handle"}], has_more: !body.offset, next_cursor: "24", state:"ok" } };
  });
  assert.equal(calls.length,2);
  assert.deepEqual(calls.map(([name, body]) => [name,body.scope,body.limit,body.offset]), [["getShowcaseCreators","all",24,0],["getShowcaseCreators","all",24,24]]);
  assert.deepEqual(out.items.map(x=>x.username), ["Isla", "Imani"]);
  const campus=await loadPeopleDirectory(async (name,body)=>{ assert.equal(name,"getShowcaseCreators");assert.equal(body.scope,"college");assert.equal(body.college_id,"howard");return {data:{state:"unavailable",items:[],note:"Not open yet"}}; },{collegeId:"howard"});
  assert.equal(campus.state,"unavailable");assert.equal(campus.note,"Not open yet");
});
test("bounds requests and rejects invalid cursor or backend errors", async () => {
  let calls=0;
  const out=await loadPeopleDirectory(async (_,body)=>{calls++; return {data:{items:[],has_more:true,next_cursor:String(body.offset+24)}};});
  assert.equal(calls,5);assert.equal(out.limited,true);
  await assert.rejects(loadPeopleDirectory(async()=>({data:{has_more:true,next_cursor:0,items:[]}})),/Invalid directory cursor/);
  await assert.rejects(loadPeopleDirectory(async()=>({data:{error:"Unavailable"}})),/Unavailable/);
});
test("Find People is linked from both headers, keeps shared mobile header hidden, and uses only existing follow + own profile read",()=>{
  const read=path=>readFileSync(new URL("../../"+path,import.meta.url),"utf8");
  assert.equal(PEOPLE_PATH,"/people/find");
  assert.match(read("src/App.jsx"), /path="\/people\/find" element=\{<FindPeople/);
  assert.match(read("src/components/home/premium/PremiumNav.jsx"), /to="\/people\/find"/);
  assert.match(read("src/components/reelstv/shell/BaddieShell.jsx"), /to: "\/people\/find"/);
  assert.match(read("src/components/mobile/MobilePageHeader.jsx"), /HIDDEN_PREFIXES[^\n]*"\/people\/find"/);
  const page=read("src/pages/FindPeople.jsx");
  assert.match(page,/invoke\("toggleFollow", \{ username: card.username \}\)/);
  assert.match(page,/created_by_id: user.id/);
  assert.match(page,/Contact matching isn't connected/);
  assert.match(page,/Facebook friend matching isn't connected/);
  assert.doesNotMatch(page,/SendEmail|inviteUser|navigator\.contacts|mediaDevices/);
});
