import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import postcss from 'postcss';
const read=p=>readFileSync(new URL('../../'+p,import.meta.url),'utf8');
test('video is first when feed has data; empty and failed states remain',()=>{
 const page=read('src/pages/BaddieReels.jsx');
 const feed=read('src/components/reels/branded/ReelsSnapFeed.jsx');
 assert.match(page,/hasFeed \? \(\s*<ReelsSnapFeed/);
 assert.doesNotMatch(feed,/\{hero\}/);
 assert.match(page,/kind="restricted"/);
 assert.match(page,/kind="error"/);
 assert.match(feed,/ratio >= 0\.65/);
 assert.match(feed,/setActive\(best \? best\[0\] : -1\)/);
 const item=read('src/components/reels/branded/ReelsFeedItem.jsx');
 assert.match(item,/!vibe\.access &&/);
 assert.match(item,/vibe\.access &&/);
});
test('category and creator navigation use original routes; no duplicate phone nav',()=>{
 const page=read('src/pages/BaddieReels.jsx');
 const header=read('src/components/reels/branded/ReelsBrandHeader.jsx');
 assert.match(page,/onTheme=\{chooseTheme\}/);
 assert.match(header,/onTheme\(category\.id\)/);
 const styles=read('src/components/reels/branded/reels-editorial.css');
 assert.match(styles,/overflow-y:auto/);
 assert.match(styles,/body\.br-page-open \.mobile-app-tabs \{ display:none !important/);
 assert.match(page,/classList\.remove\("br-page-open"\)/);
 assert.match(read('src/components/reels/branded/ReelsDesktopPanel.jsx'),/\/baddielink/);
});
test('both stylesheets parse and discovery cards display real record values',()=>{
 for(const p of ['src/components/reels/branded/reels-editorial.css','src/components/reelstv/home/reelstv-editorial.css']) assert.ok(postcss.parse(read(p)).nodes.length > 8);
 const grid=read('src/components/reelstv/home/ReelsTvGridTile.jsx');
 assert.match(grid,/reel\.title \|\| reel\.caption/);
 assert.match(grid,/creator\.username/);
 assert.match(grid,/compactViews\(reel\.view_count\)/);
 assert.match(grid,/onClick=\{\(\) => onOpen\(reel\)\}/);
});
