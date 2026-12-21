'use strict';
// Armory and frontier scouting. All state lives in the same portable save.
const GEAR_SLOTS=['weapon','tool','charm'];
const SCOUT_MODES=[
 {name:'Local foraging',hall:1,seconds:1800,range:18,crew:2,food:6,base:13,rare:.10},
 {name:'Frontier survey',hall:5,seconds:5400,range:36,crew:4,food:16,base:35,rare:.17},
 {name:'Deep wilderness',hall:12,seconds:14400,range:72,crew:6,food:40,base:88,rare:.27}
];
function frontierDefaults(s){
 s.armory=s.armory||{auto:false,history:[]};
 s.scouting=s.scouting||{nextId:1,missions:[],history:[],discoveries:[]};
 for(let p of s.people)if(!p.gearLocks)p.gearLocks=Object.fromEntries(Object.keys(p.equipment||{}).map(k=>[k,true]));
 return s;
}
function armoryLocks(p){return p.gearLocks||(p.gearLocks=Object.fromEntries(Object.keys(p.equipment||{}).map(k=>[k,true])))}
let armoryPending=false;
function queueArmory(){armoryPending=true}
function storeTreasure(i){if(S.loot.length>=2000)return false;S.loot.push(i);queueArmory();return true}
function fitGear(p,item){
 let combat=!!ROLE[p.role].combat,gather=!!p.work||!!(p.order&&TASKS[p.order.kind]?.resource)||!combat;
 // Combat professions that gather (e.g. hunters) can use both kinds.
 if(item.combat>0&&!combat)return 0;
 if(item.gather>0&&!gather)return 0;
 let affinity=/Longbow/.test(item.name)&&['Archer','Hunter','Scout'].includes(p.role)||/Staff|Sigil/.test(item.name)&&['Mage','Archmage','Cleric','Paladin'].includes(p.role)||/Blade|Sword|Wardstone/.test(item.name)&&['Warrior','Guard','Knight','Paladin','Champion'].includes(p.role)||/Axe/.test(item.name)&&p.role==='Woodsman'||/Satchel/.test(item.name)&&['Herbalist','Alchemist'].includes(p.role)||/Artisan Kit|Masterwork Kit/.test(item.name)&&['Carpenter','Mason','Miner','Smith','Stonemason','Weaver'].includes(p.role)?1.35:1;
 return affinity*((item.combat>0?1+(ROLE[p.role].combat||0)/100:0)+(item.gather>0?(p.work||p.order?1.35:1):0));
}
function armoryPlan(){
 const people=S.people.filter(p=>!p.quest).map(p=>({p,gear:{...p.equipment},locks:armoryLocks(p)}));
 let pool=S.loot.slice().sort((a,b)=>(b.combat+b.gather)-(a.combat+a.gather)||b.rarity-a.rarity||a.id-b.id),moves=[];
 for(let n=0;n<pool.length;n++){
  let i=pool[n],best=null,score=0;
  for(let entry of people){let {p,gear,locks}=entry;if(locks[i.slot])continue;let old=gear[i.slot],dc=i.combat-(old?.combat||0),dg=i.gather-(old?.gather||0),fit=fitGear(p,i);
   if(!fit||dc<-.000001||dg<-.000001||dc+dg<.000001)continue;
   let points=(dc+dg)*fit*(1+Math.min(p.level,100)*.003);
   if(points>score+1e-9||Math.abs(points-score)<1e-9&&best&&p.id<best.p.id){score=points;best=entry}
  }
  if(best){let old=best.gear[i.slot];best.gear[i.slot]=i;moves.push({person:best.p.id,item:i,old});if(old)pool.push(old)}
 }
 return moves;
}
function distributeArmory(){
 let moves=armoryPlan(),done=[];
 for(let m of moves){let p=peopleById.get(m.person);if(!equipLoot(p,m.item.id,true))done.push(m)}
 if(done.length){S.armory.history.unshift({time:S.elapsed,count:done.length,details:done.slice(0,12).map(m=>({person:m.person,item:m.item.name,previous:m.old?.name||''}))});S.armory.history=S.armory.history.slice(0,20);log('Quartermaster distributed '+done.length+' piece'+(done.length===1?'':'s')+' of equipment.');dirty=true}
 return done;
}
function flushArmory(){if(!armoryPending)return;armoryPending=false;if(S.armory.auto&&S.loot.length)distributeArmory()}
function scoutSlots(){return hall().level>=20?3:hall().level>=8?2:1}
function scoutLimit(mode){return SCOUT_MODES[mode]?.crew||0}
function scoutSkill(p){return (p.role==='Scout'?3:p.role==='Hunter'?2:p.role==='Herbalist'||p.role==='Woodsman'||p.role==='Fisher'?1.3:0)+Math.min(3,(p.level-1)*.07)+gearBonus(p,'gather')*3+gearBonus(p,'combat')*1.2}
function scoutEligible(p){return !!p&&!p.quest&&p.hp>=45}
function scoutTerrain(x,y){if(NEIGHBORS.some(([dx,dy])=>terrain(x+dx,y+dy)==='water'))return'riverbank';let t=terrain(x,y);return t==='pine'?'forest':t}
const SCOUT_LAND={
 forest:{name:'Woodland cache',goods:['wood','herbs','food']},
 rock:{name:'Weathered prospect',goods:['stone','ore','coin']},
 flowers:{name:'Herbal meadow',goods:['herbs','food','cloth']},
 grass:{name:'Wayside clearing',goods:['food','wood','coin']},
 riverbank:{name:'Riverbank haven',goods:['food','herbs','coin']}
};
function scoutTargetError(mode,x,y){let d=SCOUT_MODES[mode],h=hall();if(!d||h.level<d.hall)return'Unlock this expedition at Hall '+(d?.hall||1);if(!Number.isInteger(x)||!Number.isInteger(y)||x<0||y<0||x>=WORLD||y>=WORLD)return'Choose a tile inside the world';if(!walkable(x,y)||occupied.has(key(x,y))||isRaidSite(x,y)||!SCOUT_LAND[scoutTerrain(x,y)])return'Choose undeveloped, dry land';let dis=Math.abs(x-h.x)+Math.abs(y-h.y);if(dis<6||dis>d.range)return'Choose a target 6–'+d.range+' tiles from the Hall';return''}
function scoutDiscovery(x,y){return S.scouting.discoveries.find(d=>d.x===x&&d.y===y)}
let scoutRouteCache=null;
function scoutRoute(mode,x,y){let err=scoutTargetError(mode,x,y);if(err)return err;let cacheKey=[mode,x,y,routeRevision,WORLD,S.mapStyle,hall().level].join(':');if(scoutRouteCache?.key===cacheKey)return scoutRouteCache.path;let path=findPath(accessPoint(hall()),[x,y],12000);if(!path||path.length>SCOUT_MODES[mode].range*3)return'No practical land route; try another site or build a bridge';scoutRouteCache={key:cacheKey,path};return path}
function suggestedScoutTarget(mode){
 let h=hall(),d=SCOUT_MODES[mode],candidates=[];
 for(let r=Math.max(7,Math.floor(d.range*.55));r<=d.range;r+=2)for(let dx=-r;dx<=r;dx+=2)for(let sign of [-1,1]){let x=h.x+dx,y=h.y+(r-Math.abs(dx))*sign;if(scoutTargetError(mode,x,y))continue;if(S.scouting.missions.some(q=>q.x===x&&q.y===y))continue;let known=scoutDiscovery(x,y);candidates.push({x,y,score:(known?-100-known.visits:0)+(scoutTerrain(x,y)==='grass'?0:20)+(hash(x,y,S.seed)%17)+r*.3})}
 candidates.sort((a,b)=>b.score-a.score);for(let c of candidates.slice(0,40)){let path=scoutRoute(mode,c.x,c.y);if(Array.isArray(path))return{x:c.x,y:c.y,path}}return null;
}
function scoutDanger(x,y){let risk=0;for(let i=0;i<QUESTS.length;i++){if(NAVAL[i])continue;let loc=raidLocation(i),dis=Math.abs(loc.x-x)+Math.abs(loc.y-y);if(dis<=5)risk=Math.max(risk,Math.min(.18,(6-dis)*.022+QUESTS[i][2]*.0015))}return risk}
function scoutPlan(mode,x,y,ids){
 let d=SCOUT_MODES[mode],ps=[...new Set(ids)].map(id=>peopleById.get(id));if(!d)return'Unknown expedition';if(!ps.length||ps.length>d.crew||ps.some(p=>!scoutEligible(p)))return'Choose 1–'+d.crew+' available villagers with at least 45% health';
 let path=scoutRoute(mode,x,y);if(typeof path==='string')return path;
 let travel=routeTravelTime(path)*3,skill=ps.reduce((a,p)=>a+scoutSkill(p),0),visits=scoutDiscovery(x,y)?.visits||0,danger=scoutDanger(x,y);
 return {path,travel,duration:d.seconds+2*travel,food:Math.ceil(d.food*ps.length+travel/70),chance:clamp(.70+.05*(ps.length-1)+skill*.025-mode*.035+(siteBonus('waystone')?.05:0)-danger,.40,.96),rare:clamp((d.rare+skill*.012+danger*.5)*(visits?Math.max(.25,1/(1+visits*.7)):1),.015,.48),danger,scale:(1+(ps.length-1)*.36+skill*.045+danger)*(visits?Math.max(.45,1/(1+visits*.26)):1),land:scoutTerrain(x,y)};
}
function launchScout(mode,x,y,ids,repeat=0){
 if(S.scouting.missions.length>=scoutSlots())return'All scouting parties are away';if(S.scouting.missions.some(q=>q.x===x&&q.y===y))return'Another party is searching this site';
 let a=scoutPlan(mode,x,y,ids);if(typeof a==='string')return a;if(!pay({food:a.food}))return'Not enough food for scouting supplies';let id=S.scouting.nextId++,q={id,mode,x,y,ids:[...new Set(ids)],start:S.elapsed,end:S.elapsed+a.duration,repeat:clamp(Math.floor(repeat)||0,0,3),...a};delete q.duration;
 S.scouting.missions.push(q);for(let i of q.ids){let p=peopleById.get(i);p.quest=-id-1;if(p.order?.kind==='return')p.order=null}log(SCOUT_MODES[mode].name+' departed for '+SCOUT_LAND[q.land].name+'.');dirty=true;return'';
}
function scoutMission(p){return p.quest<=-2?S.scouting.missions.find(q=>-q.id-1===p.quest):null}
function hasScoutVillager(s,p){return p.quest<=-2&&!!s.scouting?.missions?.some(q=>-q.id-1===p.quest&&q.ids.includes(p.id))}
function scoutPosition(q,at=S.elapsed){
 let t=at-q.start,going=t<q.travel,back=at>q.end-q.travel,f=going?clamp(t/q.travel,0,1):back?clamp((q.end-at)/q.travel,0,1):1,i=f*(q.path.length-1),a=q.path[Math.floor(i)],b=q.path[Math.min(q.path.length-1,Math.floor(i)+1)],frac=i%1;
 return{x:a[0]+(b[0]-a[0])*frac,y:a[1]+(b[1]-a[1])*frac,dir:((b[0]-a[0])-(b[1]-a[1])>=0?1:-1)*(back?-1:1),moving:going||back,phase:going?'Outbound':back?'Returning':'Searching'};
}
function releaseScout(q){for(let id of q.ids){let p=peopleById.get(id);if(!p||p.quest!==-q.id-1)continue;p.quest=null;if(p.order){let o=p.order;p.order=null;if(issueOrder(p,o.kind,o.x,o.y))log(p.name+' needs a new field order.')}}queueArmory()}
function scoutLoot(q){
 let roll=hash(q.id,q.x*WORLD+q.y,813)%100,rarity=q.mode===0?(roll>72?2:1):q.mode===1?(roll>97?4:roll>79?3:2):(roll>98?5:roll>86?4:roll>45?3:2);
 let t=ITEM_TYPES[hash(q.id,q.y,317)%ITEM_TYPES.length],item={id:S.nextLoot++,slot:t[0],name:ITEM_RARITIES[rarity]+' '+t[1],rarity,combat:0,gather:0};item[t[2]]=Number((.035*(rarity+1)+q.mode*.025).toFixed(3));
 if(storeTreasure(item))return item.name;reward({coin:treasureValue(item)});return item.name+' (chest full; sold)';
}
function resolveScouts(){
 let finished=S.scouting.missions.filter(q=>q.end<=S.elapsed+1e-6);if(!finished.length)return;
 S.scouting.missions=S.scouting.missions.filter(q=>q.end>S.elapsed+1e-6);
 for(let q of finished){
  let chance=hash(q.id,q.x*WORLD+q.y,S.seed+431)%10000/10000,success=chance<q.chance,incident=!success&&hash(q.id,q.y,701)%100<55,rare=success&&hash(q.id,q.x,918)%10000/10000<q.rare,goods={},item='',xp=Math.round((8+q.mode*12)*(success?1:.5)),d=SCOUT_MODES[q.mode],land=SCOUT_LAND[q.land];
  let discovery=scoutDiscovery(q.x,q.y),first=!discovery;
  if(!discovery&&S.scouting.discoveries.length<2500){discovery={x:q.x,y:q.y,land:q.land,visits:0,last:S.elapsed,found:false};S.scouting.discoveries.push(discovery)}
  if(discovery){discovery.visits++;discovery.last=S.elapsed;discovery.found=discovery.found||success}
  if(success){for(let [i,k] of land.goods.entries()){if(k==='ore'&&hall().level<5)k='stone';if(k==='cloth'&&hall().level<3)k='herbs';goods[k]=(goods[k]||0)+Math.max(1,Math.round(d.base*q.scale*(i===0?1:i===1?.48:.27)*(first?1.2:1)*(0.8+(hash(q.id,i,63)%41)/100)))}
   if(q.mode>=1&&hash(q.id,q.x,601)%100<20)goods.knowledge=(goods.knowledge||0)+q.mode*3;
   if(q.mode===2&&hash(q.id,q.y,602)%100<12)goods.relic=1;
   reward(goods);if(rare)item=scoutLoot(q);
  }
  for(let id of q.ids){let p=peopleById.get(id);if(p){gainXP(p,xp);if(incident)p.hp=Math.max(20,p.hp-(7+q.mode*5+Math.round((q.danger||0)*35)))}}
  markSiteFromScout(q,success);releaseScout(q);let entry={id:q.id,mode:q.mode,x:q.x,y:q.y,land:q.land,people:q.ids,success,incident,first,gains:goods,item,xp,ended:S.elapsed,repeatNote:''};
  if(q.repeat){let error=launchScout(q.mode,q.x,q.y,q.ids,q.repeat-1);entry.repeatNote=error?'Repeat ended: '+error:'Another trip underway ('+(q.repeat-1)+' additional queued).'}
  S.scouting.history.unshift(entry);S.scouting.history=S.scouting.history.slice(0,40);log(land.name+': '+(success?'party returned with supplies'+(item?' and '+item:''):'no useful goods found')+'.');dirty=true;
 }
}
function stopScoutRepeat(id){let q=S.scouting.missions.find(q=>q.id===id);if(!q)return'Scouting party not found';q.repeat=0;dirty=true;return''}
function recallScout(id){let q=S.scouting.missions.find(q=>q.id===id);if(!q)return'Scouting party not found';S.scouting.missions=S.scouting.missions.filter(m=>m!==q);releaseScout(q);flushArmory();log('Scouting party recalled without supplies or finds.');dirty=true;return''}
function validateFrontier(s,size){
 const tile=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<size&&y<size;
 if(s.armory!==undefined&&(!s.armory||typeof s.armory.auto!=='boolean'||!Array.isArray(s.armory.history)||s.armory.history.length>20||!s.armory.history.every(h=>h&&Number.isFinite(h.time)&&Number.isInteger(h.count)&&h.count>=1&&Array.isArray(h.details)&&h.details.length<=12&&h.details.every(d=>d&&Number.isInteger(d.person)&&typeof d.item==='string'&&typeof d.previous==='string'))))return false;
 for(let p of s.people)if(p.gearLocks!==undefined&&(!p.gearLocks||Array.isArray(p.gearLocks)||typeof p.gearLocks!=='object'||!Object.entries(p.gearLocks).every(([k,v])=>GEAR_SLOTS.includes(k)&&typeof v==='boolean')))return false;
 if(s.scouting===undefined)return true;let sc=s.scouting;if(!sc||!Number.isInteger(sc.nextId)||sc.nextId<1||!Array.isArray(sc.missions)||sc.missions.length>3||!Array.isArray(sc.history)||sc.history.length>40||!Array.isArray(sc.discoveries)||sc.discoveries.length>2500)return false;
 let seen=new Set(),pids=new Map(s.people.map(p=>[p.id,p])),ids=new Set();
 for(let q of sc.missions){let m=q&&SCOUT_MODES[q.mode];if(!m||!Number.isInteger(q.id)||q.id<1||q.id>=sc.nextId||ids.has(q.id)||!tile(q.x,q.y)||!Object.hasOwn(SCOUT_LAND,q.land)||!Array.isArray(q.ids)||!q.ids.length||q.ids.length>m.crew||!Number.isInteger(q.repeat)||q.repeat<0||q.repeat>3||!['start','end','travel','food','chance','rare','scale'].every(k=>Number.isFinite(q[k])&&q[k]>=0)||q.chance>1||q.rare>1||q.scale>10||Math.abs(q.end-q.start-m.seconds-2*q.travel)>1e-5||q.travel<1||q.end<q.start||q.start>s.elapsed+1e-5||!Array.isArray(q.path)||!q.path.length||q.path.length>2200||!q.path.every((a,i)=>Array.isArray(a)&&a.length===2&&tile(...a)&&(!i||Math.abs(a[0]-q.path[i-1][0])+Math.abs(a[1]-q.path[i-1][1])===1))||q.path.at(-1)[0]!==q.x||q.path.at(-1)[1]!==q.y)return false;ids.add(q.id);for(let id of q.ids){if(seen.has(id)||pids.get(id)?.quest!==-q.id-1)return false;seen.add(id)}}
 for(let d of sc.discoveries){if(!d||!tile(d.x,d.y)||!Object.hasOwn(SCOUT_LAND,d.land)||!Number.isInteger(d.visits)||d.visits<1||!Number.isFinite(d.last)||typeof d.found!=='boolean')return false}
 for(let h of sc.history)if(!h||!SCOUT_MODES[h.mode]||!tile(h.x,h.y)||!Object.hasOwn(SCOUT_LAND,h.land)||!Array.isArray(h.people)||typeof h.item!=='string'||typeof h.success!=='boolean'||typeof h.repeatNote!=='string'||!h.gains||!Object.entries(h.gains).every(([k,v])=>Object.hasOwn(RES,k)&&Number.isFinite(v)&&v>=0)||!Number.isFinite(h.xp)||!Number.isFinite(h.ended))return false;
 return true;
}
