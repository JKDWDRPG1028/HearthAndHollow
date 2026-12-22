'use strict';
// Independent faction campaigns. Old quest indices and adventure IDs are never
// changed. Regions are defined in normalized world coordinates, including legacy sizes.
const ORIGINAL_RAID_COUNT=QUESTS.length, ORIGINAL_ADVENTURE_COUNT=ADVENTURE_SITES.length;
const FACTIONS={
 pirate:{name:'Pirates',region:'Corsair Coast',direction:'South',color:'#58a9c6',rgb:[52,147,179],bounds:[.12,.71,.88,.98],center:[.50,.805],description:'Smugglers, privateers and ruthless corsair captains haunt the southern coast.',tactics:'Quick melee fighters and long-range crossbowmen. Recover stolen silver, timber, cloth and ship supplies.',loot:[0,1,4,7],prefix:'Corsair',art:0},
 viking:{name:'Vikings',region:'Ravenmark',direction:'West',color:'#ce9c54',rgb:[194,132,57],bounds:[.025,.30,.35,.69],center:[.18,.49],description:'Rival Norse clans defend timber halls and fortified settlements in the western woodlands.',tactics:'Shield fighters, berserkers and aggressive raiders. Recover iron, timber and crafted goods.',loot:[0,3,4,6],prefix:'Ravenmark',art:1},
 jotun:{name:'Jotuns',region:'Jotunheim',direction:'North',color:'#9fcce0',rgb:[141,193,224],bounds:[.18,.025,.82,.27],center:[.50,.15],description:'Ancient frost giants occupy the northern mountains and frozen strongholds.',tactics:'Slow, exceptionally tough giants, frost shamans that heal allies, and devastating charged strikes.',loot:[2,3,6,8],prefix:'Frostforged',art:2},
 dragon:{name:'Dragons',region:'Wyrmreach',direction:'East',color:'#e17955',rgb:[219,94,53],bounds:[.70,.30,.975,.69],center:[.84,.49],description:'Drakes, dragonkin and ancient dragons rule the eastern volcanic frontier.',tactics:'Mobile drakes, ranged breath attacks and terrifying area attacks. Recover aether, relics and rare metals.',loot:[0,2,6,8],prefix:'Dragonforged',art:3}
};
function factionAt(x,y,size=WORLD){let u=x/size,v=y/size;for(let id of Object.keys(FACTIONS)){let [a,b,c,d]=FACTIONS[id].bounds;if(u>=a&&u<=c&&v>=b&&v<=d)return id}return null}
function factionMeta(id){return FACTIONS[id]||null}
// Four combat roles per faction. Chief patterns use the existing telegraphed
// area attacks and support-healing AI instead of inventing a separate battle system.
const factionEnemyRows=[
 ['pirate','deckhand','Corsair Deckhand','bandit',15,4,1,3],['pirate','crossbow','Corsair Crossbowman','archer',14,4,4,2],['pirate','quartermaster','Blackflag Quartermaster','bandit',23,5,1,2,true],['pirate','captain','Blackwake Captain','bandit',43,8,1,2,true,2],
 ['viking','raider','Ravenmark Raider','bandit',22,5,1,3],['viking','shield','Norse Shield Warrior','bandit',32,5,1,2],['viking','berserker','Raven Berserker','bandit',28,8,1,3,true],['viking','jarl','Jarl of the Iron Raven','bandit',58,10,1,2,true,2],
 ['jotun','scout','Jotun Scout','golem',37,7,1,2],['jotun','hammer','Frost Giant Hammerguard','golem',51,9,1,1],['jotun','shaman','Jotun Frost Shaman','wisp',36,8,3,1,false,0,true],['jotun','king','Hrimnar, the Frost King','golem',89,13,2,1,true,3],
 ['dragon','drake','Ember Drake','wyrm',42,8,2,3],['dragon','kin','Dragonkin Spearwarden','bandit',51,9,2,2],['dragon','wyvern','Ashwing Wyvern','wyrm',65,11,3,3,true,2],['dragon','ancient','Varkath, the Ancient Flame','wyrm',142,18,3,2,true,3]
];
const FACTION_ENEMY_ART={};
factionEnemyRows.forEach(([f,k,name,kind,hp,atk,range,move,boss=false,aoe=0,support=false],i)=>{let id=f+'_'+k;MONSTERS[id]={name,kind,hp,atk,range,move,faction:f,...(boss?{boss:true}:{}),...(aoe?{aoe}:{}),...(support?{support:true}:{})};FACTION_ENEMY_ART[id]=i});
const FACTION_RAIDS={};
const FACTION_SITES=[];
function factionAdventure(f,id,name,hall,floors,rank,theme,point,foe,boss,reward,desc,previous=null){
 let site={id:f+'_'+id,name,theme,hall,floors,rank,desc,foe:foe.map(k=>f+'_'+k),boss:f+'_'+boss,reward,faction:f,point,previous:previous?f+'_'+previous:null,chapter:FACTION_SITES.filter(s=>s.faction===f).length+1};ADVENTURE_SITES.push(site);FACTION_SITES.push(site)
}
function factionRaid(f,id,name,hall,power,hours,point,reward,desc){
 let idx=QUESTS.length;QUESTS.push([name,desc,hall,power,hours*3600,reward,FACTIONS[f].name]);FACTION_RAIDS[idx]={id:f+'_'+id,faction:f,point,chapter:Object.values(FACTION_RAIDS).filter(r=>r.faction===f).length+1};
}
// Three independent tactical missions and two lengthy raids per faction.
factionAdventure('pirate','cove','Sable Smuggler Cove',3,1,2,'keep',[.25,.78],['deckhand','crossbow'],'quartermaster',{coin:75,planks:35,cloth:18,food:25},'Clear a shoreline hideout and recover a stolen supply chest.');
factionAdventure('pirate','stockade','Blackflag Stockade',8,2,3,'keep',[.50,.79],['deckhand','crossbow','quartermaster'],'captain',{coin:150,planks:65,cloth:45,iron:15},'Push through the corsair walls and defeat the Blackwake Captain.','cove');
factionAdventure('pirate','fort','Fort Blackwake',16,3,5,'keep',[.75,.80],['deckhand','crossbow','quartermaster'],'captain',{coin:350,planks:130,cloth:90,iron:45,relic:2},'Assault the pirate fortress protecting its treasury.','stockade');
factionRaid('pirate','hideout','Smuggler Supply Raid',4,80,3,[.37,.83],{coin:65,planks:30,food:45,cloth:14},'Attack a coastal supply depot by land. No ship is required.');
factionRaid('pirate','treasury','Raid the Corsair Treasury',12,220,5,[.65,.82],{coin:220,planks:75,cloth:45,iron:22,relic:1},'A longer land expedition against a fortified pirate treasury.');

factionAdventure('viking','camp','Ravenmark War Camp',6,1,3,'forest',[.12,.39],['raider','shield'],'berserker',{wood:110,iron:25,coin:90,cloth:25},'Challenge the warriors guarding a wooden stronghold.');
factionAdventure('viking','hall','Wolfspear Longhall',14,2,4,'keep',[.12,.55],['raider','shield','berserker'],'jarl',{wood:180,iron:55,cloth:60,coin:200,relic:1},'Overcome the shield warriors and rival jarl.','camp');
factionAdventure('viking','citadel','Iron Raven Citadel',26,3,6,'keep',[.27,.63],['shield','raider','berserker'],'jarl',{wood:300,iron:100,brick:160,coin:520,relic:4},'The clans have rallied behind their greatest warlord.','hall');
factionRaid('viking','warparty','Raven Warparty Raid',8,150,4,[.25,.42],{wood:95,iron:22,coin:90,cloth:25},'Intercept a rival coastal clan’s supply grounds.');
factionRaid('viking','stronghold','Siege the Norse Stronghold',20,460,7,[.24,.56],{wood:200,iron:65,brick:100,coin:260,relic:3},'Strike a hardened Norse stronghold with a trained warband.');

factionAdventure('jotun','pass','Frost Giant Pass',18,2,5,'frost',[.30,.16],['scout','hammer'],'hammer',{stone:180,ore:120,iron:50,coin:230,crystal:35},'The mountain pass is patrolled by powerful frost giants.');
factionAdventure('jotun','shrine','Hrimnar’s Ice Shrine',32,3,7,'frost',[.51,.10],['scout','hammer','shaman'],'king',{stone:300,crystal:140,knowledge:100,coin:570,relic:5},'Frost shamans protect the ancient giant king.','pass');
factionAdventure('jotun','throne','Throne of Jotunheim',50,4,9,'frost',[.69,.19],['hammer','shaman','scout'],'king',{iron:270,crystal:300,knowledge:240,coin:1220,relic:12},'Break through the frozen palace of Hrimnar.','shrine');
factionRaid('jotun','outpost','Frost Giant Encampment',20,520,7,[.42,.22],{stone:180,ore:120,crystal:30,coin:220,relic:2},'A long expedition against the giants’ fortified camp.');
factionRaid('jotun','vault','Raid the Frozen Treasury',38,1100,9,[.63,.10],{stone:320,iron:130,crystal:110,coin:660,relic:7},'Assault a treasury in the giants’ frozen realm.');

factionAdventure('dragon','nest','Ashwing Nest',30,2,7,'ember',[.80,.35],['drake','kin'],'wyvern',{iron:140,crystal:120,coin:620,ore:150,relic:5},'Drakes and wyverns defend the first volcanic cavern.');
factionAdventure('dragon','spire','Cinderpeak Spire',55,3,9,'ember',[.91,.47],['drake','kin','wyvern'],'ancient',{iron:280,crystal:250,coin:1400,knowledge:200,relic:12},'Survive the dragonkin and Varkath’s burning breath.','nest');
factionAdventure('dragon','crown','Varkath’s Obsidian Throne',80,4,12,'ember',[.83,.63],['wyvern','kin','drake'],'ancient',{iron:590,crystal:650,knowledge:580,coin:3600,relic:40},'Challenge the Ancient Flame in the deepest volcanic fortress.','spire');
factionRaid('dragon','brood','Raid the Drake Brood',34,1000,9,[.89,.36],{iron:90,crystal:95,coin:650,relic:6},'A highly dangerous company expedition into the dragon territory.');
factionRaid('dragon','hoard','Assault the Dragon Hoard',65,2600,12,[.92,.61],{iron:290,crystal:320,coin:2100,relic:22,knowledge:190},'Only a powerful late-game warband should attempt the ancient hoard.');

// Independent campaign prerequisites. Existing campaigns retain their old locks.
const unfactionActiveUnlocked=activeUnlocked,unfactionActiveGate=activeGate;
activeUnlocked=function(site,mode=0){if(!site?.faction)return unfactionActiveUnlocked(site,mode);return hall().level>=site.hall&&(!site.previous||activeClear(site.previous)>0)&&(!mode||activeClear(site.id)>0)};
activeGate=function(site){if(!site?.faction)return unfactionActiveGate(site);return hall().level<site.hall?'Hall '+site.hall:site.previous&&!activeClear(site.previous)?'Clear '+siteById(site.previous).name:'Available'};

const baseFactionRaidLocation=raidLocation,baseFactionAdventureLocation=adventureLocation;
let factionOwner=null,factionLocationMap=null,factionReserved=new Set(),factionPlacing=false;
function originalRaidSite(x,y){for(let i=0;i<ORIGINAL_RAID_COUNT;i++){if(NAVAL[i])continue;let r=baseFactionRaidLocation(i);if(r.x===x&&r.y===y)return true}return false}
function factionLocationDefinitions(){return [...FACTION_SITES.map(s=>({id:s.id,faction:s.faction,point:s.point})),...Object.values(FACTION_RAIDS)]}
function ensureFactionLocations(){
 if(factionOwner===S&&factionLocationMap)return factionLocationMap;
 factionPlacing=true;
 try{
 let used=new Set(),locations={},old=(S.factionSites&&typeof S.factionSites==='object'&&!Array.isArray(S.factionSites))?S.factionSites:{};
 for(let i=0;i<ORIGINAL_RAID_COUNT;i++){let p=baseFactionRaidLocation(i);used.add(key(p.x,p.y))}
 for(let i=0;i<ORIGINAL_ADVENTURE_COUNT;i++){let p=baseFactionAdventureLocation(ADVENTURE_SITES[i]);used.add(key(p.x,p.y))}
 for(let p of S.realm?.sites||[])used.add(key(p.x,p.y));
 const dry=p=>!['water','void'].includes(terrain(p.x,p.y));
 const coast=p=>{for(let dx=-3;dx<=3;dx++)for(let dy=-3;dy<=3;dy++)if(Math.abs(dx)+Math.abs(dy)<=3&&waterKind(p.x+dx,p.y+dy)>=3)return true;return false};
 const valid=(p,d,allowOccupied=false,coastal=false,clear=false)=>p&&Number.isInteger(p.x)&&Number.isInteger(p.y)&&factionAt(p.x,p.y)===d.faction&&dry(p)&&(!clear||!['forest','pine'].includes(terrain(p.x,p.y)))&&(!coastal||coast(p))&&!used.has(key(p.x,p.y))&&(allowOccupied||!occupied.has(key(p.x,p.y)));
 const choose=(d,allowOccupied=false,coastal=false,clear=true)=>{
  let sx=Math.round(d.point[0]*WORLD),sy=Math.round(d.point[1]*WORLD),max=Math.ceil(WORLD*.35);
  for(let r=0;r<=max;r++){// search perimeter, not the whole square on every radius
   for(let dx=-r;dx<=r;dx++)for(let dy of r?[-r,r]:[0]){let p={x:sx+dx,y:sy+dy};if(valid(p,d,allowOccupied,coastal,clear))return p}
   for(let dy=-r+1;dy<r;dy++)for(let dx of [-r,r]){let p={x:sx+dx,y:sy+dy};if(valid(p,d,allowOccupied,coastal,clear))return p}
  }
  return null;
 };
 for(let d of factionLocationDefinitions()){let p=valid(old[d.id],d)?old[d.id]:(d.faction==='pirate'&&S.mapStyle==='waters'?choose(d,false,true):null)||choose(d)||choose(d,false,false,false)||choose(d,true,false,false);if(!p)throw Error('No dry faction location: '+d.id);locations[d.id]={x:p.x,y:p.y};used.add(key(p.x,p.y))}
 S.factionSites=locations;factionOwner=S;factionLocationMap=locations;factionReserved=new Set(Object.values(locations).map(p=>key(p.x,p.y)));return locations;
 }finally{factionPlacing=false}
}
raidLocation=function(idx){let def=FACTION_RAIDS[idx];return def?ensureFactionLocations()[def.id]:baseFactionRaidLocation(idx)};
adventureLocation=function(site){return site?.faction?ensureFactionLocations()[site.id]:baseFactionAdventureLocation(site)};
isRaidSite=function(x,y){if(originalRaidSite(x,y))return true;if(factionPlacing)return false;ensureFactionLocations();return factionReserved.has(key(x,y))};
function factionRaidId(idx){return FACTION_RAIDS[idx]?.faction||null}
function factionProgress(id){let sites=FACTION_SITES.filter(s=>s.faction===id),raids=Object.keys(FACTION_RAIDS).map(Number).filter(i=>FACTION_RAIDS[i].faction===id);return{sites,raids,cleared:sites.filter(s=>activeClear(s.id)>0).length+raids.filter(i=>clearCount(i,0)>0).length,total:sites.length+raids.length}}
function factionLootType(f,seed){let d=FACTIONS[f];return d?ITEM_TYPES[d.loot[seed%d.loot.length]]:ITEM_TYPES[seed%ITEM_TYPES.length]}
function factionLootName(f,rarity,type){return ITEM_RARITIES[rarity]+' '+(FACTIONS[f]?FACTIONS[f].prefix+' ':'')+type[1]}
