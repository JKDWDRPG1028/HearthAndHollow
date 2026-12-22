'use strict';
// The playable adventure layer. All state is JSON-safe and independent of the
// animation/render loop. The settlement keeps simulating while the party is away.
const ACTIVE_QUEST_ID=-1, AW=12, AH=12;
const ADVENTURE_SITES=[
 {id:'briar',name:'Briarwood Trail',theme:'forest',hall:1,floors:1,rank:1,desc:'Follow a lost woodcutter’s trail. Wolves guard a forgotten cache beneath the ancient oak.',foe:['wolf','wolf','bandit'],boss:'alpha',reward:{wood:45,stone:24,food:24,coin:18}},
 {id:'crypt',name:'Lantern Barrow',theme:'crypt',hall:3,floors:2,rank:2,desc:'Descend beneath a ruined chapel and recover its stolen lantern from the restless dead.',foe:['skeleton','skeleton','wisp'],boss:'warden',reward:{stone:75,herbs:22,coin:55,knowledge:12}},
 {id:'mine',name:'Ironfang Delve',theme:'cavern',hall:6,floors:2,rank:3,desc:'Venture through luminous caverns and recover a cache of ore from the Ironfang brute.',foe:['goblin','archer','golem'],boss:'brute',reward:{ore:110,stone:100,coin:85,iron:14}},
 {id:'keep',name:'The Broken Keep',theme:'keep',hall:10,floors:2,rank:4,desc:'Break the siege of a forgotten fortress, recover the banner and defeat its warlord.',foe:['bandit','archer','warden'],boss:'warlord',reward:{brick:100,iron:35,coin:160,cloth:40,relic:1}},
 {id:'frost',name:'Frostglass Sanctum',theme:'frost',hall:16,floors:3,rank:5,desc:'Find the frozen sanctuary of a lost order. Its guardian will not surrender the aether willingly.',foe:['wisp','golem','skeleton'],boss:'frostlord',reward:{crystal:70,knowledge:65,iron:50,coin:300,relic:2}},
 {id:'dragon',name:'Wyrmspire Depths',theme:'ember',hall:25,floors:3,rank:6,desc:'Cross volcanic ruins and challenge an ancient wyrm guarding the vault of crowns.',foe:['golem','warden','archer'],boss:'wyrm',reward:{crystal:130,iron:110,coin:600,relic:5,knowledge:100}},
 {id:'marsh',name:'Whisperfen Mire',theme:'marsh',hall:35,floors:3,rank:7,desc:'Cross the drowned woodland and break the coven’s hold on the drowned pilgrims.',foe:['hexer','wisp','goblin','archer'],boss:'witch',reward:{herbs:130,crystal:100,coin:800,relic:7,knowledge:140}},
 {id:'dune',name:'The Sable Mausoleum',theme:'dune',hall:45,floors:3,rank:8,desc:'Unearth the king beneath the dunes, guarded by vigilant sentinels and ancient archers.',foe:['skeleton','hexer','golem','archer'],boss:'deathking',reward:{brick:350,iron:200,coin:1100,relic:10,knowledge:180}},
 {id:'citadel',name:'Blackiron Citadel',theme:'keep',hall:55,floors:3,rank:9,desc:'Infiltrate a powerful warlord’s stronghold and reclaim the royal armory.',foe:['warden','archer','golem','hexer'],boss:'ironlord',reward:{iron:350,brick:400,coin:1600,relic:15,cloth:180}},
 {id:'storm',name:'The Stormglass Vault',theme:'frost',hall:65,floors:4,rank:10,desc:'Reach the storm-forged prison at the heart of the highlands.',foe:['golem','wisp','hexer','warden'],boss:'stormlord',reward:{crystal:400,knowledge:400,coin:2100,relic:22,iron:300}},
 {id:'abyss',name:'Emberheart Chasm',theme:'ember',hall:75,floors:4,rank:11,desc:'Descend through burning chambers and survive the wrath of the ancient ember wyrm.',foe:['golem','warden','hexer','archer'],boss:'emberwyrm',reward:{crystal:500,iron:460,coin:2800,relic:32,brick:500}},
 {id:'crown',name:'The Astral Throne',theme:'astral',hall:90,floors:4,rank:12,desc:'Lead your greatest company through the fractured vaults of the Elder Sovereign.',foe:['hexer','golem','wisp','warden'],boss:'sovereign',reward:{crystal:750,knowledge:900,coin:4200,relic:50,iron:600}}
];
const MONSTERS={
 wolf:{name:'Wild Wolf',kind:'wolf',hp:12,atk:3,range:1,move:3},bandit:{name:'Bandit',kind:'bandit',hp:16,atk:4,range:1,move:2},
 alpha:{name:'Briar Alpha',kind:'wolf',hp:28,atk:5,range:1,move:2,boss:true},skeleton:{name:'Restless Skeleton',kind:'skeleton',hp:19,atk:5,range:1,move:2},
 wisp:{name:'Grave Wisp',kind:'wisp',hp:14,atk:4,range:3,move:2},warden:{name:'Hollow Warden',kind:'skeleton',hp:28,atk:7,range:1,move:2,boss:true},
 goblin:{name:'Delve Goblin',kind:'bandit',hp:18,atk:5,range:1,move:3},archer:{name:'Dark Bowman',kind:'archer',hp:16,atk:5,range:3,move:2},
 golem:{name:'Stone Guardian',kind:'golem',hp:32,atk:7,range:1,move:1},brute:{name:'Ironfang Brute',kind:'golem',hp:42,atk:9,range:1,move:2,boss:true},
 warlord:{name:'Banner Warlord',kind:'bandit',hp:49,atk:10,range:1,move:2,boss:true},frostlord:{name:'Frostglass Sentinel',kind:'golem',hp:60,atk:10,range:2,move:2,boss:true},
 wyrm:{name:'Crown Wyrm',kind:'wyrm',hp:75,atk:12,range:2,move:2,boss:true},
 hexer:{name:'Hexbound Acolyte',kind:'wisp',hp:25,atk:6,range:3,move:2,support:true},
 witch:{name:'Mire Oracle',kind:'wisp',hp:85,atk:13,range:3,move:2,boss:true,aoe:3},
 deathking:{name:'Sable Deathking',kind:'skeleton',hp:95,atk:14,range:2,move:2,boss:true,aoe:2},
 ironlord:{name:'Blackiron Marshal',kind:'bandit',hp:105,atk:15,range:2,move:2,boss:true,aoe:2},
 stormlord:{name:'Stormglass Colossus',kind:'golem',hp:115,atk:16,range:3,move:1,boss:true,aoe:3},
 emberwyrm:{name:'Emberheart Wyrm',kind:'wyrm',hp:125,atk:17,range:3,move:2,boss:true,aoe:3},
 sovereign:{name:'Elder Sovereign',kind:'skeleton',hp:145,atk:19,range:3,move:2,boss:true,aoe:3}
};
const ACTIVE_CLASSES={
 Pioneer:{name:'Pioneer',range:1,skill:'Field dressing',description:'Heal yourself or a nearby ally. Pioneers are dependable expedition members.',skillRange:1,focus:3},
 Vanguard:{name:'Vanguard',range:1,skill:'Cleave',description:'Strike every adjacent enemy for heavy damage.',skillRange:1,focus:3},
 Sentinel:{name:'Sentinel',range:1,skill:'Shield wall',description:'Shield yourself and adjacent allies against enemy attacks.',skillRange:0,focus:3},
 Ranger:{name:'Ranger',range:3,skill:'Piercing shot',description:'Long-range shot that deals increased damage.',skillRange:5,focus:3},
 Healer:{name:'Healer',range:2,skill:'Mend wounds',description:'Restore substantial health to an ally within three tiles; revive a fallen ally.',skillRange:3,focus:4},
 Arcanist:{name:'Arcanist',range:3,skill:'Arcane burst',description:'Blast a target and enemies adjacent to it.',skillRange:4,focus:4}
};
const TALENTS={
 vigor:{name:'Iron constitution',desc:'+5 maximum adventure HP per rank'},
 precision:{name:'Blade & bow',desc:'+1 adventure attack damage per rank'},
 spirit:{name:'Inner resolve',desc:'+1 starting focus per rank'},
 pathfinder:{name:'Pathfinder',desc:'+1 movement range at rank 1 and rank 3'},
 bulwark:{name:'Unyielding',desc:'Start each floor and round with +2 shield per rank',requires:'vigor'},
 slayer:{name:'Guardian slayer',desc:'+2 damage to floor guardians per rank',requires:'precision'},
 channeler:{name:'Master of arts',desc:'+12% damage and healing from special abilities per rank',requires:'spirit'},
 scout:{name:'Far sight',desc:'+1 vision range per rank',requires:'pathfinder'}
};
const BIO_ORIGINS=['A miller’s child who grew up following woodland trails.','An orphan of the northern marches, drawn to the promise of a new home.','A wandering apprentice who seeks mastery of a chosen craft.','A former caravan hand, familiar with the dangers of distant roads.','A quiet farmhand with dreams of legendary adventures.','A survivor of a frontier raid, determined to defend the realm.','A fisher from the eastern lake who knows the stories of lost ruins.','A young scholar searching for forgotten relics.'];
function career(p){return p.career||(p.career={wins:0,kills:0,runs:0,points:0,talents:{},history:[]})}
function activeClass(role){return ['Warrior','Champion'].includes(role)?'Vanguard':['Guard','Knight'].includes(role)?'Sentinel':['Hunter','Scout','Archer'].includes(role)?'Ranger':['Cleric','Paladin'].includes(role)?'Healer':['Mage','Archmage'].includes(role)?'Arcanist':'Pioneer'}
function adventureStats(p){
 let c=ACTIVE_CLASSES[activeClass(p.role)],t=p.career?.talents||{},base=ROLE[p.role].combat||5,m=mastery(p),strong=Math.sqrt(Math.max(1,base/5));
 let hp=30+Math.round((strong-1)*9+p.level*1.2+p.gear*1.5+p.combat*.7+(t.vigor||0)*5+(['Guard','Knight','Champion','Paladin'].includes(p.role)?7:0));
 let atk=Math.max(5,Math.round(4+Math.sqrt(base)*.92+(p.level-1)*.37+p.combat*.55+p.gear*.55+(m.level-1)*.18+(t.precision||0)+gearBonus(p,'combat')*12));
 return {class:activeClass(p.role),hp,atk,range:c.range,move:3+((t.pathfinder||0)>=1?1:0)+((t.pathfinder||0)>=3?1:0),focus:c.focus+(t.spirit||0),vision:6+(t.scout||0),guard:(t.bulwark||0)*2,slay:(t.slayer||0)*2,arts:1+(t.channeler||0)*.12};
}
function treatmentCost(){return {herbs:3,food:6}}
function treatVillager(p){if(!p||p.quest)return'Villager must be at home';if(p.hp>=100)return'Villager is already fully healthy';if(!pay(treatmentCost()))return'Not enough medicinal herbs or food';p.hp=Math.min(100,p.hp+30);dirty=true;log(p.name+' received field medicine.');return''}
function learnTalent(p,key){if(!p||p.quest||!TALENTS[key])return'Choose an available villager';let c=career(p),n=c.talents[key]||0;if(TALENTS[key].requires&&(c.talents[TALENTS[key].requires]||0)<2)return'Requires rank 2 in '+TALENTS[TALENTS[key].requires].name;if(c.points<1)return'Complete adventures to earn talent points';if(n>=3)return'Talent already mastered';c.points--;c.talents[key]=n+1;dirty=true;return''}
function siteById(id){return ADVENTURE_SITES.find(s=>s.id===id)}
function activeClear(id,mode=0){return S.activeClears?.[id+':'+mode]||0}
function activeUnlocked(site,mode=0){if(!site||hall().level<site.hall)return false;let i=ADVENTURE_SITES.indexOf(site);return (!i||activeClear(ADVENTURE_SITES[i-1].id)>0)&&(!mode||activeClear(site.id)>0)}
function activeGate(site){let i=ADVENTURE_SITES.indexOf(site);return hall().level<site.hall?'Hall '+site.hall:i&&!activeClear(ADVENTURE_SITES[i-1].id)?'Clear '+ADVENTURE_SITES[i-1].name:'Available'}
function activeCost(site,ids,mode=0){return {food:Math.ceil((5+ids.length*(4+site.floors*2)+site.rank*3)*(mode?1.45:1)),...(site.rank>=3?{coin:site.rank*4}: {})}}
let tacticalEffects=[];
function addTacticEffect(type,x,y,extra={}){let time=Date.now();tacticalEffects.push({type,x,y,time,...extra});if(tacticalEffects.length>100)tacticalEffects=tacticalEffects.slice(-100)}
const aKey=(x,y)=>x+y*AW, aPoint=k=>[k%AW,Math.floor(k/AW)], aDist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y);
const aValid=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&y>=0&&x<AW&&y<AH;
const ADIR=[[0,-1],[1,0],[0,1],[-1,0]];
function makeAdventureFloor(seed,site,floor,mode,party){
 let map=Array(AW*AH).fill(0);
 // Connected rooms and winding corridors. Hand-designed routes with seeded obstacles.
 for(let y=0;y<AH;y++)for(let x=0;x<AW;x++)if(x===0||y===0||x===AW-1||y===AH-1)map[aKey(x,y)]=1;
 let masks=[[[4,2],[4,3],[4,4],[4,7],[4,8],[7,4],[8,4],[9,4],[6,8],[7,8],[8,8]],[[3,3],[4,3],[5,3],[8,2],[8,3],[8,6],[8,7],[4,7],[4,8],[4,9],[6,5]],[[3,2],[3,3],[3,4],[6,3],[7,3],[8,3],[6,7],[6,8],[6,9],[9,6],[9,7]],[[2,3],[3,3],[4,3],[7,2],[7,3],[7,4],[5,6],[6,6],[7,6],[8,8],[9,8]],[[3,2],[3,3],[4,6],[4,7],[4,8],[7,3],[8,3],[8,4],[8,5],[6,9],[9,7]],[[2,5],[3,5],[4,5],[6,2],[6,3],[6,4],[8,7],[8,8],[8,9],[5,8],[7,6]]];
 let layout=masks[hash(seed,floor,51)%masks.length];
 if(hash(seed,floor,83)%2)layout=layout.map(([x,y])=>[AW-1-x,y]);
 for(let [x,y] of layout)map[aKey(x,y)]=1;
 let starts=[[2,9],[3,9],[2,10],[3,10]],exit={x:10,y:1},cache={x:9,y:2,opened:false},shrine={x:2,y:5,used:false},side={x:9,y:9,opened:false};
 for(let pos of [...starts,[exit.x,exit.y],[cache.x,cache.y],[shrine.x,shrine.y],[side.x,side.y]])map[aKey(...pos)]=0;
 // Guaranteed open passage between the entry and exit and secondary room.
 for(let x=1;x<=10;x++){map[aKey(x,1)]=0;map[aKey(x,10)]=0}
 for(let y=1;y<=10;y++){map[aKey(1,y)]=0;map[aKey(10,y)]=0}
 let enemies=[],count=Math.min(6,3+Math.floor((site.rank+floor+(mode?2:0))/2)),last=floor===site.floors;
 let locations=[[6,9],[5,5],[9,6],[3,2],[7,2],[5,7],[8,8],[7,6],[9,3],[6,2]];
 let occupied=new Set([aKey(exit.x,exit.y),aKey(cache.x,cache.y),aKey(shrine.x,shrine.y),aKey(side.x,side.y),...starts.map(p=>aKey(...p))]);
 let pick=(preferred)=>{let list=[preferred,...locations,...Array.from({length:100},(_,k)=>[1+k%10,1+Math.floor(k/10)])];for(let [x,y] of list){let k=aKey(x,y);if(!map[k]&&!occupied.has(k)&&y<=9){occupied.add(k);return{x,y}}}throw Error('No room for monster')};
 let scale=(1+(site.rank-1)*.19+(floor-1)*.14)*(mode?1.4:1);
 for(let i=0;i<count;i++){let type=site.foe[(i+hash(seed,floor,7))%site.foe.length],m=MONSTERS[type],pos=pick(locations[i]);enemies.push({id:i+1,type,...pos,maxHp:Math.round(m.hp*scale),hp:Math.round(m.hp*scale),atk:Math.round(m.atk*scale),awake:false,charge:false})}
 let type=last?site.boss:site.foe[(floor+1)%site.foe.length],m=MONSTERS[type],pos=pick([9,3]);
 enemies.push({id:count+1,type,...pos,maxHp:Math.round(m.hp*scale*(last?1:1.12)),hp:Math.round(m.hp*scale*(last?1:1.12)),atk:Math.round(m.atk*scale),awake:false,charge:false,chief:true});
 let units=party.map((p,i)=>({...p,x:starts[i][0],y:starts[i][1],ap:p.hp>0?2:0,shield:p.guard||0}));
 return {map,enemies,units,exit,cache,shrine,side,revealed:Array(AW*AH).fill(false),round:1};
}
function activeLog(a,msg){a.messages.unshift(msg);a.messages=a.messages.slice(0,16)}
function activeSite(){return S.adventure?siteById(S.adventure.site):null}
function activeUnits(a=S.adventure){return a?.room.units||[]}
function activeAlive(a=S.adventure){return activeUnits(a).filter(u=>u.hp>0)}
function activeEnemy(a,id){return a.room.enemies.find(e=>e.id===id&&e.hp>0)}
function occupant(a,x,y,except=null){return a.room.units.find(u=>u.hp>0&&u.id!==except&&u.x===x&&u.y===y)||a.room.enemies.find(e=>e.hp>0&&e.x===x&&e.y===y)}
function activeWalkable(a,x,y,except=null){return aValid(x,y)&&a.room.map[aKey(x,y)]===0&&!occupant(a,x,y,except)}
function activeReach(a,unit,max=unit.move){
 let q=[[unit.x,unit.y,0]],seen=new Map([[aKey(unit.x,unit.y),0]]);for(let i=0;i<q.length;i++){let [x,y,d]=q[i];if(d>=max)continue;for(let [dx,dy] of ADIR){let tx=x+dx,ty=y+dy,k=aKey(tx,ty);if(!aValid(tx,ty)||seen.has(k)||!activeWalkable(a,tx,ty,unit.id))continue;seen.set(k,d+1);q.push([tx,ty,d+1])}}return seen;
}
function activeLOS(a,u,v){let x=u.x,y=u.y,dx=Math.abs(v.x-x),dy=Math.abs(v.y-y),sx=x<v.x?1:-1,sy=y<v.y?1:-1,err=dx-dy;for(let i=0;i<AW+AH;i++){if(x===v.x&&y===v.y)return true;let e=2*err;if(e>-dy){err-=dy;x+=sx}if(e<dx){err+=dx;y+=sy}if(x===v.x&&y===v.y)return true;if(!aValid(x,y)||a.room.map[aKey(x,y)])return false}return false}
function activeVisible(a,x,y){return activeAlive(a).some(u=>aDist(u,{x,y})<=(u.vision||6)&&activeLOS(a,u,{x,y}))}
function revealActive(a){for(let y=0;y<AH;y++)for(let x=0;x<AW;x++)if(activeVisible(a,x,y))a.room.revealed[aKey(x,y)]=true}
function activeStart(siteId,ids,mode=0){
 let site=siteById(siteId);if(S.adventure)return'An adventure is already underway';if(![0,1].includes(mode)||!activeUnlocked(site,mode))return'Adventure is locked';if(!Array.isArray(ids))return'Choose your party';ids=[...new Set(ids)];
 if(ids.length<2||ids.length>4)return'Choose 2–4 villagers';let ps=ids.map(id=>peopleById.get(id));if(ps.some(p=>!p||p.quest||p.hp<45))return'All party members must be available and have at least 45% health';
 if(!pay(activeCost(site,ids,mode)))return'Insufficient supplies';tacticalEffects=[];
 let id=S.nextAdventure++,seed=hash(S.seed||19,id,Math.floor(S.elapsed)),party=ps.map(p=>{let s=adventureStats(p);p.quest=ACTIVE_QUEST_ID;if(p.order?.kind==='return')p.order=null;return{id:p.id,...s,maxHp:s.hp,hp:Math.max(1,Math.round(s.hp*p.hp/100)),maxFocus:s.focus,focus:s.focus,kills:0,downs:0}});
 S.adventure={id,site:site.id,mode,seed,floor:1,start:S.elapsed,room:makeAdventureFloor(seed,site,1,mode,party),messages:[],bag:{},kills:0,rooms:0,turns:0};revealActive(S.adventure);activeLog(S.adventure,'Your party enters '+site.name+'. Scout the path ahead.');log('A party set out for '+site.name+'.');dirty=true;return'';
}
function activeHit(a,target,damage,from){
 damage=Math.max(1,Math.round(damage+(target.chief?(from?.slay||0):0)));
 if(target.shield>0){let absorbed=Math.min(target.shield,damage);target.shield-=absorbed;damage-=absorbed}
 if(damage<=0)return 0;let was=target.hp;target.hp=Math.max(0,was-damage);addTacticEffect('hit',target.x,target.y,{amount:Math.min(was,damage),enemy:!!target.type});
 if(was>0&&!target.hp){
  if(target.type){a.kills++;if(from)from.kills++;let m=MONSTERS[target.type];activeLog(a,m.name+' defeated.');a.bag.coin=(a.bag.coin||0)+Math.max(1,activeSite().rank+Number(target.chief)*2);if(target.type==='wolf')a.bag.food=(a.bag.food||0)+2}
  else{target.ap=0;target.downs++;activeLog(a,(peopleById.get(target.id)?.name||'Ally')+' is down!')}
 }
 return Math.min(was,damage);
}
function activeMove(id,x,y){
 let a=S.adventure,u=activeUnits(a).find(v=>v.id===id);if(!u||u.hp<=0||u.ap<1)return'No actions remaining';
 if(!aValid(x,y)||!activeReach(a,u).has(aKey(x,y))||(u.x===x&&u.y===y))return'Choose a highlighted reachable tile';
 addTacticEffect('move',x,y,{id:u.id,enemy:false,fromX:u.x,fromY:u.y});u.x=x;u.y=y;u.ap--;revealActive(a);
 for(let e of a.room.enemies)if(e.hp>0&&aDist(e,u)<=5&&activeLOS(a,e,u))e.awake=true;
 dirty=true;return'';
}
function activeAttack(id,x,y,special=false){
 let a=S.adventure,u=activeUnits(a).find(v=>v.id===id);if(!u||u.hp<=0||u.ap<1)return'No actions remaining';
 if(!aValid(x,y))return'Choose a target';let c=ACTIVE_CLASSES[u.class],t={x,y},enemy=a.room.enemies.find(e=>e.hp>0&&e.x===x&&e.y===y),ally=a.room.units.find(v=>v.x===x&&v.y===y&&(v.hp>0||u.class==='Healer')),name=peopleById.get(u.id)?.name?.split(' ')[0]||'Hero';
 if(!special){
  if(!enemy||aDist(u,enemy)>u.range||!activeLOS(a,u,enemy))return'Enemy is out of reach or behind cover';
  enemy.awake=true;let dmg=activeHit(a,enemy,u.atk,u);activeLog(a,name+' strikes for '+dmg+'.');
 }else{
  if(u.focus<1)return'Not enough focus';
  if(u.class==='Pioneer'||u.class==='Healer'){
   if(!ally||aDist(u,ally)>c.skillRange||!activeLOS(a,u,ally))return'Choose an ally within healing range';
   if(ally.hp<=0&&u.class!=='Healer')return'Only healers can revive a fallen ally';
   if(ally.hp>=ally.maxHp)return'Ally is already healthy';
   if(ally.hp===0&&occupant(a,ally.x,ally.y,ally.id))return'The fallen ally’s tile is occupied';
   let old=ally.hp;ally.hp=Math.min(ally.maxHp,ally.hp+(u.class==='Healer'?Math.round((10+u.atk*.68)*(u.arts||1)):Math.round((6+u.atk*.3)*(u.arts||1))));addTacticEffect('heal',ally.x,ally.y,{amount:ally.hp-old});activeLog(a,name+' restores '+(ally.hp-old)+' HP.');
  }else if(u.class==='Sentinel'){
   for(let v of activeAlive(a))if(aDist(u,v)<=1)v.shield=Math.max(v.shield,Math.round((6+u.atk*.5)*(u.arts||1)));activeLog(a,name+' forms a shield wall.');
  }else if(u.class==='Vanguard'){
   let es=a.room.enemies.filter(e=>e.hp>0&&aDist(u,e)===1);if(!es.length)return'No adjacent enemies';for(let e of es){e.awake=true;activeHit(a,e,u.atk*1.25*(u.arts||1),u)}activeLog(a,name+' cleaves nearby foes.');
  }else if(u.class==='Ranger'||u.class==='Arcanist'){
   if(!enemy||aDist(u,enemy)>c.skillRange||!activeLOS(a,u,enemy))return'Choose a visible enemy in range';
   if(u.class==='Ranger'){enemy.awake=true;activeHit(a,enemy,u.atk*1.65*(u.arts||1),u);activeLog(a,name+' fires a piercing shot.')}
   else{for(let e of a.room.enemies)if(e.hp>0&&aDist(e,enemy)<=1){e.awake=true;activeHit(a,e,u.atk*1.35*(u.arts||1),u)}activeLog(a,name+' unleashes arcane fire.')}
  }else return'Unknown ability';
  u.focus--;
 }
 u.ap--;dirty=true;return'';
}
function activeInteract(id,what,choice='heal'){
 let a=S.adventure,u=activeUnits(a).find(v=>v.id===id),r=a?.room;if(!u||u.hp<=0||!r)return'Choose a living party member';let target=r[what];if(!target||aDist(u,target)>1)return'Move next to the marked location first';
 if(what==='exit'){
  if(r.enemies.some(e=>e.chief&&e.hp>0))return'Defeat this floor’s guardian first';if(!r.cache.opened)return'Recover the objective cache before proceeding';
  if(r.enemies.every(e=>e.hp<=0)){a.bag.coin=(a.bag.coin||0)+activeSite().rank*3;activeLog(a,'All foes defeated: a small clearance bonus.')}a.rooms++;let site=activeSite();if(a.floor>=site.floors){finishAdventure('victory');return''}
  a.floor++;tacticalEffects=[];a.room=makeAdventureFloor(a.seed,site,a.floor,a.mode,r.units);for(let v of activeAlive(a)){v.hp=Math.min(v.maxHp,v.hp+Math.ceil(v.maxHp*.13));v.focus=Math.min(v.maxFocus,v.focus+1)}revealActive(a);activeLog(a,'The party descends to floor '+a.floor+'. A short rest restores a little health and focus.');dirty=true;return'';
 }
 if(u.ap<1)return'No actions remaining';
 if(what==='cache'){if(target.opened)return'Cache already recovered';if(r.enemies.some(e=>e.chief&&e.hp>0))return'The guardian protects this cache';target.opened=true;activeLog(a,'Objective secured. Reach the marked exit to continue.')}
 else if(what==='side'){if(target.opened)return'Chest already searched';target.opened=true;let rank=activeSite().rank;a.bag.coin=(a.bag.coin||0)+rank*5+hash(a.seed,a.floor,77)%7;a.bag.herbs=(a.bag.herbs||0)+2+rank;activeLog(a,'An old supply chest yields silver and medicinal herbs.')}
 else if(what==='shrine'){if(target.used)return'The shrine has been used';if(!['heal','focus'].includes(choice))return'Choose a shrine blessing';target.used=true;if(choice==='heal'){for(let v of activeAlive(a))v.hp=Math.min(v.maxHp,v.hp+Math.ceil(v.maxHp*.28));activeLog(a,'The shrine restores the party’s vitality.')}else{for(let v of activeAlive(a))v.focus=Math.min(v.maxFocus,v.focus+2);activeLog(a,'The shrine renews the party’s focus.')}}
 else return'Unknown interaction';
 u.ap--;dirty=true;return'';
}
function enemyPath(a,e,targets){
 // Find the nearest reachable attack position; never walk through another unit.
 let q=[[e.x,e.y]],parents=new Map([[aKey(e.x,e.y),null]]),dest=null,m=MONSTERS[e.type];
 for(let i=0;i<q.length;i++){let [x,y]=q[i],p={x,y};if(targets.some(v=>aDist(p,v)<=m.range&&activeLOS(a,p,v))){dest=aKey(x,y);break}
  for(let [dx,dy] of ADIR){let tx=x+dx,ty=y+dy,k=aKey(tx,ty);if(!aValid(tx,ty)||parents.has(k)||!activeWalkable(a,tx,ty))continue;parents.set(k,aKey(x,y));q.push([tx,ty])}
 }
 if(dest===null)return[];let path=[];while(parents.get(dest)!==null){path.unshift(aPoint(dest));dest=parents.get(dest)}return path;
}
function enemyTargets(a,e){let m=MONSTERS[e.type];return activeAlive(a).filter(u=>aDist(e,u)<=m.range&&activeLOS(a,e,u)).sort((u,v)=>u.hp-v.hp||u.id-v.id)}
function activeEndRound(){
 let a=S.adventure;if(!a)return'No adventure';let r=a.room;
 for(let e of r.enemies){if(e.hp<=0)continue;let m=MONSTERS[e.type],alive=activeAlive(a);if(!alive.length)break;
  if(!e.awake&&!alive.some(u=>aDist(u,e)<=5&&activeLOS(a,u,e)))continue;e.awake=true;
  if(e.charge){let victims=alive.filter(u=>aDist(e,u)<=(m.aoe||2)&&activeLOS(a,e,u));for(let u of victims){let d=activeHit(a,u,e.atk*1.55);activeLog(a,m.name+' crushes '+peopleById.get(u.id)?.name.split(' ')[0]+' for '+d+'.')}if(!victims.length)activeLog(a,m.name+' strikes empty ground!');e.charge=false;continue}
  if(m.support){let injured=r.enemies.filter(v=>v!==e&&v.hp>0&&v.hp<v.maxHp-3&&aDist(e,v)<=3&&activeLOS(a,e,v)).sort((v,w)=>v.hp/v.maxHp-w.hp/w.maxHp)[0];if(injured){let heal=Math.min(injured.maxHp-injured.hp,e.atk);injured.hp+=heal;addTacticEffect('heal',injured.x,injured.y,{amount:heal});activeLog(a,m.name+' heals '+MONSTERS[injured.type].name+' for '+heal+'.');continue}}
  let targets=enemyTargets(a,e);
  if(!targets.length){let path=enemyPath(a,e,alive),ox=e.x,oy=e.y;for(let i=0;i<Math.min(m.move,path.length);i++){[e.x,e.y]=path[i]}if(ox!==e.x||oy!==e.y)addTacticEffect('move',e.x,e.y,{id:e.id,enemy:true,fromX:ox,fromY:oy});targets=enemyTargets(a,e)}
  if(e.chief&&m.boss&&r.round%3===2&&activeAlive(a).some(u=>aDist(e,u)<=(m.aoe||2)+1)){e.charge=true;activeLog(a,m.name+' is preparing a crushing attack! Move more than '+(m.aoe||2)+' tiles away.');continue}
  if(targets.length){let u=targets[0],d=activeHit(a,u,e.atk);activeLog(a,m.name+' hits '+peopleById.get(u.id)?.name.split(' ')[0]+' for '+d+'.')}
 }
 a.turns++;if(!activeAlive(a).length){finishAdventure('defeat');return''}
 r.round++;for(let u of activeAlive(a)){u.ap=2;u.shield=u.guard||0}revealActive(a);dirty=true;return'';
}
function grantActiveLoot(a,site){
 let rank=site.rank,first=!activeClear(site.id,a.mode),r=hash(a.id,a.seed,71)%100,rare=Math.min(5,Math.max(0,rank-2)+(r>78?1:0)+(a.mode?1:0));if(rank===1)rare=Math.min(1,rare);if(!first&&r<65)return'';
 let idx=hash(a.id,rank,58),t=site.faction?factionLootType(site.faction,idx):ITEM_TYPES[idx%ITEM_TYPES.length],item={id:S.nextLoot++,slot:t[0],name:site.faction?factionLootName(site.faction,rare,t):ITEM_RARITIES[rare]+' '+t[1],rarity:rare,combat:0,gather:0};item[t[2]]=Number(Math.min(.85,.04*(rare+1)+rank*.018+(a.mode?.025:0)).toFixed(3));if(storeTreasure(item)){return item.name}reward({coin:treasureValue(item)});return item.name+' (sold)';
}
function finishAdventure(outcome){
 let a=S.adventure;if(!a)return;let site=activeSite(),victory=outcome==='victory',first=victory&&!activeClear(site.id,a.mode),gains={},item='';
 if(victory){
  let mult=(first?1:.48)*(a.mode?1.35:1);for(let [k,v] of Object.entries(site.reward))gains[k]=Math.round(v*mult);for(let [k,v] of Object.entries(a.bag))gains[k]=(gains[k]||0)+Math.ceil(v*(first?1:.55));reward(gains);item=grantActiveLoot(a,site);S.activeClears[site.id+':'+a.mode]=(S.activeClears[site.id+':'+a.mode]||0)+1;S.stats.wins++;
 }else if(outcome==='defeat')S.stats.failed++;
 let xp=victory?Math.round((22+site.rank*12+a.kills*4+a.rooms*7)*(first?1:.65)*(a.mode?1.25:1)*(site.hunt?.6:1)):0;
 for(let u of a.room.units){let p=peopleById.get(u.id);if(!p)continue;let c=career(p);c.runs++;if(victory){c.wins++;c.kills+=u.kills;gainXP(p,xp);p.wins++;if(first||c.wins%(site.hunt?8:3)===0)c.points=Math.min(100,c.points+1)}
  p.hp=outcome==='defeat'?Math.max(20,Math.min(p.hp,35)):clamp(Math.floor(u.hp/u.maxHp*100),20,p.hp);p.quest=null;
  if(p.order){let old=p.order;p.order=null;issueOrder(p,old.kind,old.x,old.y)}
  c.history.unshift({site:site.id,outcome,day:Math.floor(S.elapsed/720)+1,kills:u.kills});c.history=c.history.slice(0,12);
 }
 let entry={site:site.id,mode:a.mode,outcome,first,people:a.room.units.map(u=>u.id),kills:a.kills,turns:a.turns,xp,gains,item,ended:S.elapsed};
 S.activeHistory.unshift(entry);S.activeHistory=S.activeHistory.slice(0,40);S.adventure=null;queueArmory();flushArmory();log((victory?'Victory at ':outcome==='retreat'?'Party withdrew from ':'Party rescued from ')+site.name+(item?' — '+item:''));dirty=true;return entry;
}
function adventureDefaults(s){s.adventure=s.adventure||null;s.nextAdventure=s.nextAdventure||1;s.activeClears=s.activeClears||{};s.activeHistory=s.activeHistory||[];s.campaign=s.campaign||{chapter:0,event:null,nextEvent:0,seen:0};return realmDefaults(frontierDefaults(guildDefaults(s)))}
function hasActiveVillager(s,p){return p.quest===ACTIVE_QUEST_ID&&Array.isArray(s.adventure?.room?.units)&&s.adventure.room.units.some(u=>u.id===p.id)}
function validateAdventure(s){
 if(s.nextAdventure===undefined)return !s.adventure&&!s.people.some(p=>p.quest===ACTIVE_QUEST_ID);
 if(!Number.isInteger(s.nextAdventure)||s.nextAdventure<1||!s.activeClears||typeof s.activeClears!=='object'||Array.isArray(s.activeClears)||!Object.entries(s.activeClears).every(([k,v])=>/:[01]$/.test(k)&&!!siteById(k.slice(0,-2))&&Number.isInteger(v)&&v>=0)||!Array.isArray(s.activeHistory)||s.activeHistory.length>40)return false;
 let finite=(v,min=0,max=1e9)=>Number.isFinite(v)&&v>=min&&v<=max,int=(v,min=0,max=1e9)=>Number.isInteger(v)&&finite(v,min,max);
 for(let p of s.people){let c=p.career;if(c===undefined)continue;if(!c||!['wins','runs','kills'].every(k=>int(c[k]))||!int(c.points,0,100)||!c.talents||typeof c.talents!=='object'||Array.isArray(c.talents)||!Object.entries(c.talents).every(([k,v])=>TALENTS[k]&&int(v,1,3))||!Array.isArray(c.history)||c.history.length>12||!c.history.every(h=>siteById(h.site)&&['victory','retreat','defeat'].includes(h.outcome)&&int(h.day,1)&&int(h.kills)))return false}
 if(!s.activeHistory.every(h=>h&&siteById(h.site)&&[0,1].includes(h.mode)&&['victory','retreat','defeat'].includes(h.outcome)&&typeof h.first==='boolean'&&Array.isArray(h.people)&&h.people.length<=4&&h.people.every(Number.isInteger)&&int(h.kills)&&int(h.turns)&&int(h.xp)&&finite(h.ended)&&h.gains&&Object.entries(h.gains).every(([k,v])=>Object.hasOwn(RES,k)&&finite(v))&&typeof h.item==='string'))return false;
 let a=s.adventure,marked=s.people.filter(p=>p.quest===ACTIVE_QUEST_ID);if(!a)return !marked.length;let site=siteById(a.site),r=a.room;if(!site||!r||!int(a.id,1,s.nextAdventure-1)||!int(a.seed,0,4294967295)||!int(a.floor,1,site.floors)||![0,1].includes(a.mode)||!finite(a.start)||!int(a.kills)||!int(a.rooms,0,site.floors)||!int(a.turns)||!Array.isArray(a.messages)||a.messages.length>16||!a.messages.every(m=>typeof m==='string')||!a.bag||!Object.entries(a.bag).every(([k,v])=>Object.hasOwn(RES,k)&&finite(v)))return false;
 if(!Array.isArray(r.map)||r.map.length!==AW*AH||!r.map.every(v=>v===0||v===1)||!Array.isArray(r.revealed)||r.revealed.length!==AW*AH||!r.revealed.every(v=>typeof v==='boolean')||!int(r.round,1)||!Array.isArray(r.units)||r.units.length<2||r.units.length>4||!Array.isArray(r.enemies)||r.enemies.length>10)return false;
 let used=new Set(),ids=new Set(),pos=u=>aValid(u.x,u.y)&&!r.map[aKey(u.x,u.y)],occupy=u=>{let k=aKey(u.x,u.y);if(u.hp<=0)return true;if(used.has(k))return false;used.add(k);return true};
 for(let u of r.units){if(!u||!pos(u)||ids.has(u.id)||!marked.some(p=>p.id===u.id)||!ACTIVE_CLASSES[u.class]||!int(u.maxHp,1,1000)||!int(u.hp,0,u.maxHp)||!int(u.atk,1,500)||!int(u.range,1,5)||!int(u.move,1,5)||!int(u.maxFocus,1,12)||!int(u.focus,0,u.maxFocus)||!int(u.ap,0,2)||!int(u.shield,0,500)||!int(u.kills)||!int(u.downs)||(u.vision!==undefined&&!int(u.vision,6,9))||(u.guard!==undefined&&!int(u.guard,0,6))||(u.slay!==undefined&&!int(u.slay,0,6))||(u.arts!==undefined&&!finite(u.arts,1,1.36))||!occupy(u))return false;ids.add(u.id)}
 if(marked.length!==ids.size||!r.units.some(u=>u.hp>0))return false;ids.clear();
 for(let e of r.enemies){if(!e||!MONSTERS[e.type]||!pos(e)||!int(e.id,1,15)||ids.has(e.id)||!int(e.maxHp,1,1000)||!int(e.hp,0,e.maxHp)||!int(e.atk,1,500)||typeof e.awake!=='boolean'||typeof e.charge!=='boolean'||!occupy(e))return false;ids.add(e.id)}
 for(let k of ['exit','cache','shrine','side'])if(!r[k]||!pos(r[k])||(k==='shrine'&&typeof r[k].used!=='boolean')||(['cache','side'].includes(k)&&typeof r[k].opened!=='boolean'))return false;
 return true;
}

// Entrances on the realm atlas link directly into tactical adventure selection.
let activeSitesCache=new Map();
function adventureLocation(site){
 let i=ADVENTURE_SITES.indexOf(site),id=WORLD+':'+S.mapStyle+':'+site.id;if(activeSitesCache.has(id))return activeSitesCache.get(id);
 let offsets=[[-11,-9],[-23,11],[18,-28],[29,21],[-45,-48],[56,66],[-65,30],[78,-42],[-84,-65],[65,-88],[-78,72],[78,78]],off=offsets[i]||[0,0],x=clamp(Math.round(CENTER+off[0]),2,WORLD-3),y=clamp(Math.round(CENTER+off[1]),2,WORLD-3),loc={x,y};
 outer:for(let d=0;d<=7;d++)for(let dx=-d;dx<=d;dx++)for(let dy=-d;dy<=d;dy++){let tx=x+dx,ty=y+dy;if(Math.max(Math.abs(dx),Math.abs(dy))===d&&['grass','flowers','rock'].includes(terrain(tx,ty))&&!isRaidSite(tx,ty)){loc={x:tx,y:ty};break outer}}
 activeSitesCache.set(id,loc);return loc;
}
