'use strict';
// Original character builds and a pauseable, saved command simulation. No wall-clock
// combat progress: every action still uses the same validated tactical engine.
const RPG_ATTRIBUTES={
 might:{name:'Might',desc:'Melee damage; force open difficult locks.'},
 finesse:{name:'Finesse',desc:'Ranged damage; delicate locks and precise strikes.'},
 endurance:{name:'Endurance',desc:'+3 maximum HP per rank; absorbs damage at higher ranks.'},
 insight:{name:'Insight',desc:'Arcane damage, focus and deciphering ancient mechanisms.'},
 presence:{name:'Presence',desc:'Negotiation and chronicle rewards.'}
};
const RPG_STANCES=['engage','protect','hold'];
const RPG_TECH={
 Pioneer:{name:'Field dressing',range:2,kind:'ally',desc:'Restore health to a living ally and grant a small shield.'},
 Vanguard:{name:'Sunder',range:1,kind:'enemy',desc:'A powerful single-target blow that breaks shields.'},
 Sentinel:{name:'Bulwark oath',range:0,kind:'self',desc:'Shield allies within two tiles.'},
 Ranger:{name:'Arrow storm',range:4,kind:'enemy',desc:'Strike the target and adjacent enemies.'},
 Healer:{name:'Sanctuary',range:0,kind:'self',desc:'Heal living allies within two tiles.'},
 Arcanist:{name:'Star lance',range:5,kind:'enemy',desc:'A concentrated long-range spell.'}
};
function rpgAlloc(p){return p?.rpg?.alloc||{}}
function rpgTotal(p){return Object.values(rpgAlloc(p)).reduce((n,v)=>n+v,0)}
function rpgBudget(p){return 2+Math.floor((p.level-1)/3)}
function rpgRank(p,k){return rpgAlloc(p)[k]||0}
function rpgSpend(p,k){if(!p||p.quest||!RPG_ATTRIBUTES[k])return'Choose an available villager';if(rpgTotal(p)>=rpgBudget(p))return'No unspent attribute points';if(rpgRank(p,k)>=10)return'Attribute is already mastered';p.rpg=p.rpg||{alloc:{}};p.rpg.alloc[k]=rpgRank(p,k)+1;dirty=true;return''}
function rpgTechniqueKnown(p){return !!p&&(p.level>=5||(p.career?.wins||0)>=2)}
const rpgBaseStats=adventureStats;
adventureStats=function(p){let s=rpgBaseStats(p),m=rpgRank(p,'might'),f=rpgRank(p,'finesse'),e=rpgRank(p,'endurance'),i=rpgRank(p,'insight'),melee=['Vanguard','Sentinel','Pioneer'].includes(s.class);s.hp+=e*3;s.atk+=Math.floor(m*(melee?1.2:.35)+f*(s.class==='Ranger'?1.1:.25)+i*(s.class==='Arcanist'||s.class==='Healer'?.85:.15));s.focus=Math.min(12,s.focus+Math.floor(i/3));s.rpgArmor=Math.floor(e/3);s.rpgPrecision=Math.floor(f/3);s.rpgInsight=i;s.rpgTechnique=rpgTechniqueKnown(p);return s};
const rpgBaseHit=activeHit;
activeHit=function(a,target,damage,from){if(target.type&&from?.rpgPrecision&&hash(a.seed,a.turns+target.hp,from.id+target.id)%100<from.rpgPrecision*7){damage*=1.45;activeLog(a,'Precision strike!')}if(!target.type)damage=Math.max(1,damage-(target.rpgArmor||0));return rpgBaseHit(a,target,damage,from)};
function rpgTechnique(id,x,y){let a=S.adventure,u=activeAlive(a).find(v=>v.id===id);if(!a||!journeyReady()||!u||!u.ap||u.focus<2)return'Needs a living hero, 1 action and 2 focus';if(!u.rpgTechnique)return'Unlock at level 5 or two victories';let t=RPG_TECH[u.class],pos={x,y},target=a.room.enemies.find(e=>e.hp>0&&e.x===x&&e.y===y),ally=activeAlive(a).find(v=>v.x===x&&v.y===y);if(t.kind==='enemy'&&(!target||aDist(u,target)>t.range||!activeLOS(a,u,target)))return'Choose an enemy in range';if(t.kind==='ally'&&(!ally||aDist(u,ally)>t.range||!activeLOS(a,u,ally)))return'Choose a living ally in range';
 let name=peopleById.get(id)?.name.split(' ')[0]||'Hero',arts=u.arts||1;
 if(u.class==='Pioneer'){let gain=Math.min(ally.maxHp-ally.hp,Math.round((7+u.atk*.55)*arts));ally.hp+=gain;ally.shield=Math.max(ally.shield,3+Math.floor(u.atk*.3));addTacticEffect('heal',ally.x,ally.y,{amount:gain})}
 if(u.class==='Vanguard'){target.shield=0;target.awake=true;activeHit(a,target,u.atk*2*arts,u)}
 if(u.class==='Sentinel')for(let v of activeAlive(a))if(aDist(u,v)<=2&&activeLOS(a,u,v))v.shield=Math.max(v.shield,Math.round((9+u.atk*.8)*arts));
 if(u.class==='Ranger')for(let e of a.room.enemies)if(e.hp>0&&aDist(e,target)<=1&&activeLOS(a,u,e)){e.awake=true;activeHit(a,e,u.atk*(e===target?1.35:1)*arts,u)}
 if(u.class==='Healer')for(let v of activeAlive(a))if(aDist(u,v)<=2&&activeLOS(a,u,v)){let gain=Math.min(v.maxHp-v.hp,Math.round((8+u.atk*.51)*arts));v.hp+=gain;addTacticEffect('heal',v.x,v.y,{amount:gain})}
 if(u.class==='Arcanist'){target.awake=true;activeHit(a,target,(u.atk*2.1+(u.rpgInsight||0)*.4)*arts,u)}
 u.focus-=2;u.ap--;activeLog(a,name+' uses '+t.name+'.');dirty=true;if(activeSite()?.hunt&&a.room.enemies.every(e=>e.hp<=0)){a.rooms=1;finishAdventure('victory')}return''
}
function rpgCommand(a=S.adventure){return a.command||(a.command={mode:'flow',beat:0,stances:{},orders:{}})}
function rpgStance(a,u){return rpgCommand(a).stances[u.id]||'engage'}
function rpgQueue(a,u,order){let c=rpgCommand(a),q=c.orders[u.id]||(c.orders[u.id]=[]);if(q.length>=3)return'Order queue is full (3). Clear orders to replace them.';q.push(order);dirty=true;return''}
function rpgPath(a,u,goal,range=0,los=false){let queue=[[u.x,u.y]],seen=new Map([[aKey(u.x,u.y),null]]),end=null;
 for(let i=0;i<queue.length;i++){let [x,y]=queue[i],p={x,y};if(aDist(p,goal)<=range&&(!los||activeLOS(a,p,goal))){end=aKey(x,y);break}for(let [dx,dy] of ADIR){let xx=x+dx,yy=y+dy,k=aKey(xx,yy);if(!aValid(xx,yy)||seen.has(k)||!activeWalkable(a,xx,yy,u.id))continue;seen.set(k,aKey(x,y));queue.push([xx,yy])}}
 if(end===null)return null;let path=[];while(seen.get(end)!==null){path.unshift(aPoint(end));end=seen.get(end)}return path}
function rpgApproach(a,u,target,range=0,los=false){let path=rpgPath(a,u,target,range,los);if(!path?.length)return false;let [x,y]=path[Math.min(u.move,path.length)-1];return !activeMove(u.id,x,y)}
function rpgExecute(a,u,o){
 let end=(err)=>({done:true,error:err||''}),stay={done:false,error:''};
 if(o.kind==='move'){if(u.x===o.x&&u.y===o.y)return end();if(!rpgApproach(a,u,o))return end('Path blocked');return u.x===o.x&&u.y===o.y?end():stay}
 if(o.kind==='interact'||o.kind==='lock'){let v=a.room[o.key];if(!v)return end('Location no longer available');if(aDist(u,v)>1)return rpgApproach(a,u,v,1)?stay:end('Path blocked');return end(o.kind==='lock'?rpgLock(u.id,o.choice):activeInteract(u.id,o.key,o.choice))}
 let target=o.target==='enemy'?activeEnemy(a,o.id):o.target==='ally'?a.room.units.find(v=>v.id===o.id):u;
 if(!target)return end('Target is gone');let cl=ACTIVE_CLASSES[u.class],t=RPG_TECH[u.class],range=o.kind==='technique'?t.range:o.kind==='skill'?(['Sentinel','Vanguard'].includes(u.class)?0:cl.skillRange):u.range;
 if(aDist(u,target)>range||!activeLOS(a,u,target))return rpgApproach(a,u,target,range,true)?stay:end('Target unreachable');
 return end(o.kind==='technique'?rpgTechnique(u.id,target.x,target.y):activeAttack(u.id,target.x,target.y,o.kind==='skill'))
}
function rpgAI(a,u){let stance=rpgStance(a,u);if(stance==='hold')return false;let before=u.ap,foes=a.room.enemies.filter(e=>e.hp>0&&activeVisible(a,e.x,e.y)),cl=ACTIVE_CLASSES[u.class],can=(v,range)=>aDist(u,v)<=range&&activeLOS(a,u,v);
 let wounded=a.room.units.filter(v=>v.hp<v.maxHp*.55&&(v.hp>0||u.class==='Healer')&&can(v,cl.skillRange)).sort((v,w)=>v.hp/v.maxHp-w.hp/w.maxHp)[0];
 if(u.focus&&wounded&&['Pioneer','Healer'].includes(u.class))activeAttack(u.id,wounded.x,wounded.y,true);
 if(S.adventure!==a||u.ap<before)return true;
 let target=foes.filter(e=>can(e,u.range)).sort((v,w)=>v.hp-w.hp)[0],special=foes.filter(e=>can(e,cl.skillRange)).sort((v,w)=>v.hp-w.hp)[0];
 if(u.focus&&u.class==='Sentinel'&&foes.some(e=>can(e,2))&&activeAlive(a).some(v=>can(v,1)&&v.shield<3))activeAttack(u.id,u.x,u.y,true);
 else if(u.focus&&special&&['Ranger','Arcanist'].includes(u.class)&&stance==='engage')activeAttack(u.id,special.x,special.y,true);
 else if(u.focus&&u.class==='Vanguard'&&foes.filter(e=>can(e,1)).length>=2)activeAttack(u.id,u.x,u.y,true);
 else if(target)activeAttack(u.id,target.x,target.y);
 if(S.adventure!==a||u.ap<before)return true;
 if(stance==='engage'&&foes.length){let goal=foes.sort((v,w)=>aDist(u,v)-aDist(u,w))[0];return rpgApproach(a,u,goal,u.range,true)}return false
}
function rpgFlowStep(){let a=S.adventure;if(!a||!journeyReady())return{pause:'The company is not at the site.'};let c=rpgCommand(a),room=a.room,visible=room.enemies.some(e=>e.hp>0&&activeVisible(a,e.x,e.y)),hasOrders=activeAlive(a).some(u=>c.orders[u.id]?.length);
 if(!visible&&!hasOrders&&c.beat===0)return{pause:'No visible enemies. Give movement or interaction orders to explore.'};
 let alive=activeAlive(a).length,charge=new Set(room.enemies.filter(e=>e.charge).map(e=>e.id)),errors=[];
 for(let u of [...activeAlive(a)]){if(S.adventure!==a||a.room!==room)break;if(!u.ap)continue;let q=c.orders[u.id];if(q?.length){let res=rpgExecute(a,u,q[0]);if(res.done)q.shift();if(res.error)errors.push(res.error)}else rpgAI(a,u)}
 if(S.adventure!==a)return{pause:'Encounter ended.'};if(a.room!==room){c.orders={};c.beat=0;return{pause:'New floor — review your party.'}}
 c.beat++;if(c.beat>=2||!activeAlive(a).some(u=>u.ap)){c.beat=0;activeEndRound()}
 if(S.adventure!==a)return{pause:'Encounter ended.'};if(activeAlive(a).length<alive){for(let u of a.room.units)if(!u.hp)delete c.orders[u.id];return{pause:'A companion has fallen. Review the battle.'}}
 if(room.enemies.some(e=>e.charge&&!charge.has(e.id)&&activeVisible(a,e.x,e.y)))return{pause:'An enemy is charging! Reposition your heroes.'};
 if(errors.length)return{pause:errors[0]};return{}
}
const RPG_LOCKS={force:'might',pick:'finesse',decipher:'insight'};
function rpgLock(id,choice){let a=S.adventure,u=activeAlive(a).find(v=>v.id===id),p=peopleById.get(id),k=RPG_LOCKS[choice];if(!a||!journeyReady()||!u||!k||!u.ap||aDist(u,a.room.side)>1||a.room.side.opened)return'Choose an adjacent unopened chest and an available hero';let site=activeSite(),dc=2+Math.floor(site.rank/2),score=rpgRank(p,k)+Math.floor((p.level-1)/5),success=score>=dc;let err=activeInteract(id,'side');if(err)return err;if(success){a.bag.coin=(a.bag.coin||0)+Math.ceil(site.rank*4);a.bag.herbs=(a.bag.herbs||0)+site.rank;activeLog(a,p.name.split(' ')[0]+' discovers a hidden compartment.')}else{activeLog(a,'The delicate mechanism jams. Only the ordinary supplies are recovered.')}return''}
const RPG_CHRONICLES=[
 {id:'woodcutter',site:'briar',title:'A promise in the pines',who:'Mara, the charcoal burner',text:'My brother left his trail marker by the old oak. Search Briarwood and bring word of the trail.',end:'The trail is safe at last. Mara asks that the recovered tithe feed the families who waited.',skill:'presence',dc:2,choices:['Keep the tithe for the village treasury','Share it with the waiting families'],normal:{coin:22},bonus:{food:28,herbs:5}},
 {id:'lantern',site:'crypt',title:'The lantern keeper',who:'Brother Aldwyn',text:'The dead will not rest while their lantern is stolen. Retrieve it from Lantern Barrow.',end:'The lantern burns again. Aldwyn wants to study its old flame before the rite.',skill:'insight',dc:3,choices:['Restore it to the chapel','Decipher the forgotten rite'],normal:{coin:40,herbs:10},bonus:{knowledge:25,herbs:12}},
 {id:'iron',site:'mine',title:'The broken pick',who:'Soren, master mason',text:'The miners fled Ironfang Delve. Clear the passage so we can recover their tools.',end:'A sealed tool chest remains. Soren offers a share if a hero can open it intact.',skill:'finesse',dc:4,choices:['Take the agreed payment','Open the craftsman’s chest'],normal:{ore:35,coin:45},bonus:{iron:16,stone:35}},
 {id:'banner',site:'keep',title:'The banner without a lord',who:'Elin, an exiled captain',text:'The Broken Keep holds the banner of my old company. Recover it from the warlord.',end:'Elin asks whether the banner belongs to the realm or to those who fought under it.',skill:'presence',dc:5,choices:['Donate it to the hall','Negotiate a veterans’ alliance'],normal:{coin:95,cloth:15},bonus:{iron:20,coin:80}},
 {id:'glass',site:'frost',title:'Letters beneath the ice',who:'Ivara, the frost scholar',text:'A vanished order left its records in Frostglass Sanctum. Bring them to the living.',end:'The records are brittle. Only careful interpretation will recover the lost formulas.',skill:'insight',dc:6,choices:['Preserve the fragments','Translate the ancient formulas'],normal:{crystal:25,knowledge:25},bonus:{knowledge:70,crystal:20}},
 {id:'crownfire',site:'dragon',title:'A hearth against the wyrm',who:'Tomas, the smith',text:'A flame from Wyrmspire could forge a blade without equal. Survive the depths first.',end:'The ember is heavy and unstable. A strong hero may draw a greater prize from it.',skill:'might',dc:7,choices:['Quench it safely','Temper the ember'],normal:{iron:45,coin:150},bonus:{crystal:35,relic:2}}
];
function rpgChronicles(s=S){return (s.rpg||(s.rpg={chronicles:{}})).chronicles}
function rpgChronicleAction(id,choice=null,pid=0){let q=RPG_CHRONICLES.find(v=>v.id===id);if(!q)return'Unknown chronicle';let records=rpgChronicles(),rec=records[id];if(!rec){if(hall().level<siteById(q.site).hall)return'Your hall has not reached this chapter';records[id]={start:activeClear(q.site),done:false};dirty=true;return''}if(rec.done)return'Already resolved';if(activeClear(q.site)<=rec.start)return'Complete the requested normal adventure after accepting';if(![0,1].includes(choice))return'Choose a dialogue response';let p=peopleById.get(pid),score=p?rpgRank(p,q.skill)+Math.floor((p.level-1)/5):0;if(choice===1&&(!p||p.quest||score<q.dc))return'Choose an available hero who meets the attribute check';reward(choice===1?q.bonus:q.normal);rec.done=true;rec.choice=choice;rec.hero=choice===1?pid:0;log(q.title+' resolved: '+q.choices[choice]+'.');dirty=true;return''}
const rpgDefaultsBase=adventureDefaults;adventureDefaults=function(s){rpgDefaultsBase(s);rpgChronicles(s);return s};
function validateRpg(s){let int=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max,obj=v=>v&&typeof v==='object'&&!Array.isArray(v);
 for(let p of s.people)if(p.rpg!==undefined){if(!obj(p.rpg)||!obj(p.rpg.alloc)||!Object.entries(p.rpg.alloc).every(([k,v])=>Object.hasOwn(RPG_ATTRIBUTES,k)&&int(v,1,10))||rpgTotal(p)>rpgBudget(p))return false}
 if(s.rpg!==undefined){if(!obj(s.rpg)||!obj(s.rpg.chronicles))return false;for(let [k,v] of Object.entries(s.rpg.chronicles))if(!RPG_CHRONICLES.some(q=>q.id===k)||!obj(v)||!int(v.start,0,1e9)||typeof v.done!=='boolean'||(v.done&&(!int(v.choice,0,1)||!int(v.hero,0,1e9))))return false}
 let a=s.adventure;if(!a)return true;for(let u of a.room.units)if((u.rpgArmor!==undefined&&!int(u.rpgArmor,0,3))||(u.rpgPrecision!==undefined&&!int(u.rpgPrecision,0,3))||(u.rpgInsight!==undefined&&!int(u.rpgInsight,0,10))||(u.rpgTechnique!==undefined&&typeof u.rpgTechnique!=='boolean'))return false;
 let c=a.command;if(c===undefined)return true;if(!obj(c)||!['flow','manual'].includes(c.mode)||!int(c.beat,0,1)||!obj(c.stances)||!obj(c.orders))return false;let ids=a.room.units.map(u=>String(u.id));
 if(!Object.entries(c.stances).every(([k,v])=>ids.includes(k)&&RPG_STANCES.includes(v)))return false;
 return Object.entries(c.orders).every(([k,q])=>ids.includes(k)&&Array.isArray(q)&&q.length<=3&&q.every(o=>obj(o)&&(o.kind==='move'?aValid(o.x,o.y):['interact','lock'].includes(o.kind)?['side','cache','exit','shrine'].includes(o.key)&&(o.kind!=='lock'||Object.hasOwn(RPG_LOCKS,o.choice)):['attack','skill','technique'].includes(o.kind)&&['enemy','ally','self'].includes(o.target)&&int(o.id,0,1e9))))
}

// A group destination is distributed among distinct nearby free tiles.
// Preflight every queue before committing, so a full queue cannot split the party.
function rpgRally(a,x,y){if(!aValid(x,y)||a.room.map[aKey(x,y)])return'Choose open ground for the company';let heroes=activeAlive(a),c=rpgCommand(a);if(heroes.some(u=>(c.orders[u.id]?.length||0)>=3))return'One or more companions already have three orders';let targets=[],seen=new Set([aKey(x,y)]),q=[[x,y]];for(let i=0;i<q.length&&targets.length<heroes.length;i++){let [xx,yy]=q[i];if(!occupant(a,xx,yy))targets.push({x:xx,y:yy});for(let [dx,dy] of ADIR){let nx=xx+dx,ny=yy+dy,k=aKey(nx,ny);if(aValid(nx,ny)&&!seen.has(k)&&!a.room.map[k]){seen.add(k);q.push([nx,ny])}}}if(targets.length<heroes.length)return'Not enough nearby free ground';let orders=[];for(let u of heroes){let options=targets.map((v,i)=>({v,i,path:rpgPath(a,u,v)})).filter(o=>o.path!==null).sort((a,b)=>a.path.length-b.path.length);if(!options.length)return'A companion has no path to the rally point';let best=options[0];orders.push([u,best.v]);targets.splice(best.i,1)}for(let [u,v] of orders)rpgQueue(a,u,{kind:'move',...v});return''}
