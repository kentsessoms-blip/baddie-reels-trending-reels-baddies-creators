// Discover uses only approved / opted-in showcase cards, never raw profiles.
export const DISCOVER_PATH = '/creators/discover';
export function publicHandle(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_.]{2,40}$/.test(value) && value !== '..' ? value : '';
}
export function directoryQuery({country='',scope='all',place='',category='',verified=false,sort='featured'}={}) {
  const code=/^[A-Z]{2}$/.test(country)?country:'';
  const detail=String(place||'').trim().slice(0,80);
  const result={scope: 'all', ...(category?{category}:{}), ...(verified?{verified_only:true}:{}), sort:sort==='newest'?'newest':'featured'};
  if(code) {result.scope='country';result.country_code=code;}
  if(scope==='city' && detail) {result.scope='city';result.city=detail;}
  if(scope==='state' && detail) {result.scope='state';result.admin_region=detail;}
  return result;
}
export async function loadCreatorDirectory(invoke, filters={}, {maxPages=5}={}) {
  const base=directoryQuery(filters), cards=new Map(); let offset=0,last={};
  for(let page=0;page<maxPages;page++){
    const response=await invoke('getShowcaseCreators',{...base,limit:24,offset});
    last=response?.data;
    if(!last || last.error || !Array.isArray(last.items)) throw new Error('Directory is unavailable');
    for(const card of last.items) {const handle=publicHandle(card?.username);if(handle) cards.set(handle.toLowerCase(),card);}
    if(!last.has_more)break;
    const next=Number(last.next_cursor);
    if(!Number.isInteger(next)||next<=offset)throw new Error('Invalid directory cursor');
    offset=next;
  }
  return {items:[...cards.values()],state:last.state,note:last.note||'',limited:!!last.has_more||!!last.pool_limited};
}
export function filterCreatorCards(cards, {text='',category='',verified=false}={}) {
  const search=String(text||'').trim().replace(/^@/,'').toLowerCase();
  return (Array.isArray(cards)?cards:[]).filter(card=>{
    if(!publicHandle(card?.username))return false;
    if(verified && card.verified!==true)return false;
    if(category && !card.categories?.includes(category))return false;
    return !search || [card.username,card.display_name].some(v=>String(v||'').toLowerCase().includes(search));
  });
}

