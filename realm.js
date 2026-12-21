'use strict';
// V3.0 stewardship. Existing work/raid systems remain; only new chain products travel in reserved cargo.
const CHAIN_GOODS=['grain','flour','bread','arms'];
const DRIVER_QUEST_BASE=-1000000000;
function cargoMission(p){return p.quest<=DRIVER_QUEST_BASE?S.realm.cargo.find(c=>c.driver===p.id&&p.quest===DRIVER_QUEST_BASE-c.id):null}
function hasCargoVillager(s,p){return p.quest<=DRIVER_QUEST_BASE&&!!s.realm?.cargo?.some(c=>c.driver===p.id&&p.quest===DRIVER_QUEST_BASE-c.id)}
const WORLD_SITES=[
 {id:'willow',name:'Whispering Willow',kind:'grove',hall:1,range:13,angle:.4,desc:'A centuries-old willow shelters a spring, medicinal plants and carved blessings.',choices:[['Tend the spring','Herbal lore and a permanent +3% bread yield',{herbs:13,knowledge:3}],['Gather its bounty','A one-time supply of food and herbs',{food:42,herbs:20}]]},
 {id:'waystone',name:'The Broken Waystone',kind:'stone',hall:1,range:16,angle:3.5,desc:'A toppled marker once guided travelers through the Elderwood.',choices:[['Restore the waystone','Dedicate it to safe journeys; +5% scouting supply success (capped at 96%)',{stone:16,knowledge:5}],['Salvage the carving','A one-time supply of silver and stone',{stone:32,coin:18}]]},
 {id:'trader',name:'Foxbridge Trading Camp',kind:'camp',hall:5,range:26,angle:1.8,desc:'Independent merchants offer actual overland cargo contracts once a staffed market is established.',choices:[['Establish a trade pact','Unlock recurring Foxbridge caravan offers',{coin:15}],['Barter for provisions','Founding supplies, with trade offers still available',{food:30,wood:20}]]},
 {id:'barrow',name:'Crownless Barrow',kind:'ruin',hall:5,range:29,angle:4.8,desc:'An ancient burial place contains memorial stones and forgotten craft markings.',choices:[['Record its inscriptions','Preserve the barrow and earn lore',{knowledge:18,coin:6}],['Recover abandoned goods','Excavate outside the tomb for ore and silver',{ore:16,coin:38}]]},
 {id:'monastery',name:'The Silent Cloister',kind:'chapel',hall:12,range:42,angle:2.7,desc:'Ivy winds around a ruined monastery; a small library survived beneath the stone vault.',choices:[['Preserve the library','Gain lore and permanently improve flour yield by 4%',{knowledge:50,herbs:16}],['Recover material relics','A one-time cache of masonry and relics',{brick:48,relic:2}]]},
 {id:'marketward',name:'Greyfen Mercantile',kind:'camp',hall:12,range:53,angle:5.7,desc:'A second trading station seeks refined goods from distant realms.',choices:[['Open a trade road','Unlock recurring Greyfen trade offers',{coin:25}],['Make a gift exchange','Gain cloth and silver; trade remains possible',{cloth:24,coin:25}]]},
 {id:'observatory',name:'The Fallen Star',kind:'astral',hall:12,range:62,angle:.1,desc:'An old observatory has a mysterious aether deposit and a shining fallen star.',choices:[['Study the star','Gain lore and aether',{knowledge:75,crystal:18}],['Extract a fragment','Gain aether and a rare relic',{crystal:40,relic:1}]]},
 {id:'oldkeep',name:'The King’s Remnant',kind:'keep',hall:12,range:67,angle:3.8,desc:'A ruined stronghold recalls the last age of the Elderwood kingdom.',choices:[['Raise a memorial','Preserve the history of the lost kingdom',{knowledge:55,relic:2}],['Reclaim the stone','Recover masonry, iron and silver',{brick:75,iron:20,coin:90}]]}
];
const SITE_BY_ID=Object.fromEntries(WORLD_SITES.map(d=>[d.id,d]));
const LIFE_DREAMS=[
 {label:'Master my trade',need:5,desc:'Reach profession mastery level 5.',value:p=>mastery(p).level},
 {label:'See the world',need:3,desc:'Return from 3 successful land expeditions.',value:p=>lifeOf(p).scouts},
 {label:'Become a defender',need:3,desc:'Win 3 expeditions or tactical adventures.',value:p=>p.wins},
 {label:'Build my reputation',need:8,desc:'Reach character level 8.',value:p=>p.level},
 {label:'Find a lifelong friend',need:75,desc:'Build a friendship to 75 affinity.',value:p=>lifeOf(p).affinity}
];
const LIFE_TEMPER=['Warm-hearted','Quietly determined','Adventurous','Practical','Bookish','Restless','Loyal','Cheerful'];
function lifeOf(p){return p.life||(p.life={temper:hash(p.id,641)%LIFE_TEMPER.length,dream:hash(p.id,634)%LIFE_DREAMS.length,mood:70,friend:null,affinity:0,scouts:0,fulfilled:false,stories:[],seenLevel:p.level||1})}
function realmDefaults(s){
 for(let k of CHAIN_GOODS)if(s.resources[k]===undefined)s.resources[k]=0;
 s.realm=s.realm||{version:1,lastDay:Math.floor(s.elapsed/720),lastDispatch:-60,sites:[],buffers:{},cargo:[],nextCargo:1,delivered:Object.fromEntries(CHAIN_GOODS.map(k=>[k,0])),breadEaten:0,trade:[],nextTrade:1,tradeHistory:[],tradeWins:0,tradeUsed:{},milestones:[],stories:[]};
 for(let p of s.people)lifeOf(p);return s;
}
function realmLog(msg){S.realm.stories.unshift({time:S.elapsed,msg});S.realm.stories=S.realm.stories.slice(0,60);dirty=true}
function personalStory(p,msg){let l=lifeOf(p);l.stories.unshift({time:S.elapsed,msg});l.stories=l.stories.slice(0,12)}
function relationship(p){let l=lifeOf(p);return l.friend?peopleById.get(l.friend):null}
function lifeMultiplier(p){return .94+lifeOf(p).mood*.0012}
function citizenRoutine(p,at=S.elapsed){if(p.quest)return cargoMission(p)?'Transporting goods':'On expedition';if(p.order)return p.order.kind==='return'?'Returning to village':p.order.arrive>at?'Walking to assignment':'On field duty';let f=((at+(p.id%7)*3)%720)/720;return f<.12?'Morning errands':f<.67?(p.work?'At work':ROLE[p.role].combat?'Practicing skills':'Gathering and errands'):f<.82?'Meeting neighbors': 'Resting near home'}
function lifeDay(){
 let day=Math.floor(S.elapsed/720),r=S.realm;if(day<=r.lastDay)return;r.lastDay=day;
 let homeGroups=new Map(),workGroups=new Map();for(let p of S.people){lifeOf(p);if(p.quest)continue;if(p.home!=null){if(!homeGroups.has(p.home))homeGroups.set(p.home,[]);homeGroups.get(p.home).push(p)}if(p.work!=null){if(!workGroups.has(p.work))workGroups.set(p.work,[]);workGroups.get(p.work).push(p)}}
 let completed=0;
 for(let p of S.people){let l=lifeOf(p);if(p.quest)continue;let home=homeGroups.get(p.home)||[],work=workGroups.get(p.work)||[],f=relationship(p);
  if(!f||f.quest||(f.home!==p.home||p.home==null)&&(f.work!==p.work||p.work==null)){let pool=home.length>1?home:work.length>1?work:[];if(pool.length>1){let c=pool[hash(p.id,day,31)%pool.length];if(c===p)c=pool[(pool.indexOf(c)+1)%pool.length];if(l.friend!==c.id){l.friend=c.id;l.affinity=10;personalStory(p,'Began to know '+c.name+'.')}f=c}}
  if(f&&!f.quest&&((f.home!=null&&f.home===p.home)||(f.work!=null&&f.work===p.work))){let prev=l.affinity;l.affinity=Math.min(100,l.affinity+3+hash(p.id,day,33)%4);if(prev<75&&l.affinity>=75)personalStory(p,'Became close friends with '+f.name+'.')}
  let target=clamp(52+(p.home!=null?13:-5)+(S.resources.food>0||S.resources.bread>0?13:-26)+(p.work||p.order?6:0)+Math.min(9,l.affinity*.09)+Math.min(10,settlementTotals.morale*.25)-(p.hp<50?12:0),20,100);
  l.mood=Math.round(l.mood+(target-l.mood)*.35);
  let dream=LIFE_DREAMS[l.dream];if(!l.fulfilled&&dream.value(p)>=dream.need){l.fulfilled=true;gainXP(p,35);personalStory(p,'Fulfilled a personal ambition: '+dream.label+'.');completed++}
  if(p.level>=l.seenLevel+5){personalStory(p,'Reached level '+p.level+' through experience.');l.seenLevel=p.level}
 }
 if(completed)realmLog(completed+' villager'+(completed===1?' fulfilled a personal ambition.':'s fulfilled personal ambitions.'));
}
function siteLocationError(x,y){return S.realm.sites.some(s=>s.x===x&&s.y===y)}
function ensureWorldSites(){
 let r=S.realm;if(r.sites.length||r.sitesReady)return;let h=hall(),used=new Set(),start=accessPoint(h),dist=new Map([[key(...start),0]]),queue=[start];r.sitesReady=true;
 // One bounded flood-fill, shared by all eight landmarks. No repeated A* searches.
 for(let i=0;i<queue.length;i++){let [x,y]=queue[i],step=dist.get(key(x,y));if(step>=215)continue;for(let [dx,dy] of NEIGHBORS){let a=x+dx,b=y+dy;if(Math.abs(a-h.x)+Math.abs(b-h.y)>78||a<0||b<0||a>=WORLD||b>=WORLD)continue;let k=key(a,b);if(dist.has(k)||!walkable(a,b))continue;dist.set(k,step+1);queue.push([a,b])}}
 for(let d of WORLD_SITES){let x0=h.x+Math.round(Math.cos(d.angle)*d.range/(Math.abs(Math.cos(d.angle))+Math.abs(Math.sin(d.angle)))),y0=h.y+Math.round(Math.sin(d.angle)*d.range/(Math.abs(Math.cos(d.angle))+Math.abs(Math.sin(d.angle)))),max=d.hall===1?18:d.hall===5?36:72,best=null,bestScore=Infinity;
  for(let [x,y] of queue){let k=key(x,y),distance=Math.abs(x-h.x)+Math.abs(y-h.y);if(distance<6||distance>max||dist.get(k)>max*3-1||occupied.has(k)||used.has(k))continue;let score=Math.abs(x-x0)+Math.abs(y-y0)+Math.abs(distance-d.range)*.35;if(score>=bestScore||isRaidSite(x,y))continue;bestScore=score;best=[x,y]}
  if(best){used.add(key(...best));r.sites.push({id:d.id,x:best[0],y:best[1],found:false,choice:null})}
 }
}
function siteBonus(id){return S.realm.sites.some(s=>s.id===id&&s.choice===0)}
function markSiteFromScout(q,success){
 for(let id of q.ids){let p=peopleById.get(id);if(success&&p)lifeOf(p).scouts++}
 for(let s of S.realm.sites){let d=SITE_BY_ID[s.id];if(s.found||hall().level<d.hall||Math.abs(q.x-s.x)+Math.abs(q.y-s.y)>1)continue;s.found=true;realmLog('Discovered '+d.name+'. A decision awaits in the World journal.');for(let id of q.ids){let p=peopleById.get(id);if(p)personalStory(p,'Discovered '+d.name+' on a land expedition.')}}
}
function resolveLandmark(id,choice){let s=S.realm.sites.find(s=>s.id===id),d=SITE_BY_ID[id];if(!s||!s.found||s.choice!==null||![0,1].includes(choice))return'No decision available';s.choice=choice;reward(d.choices[choice][2]);realmLog(d.name+': '+d.choices[choice][0]+'.');return''}
function chainRoom(b,k){if(!CHAIN_GOODS.includes(k)||!b)return Infinity;return Math.max(0,24*b.level-(S.realm.buffers[b.id]?.[k]||0))}
function chainOutput(b,k,n){if(!b||!CHAIN_GOODS.includes(k))return 0;let r=S.realm;let buffer=r.buffers[b.id]||(r.buffers[b.id]={});let amount=Math.min(Math.max(0,n),chainRoom(b,k));buffer[k]=(buffer[k]||0)+amount;return amount}
function chainFactor(k){return k==='bread'&&siteBonus('willow')?1.03:k==='flour'&&siteBonus('monastery')?1.04:1}
let logisticsRevision=-1,logisticsRoutes=new Map(),logisticsHubs=[];
function shipmentPath(b){if(logisticsRevision!==routeRevision){logisticsRevision=routeRevision;logisticsRoutes.clear();logisticsHubs=S.buildings.filter(d=>d.type==='hall'||d.type==='granary'||d.type==='storehouse'||d.type==='outpost')}
 if(logisticsRoutes.has(b.id))return logisticsRoutes.get(b.id);
 let dist=h=>Math.abs(h.x-b.x)+Math.abs(h.y-b.y),hubs=logisticsHubs.slice().sort((a,b)=>dist(a)-dist(b)).slice(0,5),route=null;
 for(let hub of hubs){let path=findPath(accessPoint(b),accessPoint(hub),4500);if(path){route={hub:hub.id,path};break}}
 if(logisticsRoutes.size>1000)logisticsRoutes.clear();logisticsRoutes.set(b.id,route);return route
}
function departureTime(path){return Math.max(10,routeTravelTime(path)*2)}
function dispatchCargo(){
 let r=S.realm;if(S.elapsed-r.lastDispatch<30||r.cargo.length>=64)return;r.lastDispatch=S.elapsed;
 let entries=Object.entries(r.buffers),cursor=(r.dispatchCursor||0)%Math.max(1,entries.length);for(let i=0;i<entries.length;i++){if(r.cargo.length>=64)break;let [id,buffer]=entries[(cursor+i)%entries.length];r.dispatchCursor=(cursor+i+1)%Math.max(1,entries.length);let b=buildingById.get(+id);if(!b){delete r.buffers[id];continue}if(r.cargo.some(c=>c.source===b.id))continue;let goods={};
  for(let [k,n] of Object.entries(buffer))if(n>=1)goods[k]=Math.min(18,Math.floor(n*10)/10);if(!Object.keys(goods).length)continue;
  let route=shipmentPath(b);if(!route)continue;let driver=S.people.find(p=>!p.quest&&!p.work&&!p.order&&p.role==='Laborer')||S.people.find(p=>!p.quest&&p.work===b.id);if(!driver)continue;for(let [k,n] of Object.entries(goods))buffer[k]-=n;let cargoId=r.nextCargo++,travel=departureTime(route.path);driver.quest=DRIVER_QUEST_BASE-cargoId;
  r.cargo.push({id:cargoId,source:b.id,hub:route.hub,path:route.path,start:S.elapsed,end:S.elapsed+travel,returnAt:S.elapsed+2*travel,driver:driver.id,goods});
 }
}
function deliverCargo(){
 let r=S.realm,limits=storageLimits(),left=[];
 for(let c of r.cargo){if(c.end>S.elapsed){left.push(c);continue}
  // Destroyed warehouses send the shipment into the surviving shared stockpile;
  // no duplication, no automatic overflow.
  for(let [k,n] of Object.entries(c.goods)){let add=Math.min(n,Math.max(0,limits[k]-S.resources[k]));S.resources[k]+=add;r.delivered[k]+=add;c.goods[k]=n-add}
  if(c.driver&&S.elapsed>=c.returnAt-1e-6){let p=peopleById.get(c.driver);if(p&&p.quest===DRIVER_QUEST_BASE-c.id){p.quest=null;queueArmory();if(!p.work&&p.role!=='Laborer'&&!ROLE[p.role].combat)p.role='Laborer'}c.driver=null;dirty=true}
  if(Object.values(c.goods).some(n=>n>1e-6)||c.driver)left.push(c);else dirty=true;
 }
 r.cargo=left;
}
function transportStatus(b){let n=S.realm.buffers[b.id]||{},c=S.realm.cargo.find(c=>c.source===b.id);return{buffer:n,cargo:c}}
function shipmentPosition(c){let back=c.driver&&S.elapsed>c.end,denom=Math.max(1,c.end-c.start),f=back?clamp((c.returnAt-S.elapsed)/denom,0,1):clamp((S.elapsed-c.start)/denom,0,1);let pos=pathPosition(c.path,f);if(back)pos.dir*=-1;return pos}
function marketStaff(){return S.people.some(p=>!p.quest&&p.work&&buildingById.get(p.work)?.type==='market')}
function tradeOffers(){
 let day=Math.floor(S.elapsed/720),r=S.realm,offers=[];
 for(let s of r.sites){if(!s.found||!['trader','marketward'].includes(s.id))continue;for(let j=0;j<2;j++){let advanced=s.id==='marketward',items=advanced?['planks','brick','cloth','iron','arms']:['grain','flour','bread','wood','herbs'],k=items[hash(day,j,s.id.length)%items.length],amount=(advanced?25:14)+hash(day,j,97)%12;
  let coin=Math.max(12,Math.round(amount*TRADE_RATE[k]*(.82+(s.choice===0?.08:0))));let id=s.id+':'+day+':'+j;offers.push({id,site:s.id,k,amount,coin,duration:(advanced?5400:2100)+hash(day,j,92)%600,used:!!r.tradeUsed[id]})}}
 return offers;
}
function startCaravan(id){
 let offer=tradeOffers().find(o=>o.id===id),r=S.realm;if(!offer||offer.used)return'This contract is no longer available';if(!marketStaff())return'Assign a Merchant to a Market (Hall 5)';if(r.trade.length>=(hall().level>=20?2:1))return'All caravan slots occupied';
 let s=r.sites.find(s=>s.id===offer.site),path=findPath(accessPoint(hall()),[s.x,s.y],16000);if(!path)return'No open land route to this trade station';if(!pay({[offer.k]:offer.amount,food:6}))return'Not enough cargo or 6 food provisions';
 r.tradeUsed[id]=true;r.trade.push({...offer,id:r.nextTrade++,contract:id,path,start:S.elapsed,end:S.elapsed+offer.duration+2*departureTime(path)});realmLog('A caravan set out for '+SITE_BY_ID[s.id].name+'.');return'';
}
function resolveCaravans(){
 let r=S.realm,keep=[];for(let c of r.trade){if(c.end>S.elapsed){keep.push(c);continue}reward({coin:c.coin});r.tradeWins++;r.tradeHistory.unshift({site:c.site,k:c.k,amount:c.amount,coin:c.coin,day:Math.floor(S.elapsed/720)+1});r.tradeHistory=r.tradeHistory.slice(0,20);realmLog('Caravan returned from '+SITE_BY_ID[c.site].name+' with '+c.coin+' silver.')}r.trade=keep;
 let minDay=Math.floor(S.elapsed/720)-3;for(let id of Object.keys(r.tradeUsed))if(Number(id.split(':')[1])<minDay)delete r.tradeUsed[id];
}
function caravanPosition(c){let t=departureTime(c.path),f=S.elapsed<c.start+t?(S.elapsed-c.start)/t:S.elapsed>c.end-t?(c.end-S.elapsed)/t:1;return pathPosition(c.path,clamp(f,0,1))}
function forgeGear(b,type){
 if(!b||b.type!=='armorer'||!workers(b.id).some(p=>!p.quest))return'An available Armorer must be assigned here';
 if(S.loot.length>=2000)return'Treasure chest is full';let specs={blade:['weapon','Forged Sword','combat'],bow:['weapon','Yew Longbow','combat'],staff:['weapon','Runed Staff','combat'],axe:['tool','Steel Axe','gather'],kit:['tool','Masterwork Kit','gather'],charm:['charm','Fortune Pendant','gather']},s=specs[type];if(!s)return'Unknown equipment commission';let rarity=b.level>=10?3:b.level>=5?2:1,cost={arms:3+rarity*2,coin:10+rarity*5};if(!pay(cost))return'Not enough forged kits or silver';
 let item={id:S.nextLoot++,name:ITEM_RARITIES[rarity]+' '+s[1],slot:s[0],rarity,combat:0,gather:0};item[s[2]]=.075+rarity*.035;storeTreasure(item);flushArmory();realmLog('Armorer completed '+item.name+'.');return''
}
const REALM_MILESTONES=[
 {id:'firsthearth',name:'A place to call home',desc:'Shelter six residents, reach Hall 2 and employ 3 villagers.',check:()=>[hall().level>=2,S.people.length>=6,S.people.filter(p=>p.work).length>=3],labels:['Hall 2','6 residents','3 workplace assignments'],reward:{wood:35,stone:20}},
 {id:'bread',name:'Bread for the table',desc:'Establish a full working bread supply chain.',check:()=>[S.realm.delivered.grain>=12,S.realm.delivered.flour>=8,Math.min(S.realm.breadEaten,S.realm.delivered.bread)>=8],labels:['12 grain delivered','8 flour delivered','8 bread eaten'],reward:{coin:45,food:30}},
 {id:'paths',name:'Beyond the trees',desc:'Establish lasting ties to the world.',check:()=>[S.realm.sites.filter(s=>s.found).length>=3,S.realm.tradeWins>=1,hall().level>=5],labels:['3 named sites found','1 caravan returned','Hall 5'],reward:{planks:30,coin:80}},
 {id:'skilled',name:'A town of skilled hands',desc:'Develop your citizens and a local forge.',check:()=>[S.people.filter(p=>lifeOf(p).fulfilled).length>=4,S.realm.delivered.arms>=10,hall().level>=10],labels:['4 ambitions fulfilled','10 forged kits delivered','Hall 10'],reward:{iron:20,coin:120}},
 {id:'kingdom',name:'The sovereign realm',desc:'Complete civic and martial milestones and crown a kingdom.',check:()=>[hall().level>=30,countBuilding('castle')>0,S.realm.tradeWins>=6,S.realm.sites.filter(s=>s.choice!==null).length>=6],labels:['Hall 30','Royal Castle','6 caravans returned','6 landmark decisions'],reward:{brick:120,coin:250,relic:2}}
];
function claimRealmMilestone(id){let m=REALM_MILESTONES.find(m=>m.id===id),r=S.realm;if(!m||r.milestones.includes(id)||!m.check().every(Boolean))return'Milestone requirements not complete';r.milestones.push(id);reward(m.reward);realmLog('Realm milestone: '+m.name+'.');return''}
function realmTick(){ensureWorldSites();deliverCargo();dispatchCargo();resolveCaravans();lifeDay()}
function validateRealm(s,size){
 let newKeys=CHAIN_GOODS;if(!s.realm)return newKeys.every(k=>s.resources[k]===undefined||Number.isFinite(s.resources[k])&&s.resources[k]>=0);
 let r=s.realm,isNum=n=>Number.isFinite(n)&&n>=0,tile=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<size&&y<size,validPath=p=>Array.isArray(p)&&p.length>0&&p.length<=2200&&p.every((v,i)=>Array.isArray(v)&&v.length===2&&tile(...v)&&(!i||Math.abs(v[0]-p[i-1][0])+Math.abs(v[1]-p[i-1][1])===1)),validGoods=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.entries(o).every(([k,v])=>newKeys.includes(k)&&isNum(v)&&v<=100000);
 if(r.version!==1||!Number.isInteger(r.lastDay)||r.lastDay<0||!Number.isFinite(r.lastDispatch)||!Array.isArray(r.sites)||r.sites.length>WORLD_SITES.length||!r.sites.every(q=>q&&Object.hasOwn(SITE_BY_ID,q.id)&&tile(q.x,q.y)&&typeof q.found==='boolean'&&[null,0,1].includes(q.choice)&&(q.choice===null||q.found))||new Set(r.sites.map(q=>q.id)).size!==r.sites.length||!r.buffers||Array.isArray(r.buffers)||Object.keys(r.buffers).length>100000||!Object.entries(r.buffers).every(([k,v])=>/^\d+$/.test(k)&&validGoods(v))||!Array.isArray(r.cargo)||r.cargo.length>64||!r.cargo.every(c=>c&&Number.isInteger(c.id)&&c.id>=1&&c.id<r.nextCargo&&Number.isInteger(c.source)&&Number.isInteger(c.hub)&&isNum(c.start)&&isNum(c.end)&&c.end>=c.start&&isNum(c.returnAt)&&c.returnAt>=c.end&&(c.driver===null||Number.isInteger(c.driver)&&s.people.some(p=>p.id===c.driver&&p.quest===DRIVER_QUEST_BASE-c.id))&&validPath(c.path)&&validGoods(c.goods))||new Set(r.cargo.map(c=>c.id)).size!==r.cargo.length||!Number.isInteger(r.nextCargo)||r.nextCargo<1||!r.delivered||!newKeys.every(k=>isNum(r.delivered[k])&&isNum(s.resources[k]))||!isNum(r.breadEaten)||!Array.isArray(r.trade)||r.trade.length>2||!Number.isInteger(r.nextTrade)||r.nextTrade<1||!r.trade.every(c=>c&&Number.isInteger(c.id)&&c.id>=1&&c.id<r.nextTrade&&['trader','marketward'].includes(c.site)&&Object.hasOwn(TRADE_RATE,c.k)&&isNum(c.amount)&&isNum(c.coin)&&isNum(c.start)&&isNum(c.end)&&c.end>=c.start&&validPath(c.path))||!Array.isArray(r.tradeHistory)||r.tradeHistory.length>20||!r.tradeHistory.every(c=>c&&Object.hasOwn(SITE_BY_ID,c.site)&&Object.hasOwn(TRADE_RATE,c.k)&&isNum(c.amount)&&isNum(c.coin)&&isNum(c.day))||!isNum(r.tradeWins)||!r.tradeUsed||Array.isArray(r.tradeUsed)||Object.keys(r.tradeUsed).length>40||!Array.isArray(r.milestones)||!r.milestones.every(id=>REALM_MILESTONES.some(m=>m.id===id))||new Set(r.milestones).size!==r.milestones.length||!Array.isArray(r.stories)||r.stories.length>60||!r.stories.every(q=>q&&isNum(q.time)&&typeof q.msg==='string'))return false;
 for(let p of s.people){let l=p.life;if(!l)continue;if(!Number.isInteger(l.temper)||!LIFE_TEMPER[l.temper]||!Number.isInteger(l.dream)||!LIFE_DREAMS[l.dream]||!isNum(l.mood)||l.mood>100||!(l.friend===null||Number.isInteger(l.friend)&&l.friend>0)||!isNum(l.affinity)||l.affinity>100||!isNum(l.scouts)||typeof l.fulfilled!=='boolean'||!isNum(l.seenLevel)||!Array.isArray(l.stories)||l.stories.length>12||!l.stories.every(q=>q&&isNum(q.time)&&typeof q.msg==='string'))return false}
 return true
}
