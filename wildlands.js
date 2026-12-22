'use strict';
// World encounters, party journeys and non-permanent injuries. Old quest IDs,
// site IDs, buildings and save keys are preserved. New state is optional on import.
const RECOVERY_QUEST=-2000000000, RETURN_QUEST=-2000000001;
def('infirmary','Hearth Infirmary','Culture',1,2,{wood:65,stone:35,herbs:5},'Treats fallen and severely wounded villagers. More levels provide more beds and faster recovery.',{style:'house',morale:1});
const HUNT_DEFS={
 wolf:{name:'Wolf pack',theme:'forest',hall:1,rank:1,foe:['wolf'],boss:'alpha',reward:{food:16,herbs:3,coin:7},count:2},
 bandit:{name:'Roadside brigands',theme:'forest',hall:2,rank:2,foe:['bandit','archer'],boss:'bandit',reward:{coin:20,cloth:4,wood:8},count:2},
 undead:{name:'Restless dead',theme:'crypt',hall:4,rank:3,foe:['skeleton','wisp'],boss:'warden',reward:{coin:32,herbs:5,knowledge:5},count:3},
 pirate:{name:'Corsair patrol',theme:'keep',hall:3,rank:2,foe:['pirate_deckhand','pirate_crossbow'],boss:'pirate_quartermaster',reward:{coin:25,planks:8,cloth:4},count:2,faction:'pirate'},
 viking:{name:'Ravenmark warband',theme:'forest',hall:6,rank:3,foe:['viking_raider','viking_shield'],boss:'viking_berserker',reward:{coin:38,wood:22,iron:5},count:3,faction:'viking'},
 jotun:{name:'Frost giant patrol',theme:'frost',hall:18,rank:5,foe:['jotun_scout','jotun_hammer','jotun_shaman'],boss:'jotun_hammer',reward:{stone:50,ore:30,crystal:8,coin:55},count:3,faction:'jotun'},
 dragon:{name:'Ember drake brood',theme:'ember',hall:30,rank:7,foe:['dragon_drake','dragon_kin'],boss:'dragon_wyvern',reward:{iron:20,crystal:24,coin:100,relic:1},count:3,faction:'dragon'}
};
const HUNT_SITES=Object.fromEntries(Object.entries(HUNT_DEFS).map(([k,d])=>['hunt_'+k,{...d,id:'hunt_'+k,hunt:true,floors:1,desc:'Track this wandering enemy group and defeat every foe. Retreat is always possible.'}]));
const oldWildAdventureLocation=adventureLocation;
adventureLocation=function(site){let p=oldWildAdventureLocation(site);if(!p||terrain(p.x,p.y)!=='water')return p; // V3.2's frost entrance could fall in a lake. Anchor that marker on its nearest dry bank.
 for(let r=1;r<=32;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++)if(Math.max(Math.abs(dx),Math.abs(dy))===r&&terrain(p.x+dx,p.y+dy)!=='water'&&terrain(p.x+dx,p.y+dy)!=='void'&&!occupied.has(key(p.x+dx,p.y+dy))&&!isRaidSite(p.x+dx,p.y+dy))return{x:p.x+dx,y:p.y+dy};return p};
const oldWildDefaults=adventureDefaults,oldWildSite=siteById,oldWildUnlocked=activeUnlocked,oldWildGate=activeGate,oldWildFloor=makeAdventureFloor;
adventureDefaults=function(s){oldWildDefaults(s);s.wild=s.wild||{version:1,packs:[],nextPack:1,spawnAt:0,returns:[],nextReturn:1,recovery:[],hunts:0};return s};
siteById=function(id){return Object.hasOwn(HUNT_SITES,id)?HUNT_SITES[id]:oldWildSite(id)};
activeUnlocked=function(site,mode=0){return site?.hunt?mode===0&&hall().level>=site.hall:oldWildUnlocked(site,mode)};
activeGate=function(site){return site?.hunt?(hall().level>=site.hall?'Available':'Hall '+site.hall):oldWildGate(site)};
makeAdventureFloor=function(seed,site,floor,mode,party){let r=oldWildFloor(seed,site,floor,mode,party);if(site.hunt){let chief=r.enemies.at(-1);r.enemies=r.enemies.slice(0,site.count).concat(chief);r.cache.opened=true;r.side.opened=true;r.shrine.used=true; // open-air skirmish, not a treasure dungeon
 for(let y=1;y<AH-1;y++)for(let x=1;x<AW-1;x++)if((hash(x,y,seed)%100)<70)r.map[aKey(x,y)]=0;
 }return r};
function wildPack(id){return S.wild.packs.find(p=>p.id===Number(id))}
function packPosition(p,at=S.elapsed){let f=clamp((at-p.start)/Math.max(.1,p.end-p.start),0,1),x=p.x+(p.tx-p.x)*f,y=p.y+(p.ty-p.y)*f;return{x,y,dir:p.tx-p.x-(p.ty-p.y)>=0?1:-1,moving:f<1&&(p.x!==p.tx||p.y!==p.ty)}}
function wildTile(x,y,type){return Number.isInteger(x)&&Number.isInteger(y)&&x>=1&&y>=1&&x<WORLD-1&&y<WORLD-1&&!occupied.has(key(x,y))&&terrain(x,y)!=='water'&&!isRaidSite(x,y)&&!S.realm.sites.some(s=>s.x===x&&s.y===y)&&(HUNT_DEFS[type]?.faction?factionAt(x,y)===HUNT_DEFS[type].faction:!factionAt(x,y))&&Math.max(Math.abs(x-hall().x),Math.abs(y-hall().y))>=6}
function spawnPack(type){let w=S.wild,d=HUNT_DEFS[type],id=w.nextPack,h=hall(),f=d.faction,region=f?FACTIONS[f].bounds:null;for(let n=0;n<220;n++){let x,y;if(region){x=Math.floor((region[0]+(region[2]-region[0])*((hash(id,n,71)%1000)/1000))*WORLD);y=Math.floor((region[1]+(region[3]-region[1])*((hash(id,n,87)%1000)/1000))*WORLD)}else{let angle=hash(id,n,87)%628/100,r=8+hash(id,n,33)%23;x=Math.round(h.x+Math.cos(angle)*r);y=Math.round(h.y+Math.sin(angle)*r)}if(!wildTile(x,y,type)||w.packs.some(p=>Math.hypot(p.x-x,p.y-y)<4))continue;w.nextPack++;w.packs.push({id,type,x,y,tx:x,ty:y,start:S.elapsed,end:S.elapsed+2});return true}return false}
function populateWild(){let w=S.wild;if(w.spawnAt>S.elapsed)return;let desired={wolf:3,bandit:2,undead:1,pirate:2,viking:2,jotun:2,dragon:2};for(let [type,max] of Object.entries(desired)){let n=w.packs.filter(p=>p.type===type).length;for(let j=n;j<max;j++)spawnPack(type)}w.spawnAt=S.elapsed+600;dirty=true}
function tickWildPacks(){let w=S.wild;clearBlockedWild();populateWild();for(let p of w.packs){if(S.adventure?.huntPack===p.id)continue;if(p.end>S.elapsed&&wildTile(p.tx,p.ty,p.type))continue;let pos=packPosition(p),x=Math.round(pos.x),y=Math.round(pos.y);if(!wildTile(x,y,p.type)){p.end=S.elapsed;continue}let choices=[[x,y],...NEIGHBORS.map(([dx,dy])=>[x+dx,y+dy])].filter(([a,b])=>wildTile(a,b,p.type)&&!w.packs.some(q=>q.id!==p.id&&((q.x===a&&q.y===b)||(q.tx===a&&q.ty===b))));if(!choices.length)continue;let [tx,ty]=choices[hash(p.id,Math.floor(S.elapsed/8),33)%choices.length];Object.assign(p,{x,y,tx,ty,start:S.elapsed,end:S.elapsed+7+hash(p.id,Math.floor(S.elapsed/8),123)%10})}}
function clearBlockedWild(){let w=S.wild;w.packs=w.packs.filter(p=>S.adventure?.huntPack===p.id||wildTile(p.x,p.y,p.type)||wildTile(p.tx,p.ty,p.type))}
// Expeditions may use portable river crossings/rafts across inland water, but
// never travel through a solid building or across open sea. Ordinary worker
// paths and construction retain their original water/bridge rules.
function expeditionPath(start,end){if(!start||!end)return null;let cap=Math.min(180000,WORLD*WORLD*2),path=findPath(start,end,cap);if(path)return path;const ordinary=walkable;try{walkable=function(x,y){if(ordinary(x,y))return true;if(x<0||y<0||x>=WORLD||y>=WORLD||occupied.has(key(x,y)))return false;let k=waterKind(x,y);return k>0&&k<4};return findPath(start,end,cap)}finally{walkable=ordinary}}
function expeditionDestination(p){if(walkable(p.x,p.y))return[p.x,p.y];for(let r=1;r<=24;r++)for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++)if(Math.max(Math.abs(dx),Math.abs(dy))===r&&walkable(p.x+dx,p.y+dy))return[p.x+dx,p.y+dy];return null}
function realmRoute(p){return expeditionPath(accessPoint(hall()),expeditionDestination(p))}
function journeyDuration(path){return Math.max(5,Math.ceil(routeTravelTime(path)*1.5))}
function travelPosition(travel,at=S.elapsed){let f=clamp((at-travel.start)/Math.max(1,travel.arrive-travel.start),0,1),pos=pathPosition(travel.path,f);return{...pos,moving:f<1,phase:f<1?'Traveling':'At destination'}}
function adventureJourney(a=S.adventure){if(!a)return null;if(a.travel){let p=travelPosition(a.travel);return{...p,phase:p.moving?'Traveling to encounter':'At adventure site'}}let site=siteById(a.site),p=site?.hunt?wildPack(a.huntPack):adventureLocation(site);return p?{x:p.x,y:p.y,dir:1,moving:false,phase:'At adventure site'}:null}
function journeyReady(a=S.adventure){return !!a&&(!a.travel||S.elapsed>=a.travel.arrive)}
function landRaidRoute(q){if(q.ship)return null;if(q.landTravel)return q.landTravel;let path=realmRoute(raidLocation(q.idx));let unavailable=!path;if(unavailable){let e=expeditionDestination(raidLocation(q.idx))||accessPoint(hall());path=[e];}q.landTravel={path,unavailable,travel:Math.min((q.end-q.start)*.35,journeyDuration(path))};return q.landTravel}
function raidJourney(q){if(q.ship){let s=shipById(q.ship),p=s?shipPosition(s):raidLocation(q.idx),f=(S.elapsed-q.start)/(q.end-q.start);return{...p,phase:f<.35?'Sailing outbound':f>.65?'Sailing home':'On naval expedition'}}let r=landRaidRoute(q);if(r.unavailable)return{...pathPosition(r.path,1),moving:false,phase:'At destination · legacy route unavailable'};let t=S.elapsed-q.start,back=S.elapsed>q.end-r.travel,f=t<r.travel?t/r.travel:back?(q.end-S.elapsed)/r.travel:1,p=pathPosition(r.path,clamp(f,0,1));return{...p,moving:(t<r.travel||back)&&r.path.length>1,dir:p.dir*(back?-1:1),phase:t<r.travel?'Marching outbound':back?'Marching home':'At raid site'}}
const oldWildStartQuest=startQuest;
startQuest=function(idx,ids,mode=0,shipId=null){let path;if(QUESTS[idx]&&!NAVAL[idx]&&modeUnlocked(idx,mode)){path=realmRoute(raidLocation(idx));if(!path)return'No land route. Build an access bridge or choose another expedition.'}let err=oldWildStartQuest(idx,ids,mode,shipId);if(!err&&path){let q=S.quests.at(-1);q.landTravel={path,travel:Math.min((q.end-q.start)*.35,journeyDuration(path))}}return err};
const oldWildStart=activeStart;
activeStart=function(siteId,ids,mode=0,huntId=null){
 let site=siteById(siteId),pack=site?.hunt?wildPack(huntId):null;if(!site)return'Unknown destination';if(S.adventure)return'An adventure or hunt is already underway';if(site.hunt&&(!pack||'hunt_'+pack.type!==site.id))return'This roaming group has moved on';if(!activeUnlocked(site,mode))return'Adventure is locked';
 let loc=pack?packPosition(pack):adventureLocation(site),target={x:Math.round(loc.x),y:Math.round(loc.y)},path=realmRoute(target);if(!path)return'No reachable route to this encounter. Try a different target.';
 let err=oldWildStart(siteId,ids,mode);if(err)return err;let dur=journeyDuration(path);S.adventure.travel={path,start:S.elapsed,arrive:S.elapsed+dur};if(pack){Object.assign(pack,{x:target.x,y:target.y,tx:target.x,ty:target.y,start:S.elapsed,end:S.elapsed+dur});S.adventure.huntPack=pack.id}activeLog(S.adventure,'Marching to '+site.name+' · arrival in '+Math.ceil(dur/60)+' min.');dirty=true;return''
};
function returnRecord(p){return S.wild.returns.find(r=>r.ids.includes(p.id))}
function recoveryRecord(p){return S.wild.recovery.find(r=>r.person===p.id)}
function returnPos(r){return{...travelPosition(r),phase:'Returning to settlement'}}
function clinicBeds(b){return b?.type==='infirmary'?2+b.level:Infinity}
function clinicRate(b){return b?.type==='infirmary'?Math.min(12,3+.35*b.level):.8}
function chooseClinic(start=accessPoint(hall())){let h=hall(),bs=S.buildings.filter(b=>b.type==='infirmary'&&S.wild.recovery.filter(r=>r.building===b.id).length<clinicBeds(b)).sort((a,b)=>Math.hypot(a.x-h.x,a.y-h.y)-Math.hypot(b.x-h.x,b.y-h.y));for(let b of bs){let path=expeditionPath(start,accessPoint(b));if(path)return{b,path}}return{b:h,path:expeditionPath(start,accessPoint(h))||[accessPoint(h)]}}
function admitPatient(p,down=false,startPoint=null){if(!p||p.quest||p.hp>=100)return'Choose an injured available villager';let pos=startPoint?{x:startPoint[0],y:startPoint[1]}:personPosition(p,performance.now()),start=expeditionDestination({x:Math.round(pos.x),y:Math.round(pos.y)})||accessPoint(hall()),{b,path}=chooseClinic(start),travel=path.length>1?journeyDuration(path):0;p.quest=RECOVERY_QUEST;S.wild.recovery.push({person:p.id,building:b.id,path,start:S.elapsed,arrive:S.elapsed+travel,down:!!down});log(p.name+' admitted to '+(b.type==='infirmary'?'the Hearth Infirmary':'the Hall’s emergency beds')+'.');dirty=true;return''}
function recoveryPos(r){return{...travelPosition(r),phase:S.elapsed<r.arrive?'Traveling to recovery':buildingById.get(r.building)?.type==='infirmary'?'Recovering at infirmary':'Recovering at Hall'}}
function resumeAssignment(p){p.quest=null;if(p.order){let o=p.order;p.order=null;if(o.kind!=='return')issueOrder(p,o.kind,o.x,o.y)}queueArmory()}
function tickWildCare(seconds){let w=S.wild;for(let r of [...w.returns])if(S.elapsed>=r.arrive){w.returns=w.returns.filter(a=>a!==r);for(let id of r.ids){let p=peopleById.get(id);if(!p||p.quest!==RETURN_QUEST)continue;resumeAssignment(p);if(r.injured.includes(id)||p.hp<30){if(r.injured.includes(id))p.hp=Math.min(p.hp,8);admitPatient(p,r.injured.includes(id),accessPoint(hall()))}}dirty=true}
 for(let r of [...w.recovery]){let p=peopleById.get(r.person),b=buildingById.get(r.building)||hall();if(!p){w.recovery=w.recovery.filter(a=>a!==r);continue}let mins=Math.max(0,S.elapsed-Math.max(S.elapsed-seconds,r.arrive))/60;if(!mins)continue;p.hp=Math.min(100,p.hp+clinicRate(b)*mins);if(p.hp>=100){w.recovery=w.recovery.filter(a=>a!==r);resumeAssignment(p);log(p.name+' has recovered and resumed their duties.');dirty=true}}}
const oldWildFinish=finishAdventure;
finishAdventure=function(outcome){let a=S.adventure;if(!a)return;let site=activeSite(),pack=wildPack(a.huntPack),pos=adventureJourney(a),ids=a.room.units.map(u=>u.id),injured=a.room.units.filter(u=>u.hp===0).map(u=>u.id),path=a.travel?.path;
 // Reverse the actual outward route only up to the party's present position.
 let route;if(path){let f=clamp((S.elapsed-a.travel.start)/Math.max(1,a.travel.arrive-a.travel.start),0,1),n=Math.max(1,Math.round(f*(path.length-1))+1);route=path.slice(0,n).reverse()}else if(pos)route=expeditionPath(expeditionDestination({x:Math.round(pos.x),y:Math.round(pos.y)}),accessPoint(hall()));
 let entry=oldWildFinish(outcome);if(entry)entry.fallen=injured.length;
 if(pack){if(outcome==='victory'){S.wild.packs=S.wild.packs.filter(p=>p.id!==pack.id);S.wild.hunts++}else{pack.start=S.elapsed;pack.end=S.elapsed+4}}
 if(route?.length>1){let r={id:S.wild.nextReturn++,ids,injured,site:a.site,path:route,start:S.elapsed,arrive:S.elapsed+journeyDuration(route)};S.wild.returns.push(r);if(entry)entry.returnAt=r.arrive;for(let id of ids){let p=peopleById.get(id);if(p){if(injured.includes(id))p.hp=1;p.quest=RETURN_QUEST}}}else for(let id of ids){let p=peopleById.get(id);if(p&&(injured.includes(id)||p.hp<30)){if(injured.includes(id))p.hp=1;admitPatient(p,injured.includes(id),accessPoint(hall()))}}
 dirty=true;return entry};
const oldWildResolve=resolveQuests,oldWildScouts=resolveScouts;
resolveQuests=function(){let arrivals=S.quests.filter(q=>q.end<=S.elapsed).map(q=>({ids:q.ids,port:q.ship?buildingById.get(shipById(q.ship)?.port):hall()}));oldWildResolve();for(let r of arrivals)for(let id of r.ids){let p=peopleById.get(id);if(p&&!p.quest&&p.hp<30)admitPatient(p,false,accessPoint(r.port||hall()))}};
resolveScouts=function(){let ids=S.scouting.missions.filter(q=>q.end<=S.elapsed).flatMap(q=>q.ids);oldWildScouts();for(let id of ids){let p=peopleById.get(id);if(p&&!p.quest&&p.hp<30)admitPatient(p,false,accessPoint(hall()))}};
const oldWildRecallScout=recallScout;
recallScout=function(id){let q=S.scouting.missions.find(q=>q.id===id);if(!q)return'Scouting party not found';let t=S.elapsed-q.start,f=t<q.travel?t/q.travel:S.elapsed>q.end-q.travel?(q.end-S.elapsed)/q.travel:1,n=Math.max(1,Math.round(clamp(f,0,1)*(q.path.length-1))+1),path=q.path.slice(0,n).reverse(),ids=q.ids.slice();let err=oldWildRecallScout(id);if(!err&&path.length>1){let r={id:S.wild.nextReturn++,ids,injured:[],site:null,label:'Recalled scout team',path,start:S.elapsed,arrive:S.elapsed+journeyDuration(path)};S.wild.returns.push(r);for(let i of ids){let p=peopleById.get(i);if(p)p.quest=RETURN_QUEST}}return err};
const oldWildDemolish=demolish;demolish=function(id){if(S.wild.recovery.some(r=>r.building===id))return'Patients are still receiving treatment here';return oldWildDemolish(id)};
function wildPersonPosition(p){if(p.quest===RECOVERY_QUEST){let r=recoveryRecord(p);return r?recoveryPos(r):null}if(p.quest===RETURN_QUEST){let r=returnRecord(p);return r?returnPos(r):null}if(p.quest===ACTIVE_QUEST_ID)return adventureJourney();if(p.quest>0){let q=S.quests.find(q=>q.id===p.quest);return q?raidJourney(q):null}let c=cargoMission(p);if(c)return{...shipmentPosition(c),phase:S.elapsed<c.end?'Delivering cargo':'Returning from delivery'};let q=scoutMission(p);if(q)return scoutPosition(q);return null}
function liveTacticalUnit(p){return p.quest===ACTIVE_QUEST_ID&&journeyReady()?S.adventure.room.units.find(u=>u.id===p.id):null}
function liveHealth(p){let u=liveTacticalUnit(p);return u?Math.round(100*u.hp/u.maxHp):Math.floor(p.hp)}
const oldWildStatus=personStatus;personStatus=function(p){let pos=p.quest?wildPersonPosition(p):null,u=liveTacticalUnit(p);return pos?pos.phase+' · '+Math.round(pos.x)+', '+Math.round(pos.y)+(u?' · floor '+S.adventure.floor+', cell '+u.x+','+u.y+(u.hp===0?' · Fallen':''):''):oldWildStatus(p)};
function wildRouteOccupied(x,y,type){if(type==='road'||type==='bridge')return false;let paths=[...S.wild.returns.map(r=>r.path),...S.wild.recovery.filter(r=>r.arrive>S.elapsed).map(r=>r.path),...S.quests.filter(q=>q.landTravel&&!q.landTravel.unavailable).map(q=>q.landTravel.path)];if(S.adventure?.travel)paths.push(S.adventure.travel.path);return paths.some(p=>p.some(v=>v[0]===x&&v[1]===y))}
const baseWildRoutine=citizenRoutine;citizenRoutine=function(p,at=S.elapsed){if(p.quest===RECOVERY_QUEST)return 'Receiving medical care';if(p.quest===RETURN_QUEST)return 'Traveling home';return baseWildRoutine(p,at)};
const oldWildGrantLoot=grantActiveLoot;
grantActiveLoot=function(a,site){if(!site.hunt)return oldWildGrantLoot(a,site);let first=!activeClear(site.id,a.mode),roll=hash(a.id,a.seed,810)%1000;if(roll>=(first?650:180+site.rank*22))return'';let r=hash(a.seed,a.id,811)%1000,rare=r<570?0:r<825?1:r<947?2:r<986?3:r<999?4:5;rare=Math.min(rare,site.rank<3?1:site.rank<5?2:site.rank<7?3:5);let n=hash(a.id,a.seed,812),t=site.faction?factionLootType(site.faction,n):ITEM_TYPES[n%ITEM_TYPES.length],item={id:S.nextLoot++,slot:t[0],name:site.faction?factionLootName(site.faction,rare,t):ITEM_RARITIES[rare]+' '+t[1],rarity:rare,combat:0,gather:0};item[t[2]]=Number((.035*(rare+1)+site.rank*.012).toFixed(3));if(storeTreasure(item))return item.name;reward({coin:treasureValue(item)});return item.name+' (sold)'};

function hasWildVillager(s,p){return p.quest===RECOVERY_QUEST&&s.wild?.recovery?.some(r=>r.person===p.id)||p.quest===RETURN_QUEST&&s.wild?.returns?.some(r=>r.ids.includes(p.id))}
function validateWild(s,size){let w=s.wild;if(w===undefined)return !s.people.some(p=>[RECOVERY_QUEST,RETURN_QUEST].includes(p.quest))&&s.adventure?.huntPack===undefined&&s.adventure?.travel===undefined;
 let int=(n,min=0,max=1e9)=>Number.isInteger(n)&&n>=min&&n<=max,fin=n=>Number.isFinite(n)&&n>=0,pt=p=>Array.isArray(p)&&p.length===2&&p.every(n=>int(n,0,size-1)),path=p=>Array.isArray(p)&&p.length>=1&&p.length<=2200&&p.every((v,i)=>pt(v)&&(!i||Math.abs(v[0]-p[i-1][0])+Math.abs(v[1]-p[i-1][1])===1)),timed=r=>r&&fin(r.start)&&fin(r.arrive)&&r.arrive>=r.start&&path(r.path);
 if(!w||w.version!==1||!int(w.nextPack,1)||!int(w.nextReturn,1)||!int(w.hunts)||!fin(w.spawnAt)||!Array.isArray(w.packs)||w.packs.length>24||!Array.isArray(w.returns)||w.returns.length>5000||!Array.isArray(w.recovery)||w.recovery.length>5000)return false;
 let packIds=new Set(),ids=new Set(),people=new Map(s.people.map(p=>[p.id,p])),bids=new Map(s.buildings.map(b=>[b.id,b]));
 for(let p of w.packs){if(!p||!Object.hasOwn(HUNT_DEFS,p.type)||!int(p.id,1,w.nextPack-1)||packIds.has(p.id)||!pt([p.x,p.y])||!pt([p.tx,p.ty])||Math.abs(p.x-p.tx)+Math.abs(p.y-p.ty)>1||!fin(p.start)||!fin(p.end)||p.start>p.end)return false;packIds.add(p.id)}
 let rids=new Set();for(let r of w.returns){if(!timed(r)||!int(r.id,1,w.nextReturn-1)||rids.has(r.id)||!(siteById(r.site)||r.site===null&&r.label==='Recalled scout team')||!Array.isArray(r.ids)||r.ids.length<1||r.ids.length>6||!Array.isArray(r.injured)||!r.injured.every(id=>r.ids.includes(id)))return false;rids.add(r.id);for(let id of r.ids){if(ids.has(id)||people.get(id)?.quest!==RETURN_QUEST)return false;ids.add(id)}}
 for(let r of w.recovery){if(!timed(r)||typeof r.down!=='boolean'||ids.has(r.person)||people.get(r.person)?.quest!==RECOVERY_QUEST||!['hall','infirmary'].includes(bids.get(r.building)?.type))return false;ids.add(r.person)}
 if(s.people.some(p=>[RECOVERY_QUEST,RETURN_QUEST].includes(p.quest)&&!ids.has(p.id)))return false;
 if(s.adventure?.travel&&!timed(s.adventure.travel))return false;
 if(s.adventure?.huntPack!==undefined){let p=w.packs.find(p=>p.id===s.adventure.huntPack);if(!p||s.adventure.site!=='hunt_'+p.type||!s.adventure.travel)return false}else if(s.adventure&&HUNT_SITES[s.adventure.site])return false;
 return s.quests.every(q=>q.landTravel===undefined||(!q.ship&&(q.landTravel.unavailable===undefined||typeof q.landTravel.unavailable==='boolean')&&path(q.landTravel.path)&&fin(q.landTravel.travel)&&q.landTravel.travel>0&&q.landTravel.travel<=(q.end-q.start)*.5))
}
const oldWildAttack=activeAttack,oldWildEndRound=activeEndRound,oldWildMove=activeMove,oldWildInteract=activeInteract;
activeMove=function(...args){return journeyReady()?oldWildMove(...args):'The company is still traveling'};
activeInteract=function(...args){if(!journeyReady())return'The company is still traveling';if(activeSite()?.hunt)return'Clear all enemies to win this skirmish';return oldWildInteract(...args)};
activeAttack=function(...args){if(!journeyReady())return'The company is still traveling';let err=oldWildAttack(...args);if(!err&&S.adventure&&activeSite()?.hunt&&S.adventure.room.enemies.every(e=>e.hp<=0)){S.adventure.rooms=1;finishAdventure('victory')}return err};
activeEndRound=function(){return journeyReady()?oldWildEndRound():'The company is still traveling'};
// A single role-aware automatic round; no autonomous spending or multi-round
// simulation. Manual commands and individual abilities remain available.
function autoTacticalRound(){if(!journeyReady())return'The company is still traveling';let a=S.adventure;if(!a.room.enemies.some(e=>e.hp>0))return'No enemies remain; secure your objective manually';
 for(let u of [...activeAlive(a)])while(S.adventure===a&&u.ap>0&&u.hp>0){let before=u.ap,foes=a.room.enemies.filter(e=>e.hp>0),cl=ACTIVE_CLASSES[u.class];if(!foes.length)break;let wounded=a.room.units.filter(v=>v.hp<v.maxHp*.55&&(v.hp>0||u.class==='Healer')&&aDist(u,v)<=cl.skillRange&&activeLOS(a,u,v)).sort((b,c)=>b.hp/b.maxHp-c.hp/c.maxHp)[0];
  if(u.focus&&wounded&&['Healer','Pioneer'].includes(u.class))activeAttack(u.id,wounded.x,wounded.y,true);
  if(S.adventure!==a)return'';if(u.ap<before)continue;
  let target=foes.filter(e=>aDist(u,e)<=u.range&&activeLOS(a,u,e)).sort((b,c)=>b.hp-c.hp)[0],special=foes.filter(e=>aDist(u,e)<=cl.skillRange&&activeLOS(a,u,e)).sort((b,c)=>b.hp-c.hp)[0];
  if(u.focus&&special&&['Ranger','Arcanist'].includes(u.class))activeAttack(u.id,special.x,special.y,true);
  else if(u.focus&&u.class==='Vanguard'&&foes.some(e=>aDist(u,e)===1))activeAttack(u.id,u.x,u.y,true);
  else if(target)activeAttack(u.id,target.x,target.y);
  if(S.adventure!==a)return'';if(u.ap<before)continue;
  let goal=foes.sort((b,c)=>aDist(u,b)-aDist(u,c))[0],reach=[...activeReach(a,u)].filter(([k,d])=>d>0).map(([k,d])=>{let [x,y]=aPoint(k);return{x,y,d,score:aDist({x,y},goal)+(activeLOS(a,{x,y},goal)?0:3)}}).sort((b,c)=>b.score-c.score||b.d-c.d)[0];if(reach)activeMove(u.id,reach.x,reach.y);
  if(u.ap===before){if(u.focus&&u.class==='Sentinel')activeAttack(u.id,u.x,u.y,true);if(u.ap===before)break}
 }
 if(S.adventure===a&&a.room.enemies.some(e=>e.hp>0))return activeEndRound();return''
}
