'use strict';
// Hearth & Hollow: Elder Realms art pack. All atlas paintings are original.
// Sprites are cropped from shared compressed atlases, not fetched individually.
// The renderer retains the procedural artwork while assets load or if unavailable.
const ELDER={atlases:{},ready:0,failed:[],manifest:window.ELDER_ATLAS_DATA||{},terrainTiles:new Map()};
const elderBuildingOriginal=spriteBuilding,elderNaturalOriginal=spriteNatural,elderPersonOriginal=spritePerson,elderShipOriginal=spriteShip,elderCartOriginal=spriteVisitorCart,elderResourceOriginal=resourceMedallion,elderRoadOriginal=roadSprite;
const elderArtPersonOriginal=artPerson,elderTreeOriginal=artTree,elderRockOriginal=artRock;
function elderRegion(atlas,index){let a=ELDER.atlases[atlas],r=ELDER.manifest[atlas]?.[index];return a&&r&&r[2]>0&&r[3]>0?{a,r}:null}
function elderDraw(g,region,x,y,w,h){let {a,r}=region;g.drawImage(a,...r,x,y,w,h)}
function elderSize(region,w,h=Infinity){let r=region.r,q=Math.min(w/r[2],h/r[3]);return[r[2]*q,r[3]*q]}
function elderLoaded(){ART.sprites.clear();ART.bytes=0;ELDER.terrainTiles.clear();if(typeof tacticalMonsterCache!=='undefined')tacticalMonsterCache.clear();if(typeof clearRenderCaches==='function')clearRenderCaches();if(typeof tacticalBgKey!=='undefined'){tacticalBgKey='';tacticalBg=null}if(typeof dirty!=='undefined')dirty=true;try{if(typeof S!=='undefined'&&S&&typeof refresh==='function'){refresh(true);if(typeof elderRefreshResourceIcons==='function')elderRefreshResourceIcons()}}catch(e){console.warn('Art refresh deferred',e)}}
function elderLoad(){const names=Object.keys(ELDER.manifest);let done=0;const finish=()=>{if(++done===names.length)elderLoaded()};for(let name of names){let im=new Image();im.onload=()=>{ELDER.atlases[name]=im;ELDER.ready++;finish()};im.onerror=()=>{ELDER.failed.push(name);console.warn('Optional art atlas unavailable:',name);finish()};im.src='elder-'+name+'.webp'}}
const elderStructure={
 cottage:['buildings',0],hall:['buildings',1],lumber:['buildings',2],farm:['buildings',3],quarry:['buildings',4],sawmill:['buildings',5],smith:['buildings',6],inn:['buildings',7],watch:['buildings',8],temple:['buildings',9],castle:['buildings',10],fort:['buildings',10],cathedral:['buildings',11],university:['buildings',11],palace:['buildings',12],mage:['buildings',13],sanctum:['buildings',13],dock:['buildings',14],fishingPier:['buildings',14],harbor:['buildings',15],shipyard:['buildings',15],navalBase:['buildings',15],
 granary:['buildings2',3],market:['buildings2',4],barracks:['buildings2',5],mine:['buildings2',6],kiln:['buildings2',7],grainmill:['buildings2',8],bakery:['buildings2',9],well:['buildings2',10],armorer:['buildings2',11],apothecary:['buildings2',12],manor:['buildings2',13],gate:['buildings2',14],bastion:['buildings2',15],
 hunt:['buildings',2],library:['buildings2',13],weaver:['buildings2',12],wheatfield:['buildings',3],outpost:['buildings2',1],storehouse:['buildings2',3],treasury:['buildings2',13]
};
Object.assign(elderStructure,{hunt:['buildings3',0],herb:['buildings3',1],fish:['buildings3',2],wheatfield:['buildings3',3],library:['buildings3',4],weaver:['buildings3',5],treasury:['buildings3',6],outpost:['buildings3',7],shipyard:['buildings3',8],navalBase:['buildings3',9],storehouse:['buildings3',10],fishingPier:['buildings3',11],sanctum:['buildings3',12],university:['buildings3',13],fort:['buildings3',14],orchard:['buildings3',15],wall:['props',12],plaza:['props',14],lantern:['props',1]});
function elderBuildingChoice(b,t){
 if(b.type==='hall')return t===0?['buildings',1]:t===1?['buildings2',0]:t===2?['buildings2',1]:t===3?['buildings',10]:t===4?['buildings2',15]:['buildings',12];
 if(b.type==='cottage'&&t>=2)return ['buildings2',2];
 if(b.type==='fort'&&t>=2)return ['buildings2',15];
 return elderStructure[b.type];
}
elderStructure.infirmary=['buildings2',12];
const elderWindowTypes=new Set(['infirmary','hall','cottage','lumber','sawmill','smith','inn','watch','temple','castle','fort','cathedral','university','palace','mage','sanctum','harbor','shipyard','navalBase','barracks','kiln','grainmill','bakery','armorer','apothecary','manor','library','weaver','outpost','storehouse','treasury','hunt','bastion','lantern']);
function elderSnow(g,x,y,w,h,seed){let rng=artRand(seed);g.save();g.globalCompositeOperation='source-atop';for(let i=0;i<Math.ceil(w*h/46);i++){let xx=x+rng()*w,yy=y+rng()*h*.64;if(rng()<.48)rect(g,xx,yy,1+rng()*3,1,'#d4dfe3a5')}g.restore()}
function elderPixelTexture(c,seed){let g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height),p=d.data;let rng=artRand(seed);for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){let k=(y*c.width+x)*4;if(p[k+3]<24)continue;let n=(rng()-.5)*14+Math.sin(x*.42+y*.79)*2;let lum=(p[k]+p[k+1]+p[k+2])/3;for(let i=0;i<3;i++)p[k+i]=Math.max(0,Math.min(255,(p[k+i]-lum)*.80+lum*.91+n+(i===0?4:i===2?-2:0)))}g.putImageData(d,0,0)}
function elderFallback(s,tag){
 // Style-match remaining procedural details and exact bridge/road geometry.
 // Never alter the cached original canvas; copy once into our bounded cache.
 let k='elder/fallback/'+tag+'/'+s.res+'/'+s.c.width+'x'+s.c.height, c=artCached(k,s.c.width,s.c.height,g=>{g.drawImage(s.c,0,0);elderPixelTexture(g.canvas,hash(tag.length,s.c.width,57));g.canvas.hhLights=s.c.hhLights});
 return {...s,c};
}
spriteBuilding=function(b,season='Summer',detail=true,res=1){
 let t=buildingTier(b),d=B[b.type],choice=elderBuildingChoice(b,t),reg=choice&&elderRegion(...choice);
 // Directional bridges and roads, functional decorations, and crop/pond variants
 // retain purpose-built geometry; advanced tier silhouettes are preserved.
 if(!reg){let original=elderBuildingOriginal(b,season,detail,res);
  // Only unique geometry is styled below; avoid duplicate caches for roads/bridges.
  if(['road','bridge'].includes(b.type))return original;
  let variant=hash(b.x||0,b.y||0,b.type.length)%3;
  return elderFallback(original,b.type+'/'+t+'/'+season+'/'+variant+'/'+detail)
 }
 let n=d.size,variant=hash(b.x||0,b.y||0,b.type.length)%3,wide=Math.ceil(58*n+20),high=Math.ceil(110+61*n),ox=wide/2,oy=high-TH*n-7,k='elder/b/'+b.type+'/'+t+'/'+variant+'/'+season+'/'+res;
 let c=artCached(k,wide*res,high*res,g=>{
  g.scale(res,res);g.translate(ox,oy);g.hhLights=[];
  let target=TW*n*2*(.94+.016*Math.min(t,3)),maxH=TH*n*2+Math.min(110,24*n+10*Math.min(t,4)),[w,h]=elderSize(reg,target,maxH),bottom=TH*n*.72;
  // The shape sits inside the selected ground diamond; tall objects can rise behind it.
  if(b.type==='fire'){[w,h]=elderSize(reg,33,28);bottom=4}if(b.type==='lantern'){[w,h]=elderSize(reg,17,34);bottom=2}let isField=['farm','wheatfield','quarry'].includes(b.type),isDock=['dock','fishingPier'].includes(b.type);
  artShadow(g,0,1,w*.45,Math.min(TH*n*.67,w*.19),detail);
  if(t>=1&&!isField&&!isDock){
   // Each upgrade adds masonry foundations and a distinctive banner; footprint unchanged.
   if(t>=2){diamond(g,0,0,TW*n*.94,TH*n*.92,'#777564','#4f5144');diamond(g,0,-2,TW*n*.88,TH*n*.85,'#ada38b','#6c6859')}
   else diamond(g,0,0,TW*n*.89,TH*n*.87,'#76654b','#58533f');
  }
  elderDraw(g,reg,-w/2,bottom-h,w,h);
  if(season==='Winter')elderSnow(g,-w/2,bottom-h,w,h,hash(n,t,variant));
  if(b.type==='infirmary'){let bx=w*.29,by=bottom-h*.40;rect(g,bx-1,by-6,2,17,'#574637');rect(g,bx-7,by-6,14,12,'#303e2d');rect(g,bx-6,by-5,12,10,'#c8c8a1');rect(g,bx-1,by-4,2,8,'#52735c');rect(g,bx-4,by-1,8,2,'#52735c');}

  if(t>=1&&!isField&&!isDock&&elderWindowTypes.has(b.type)){
   let bx=w*.30,by=bottom-h*.36;let colors=['#805445','#994f3e','#5b7784','#a77e3c','#84609b','#a37b44','#bb9e66'];
   if(t>=2||b.type==='hall'){rect(g,bx-1,by-2,7+Math.min(t,3),1.5,'#b6a078');artBanner(g,bx,by,colors[Math.min(colors.length-1,t)],Math.min(1.15,.6+n*.12))}
  }
  if(elderWindowTypes.has(b.type)){
   // Locate genuinely amber pixels on the composed atlas sprite for night lighting.
   // Scan a sparse lattice only at cache creation; do not guess window positions.
   try{let d=g.getImageData(0,0,g.canvas.width,g.canvas.height),a=d.data,L=[];for(let yy=2;yy<d.height-2;yy+=Math.ceil(3*res))for(let xx=2;xx<d.width-2;xx+=Math.ceil(3*res)){let i=(yy*d.width+xx)*4,R=a[i],G=a[i+1],B1=a[i+2];if(a[i+3]>220&&R>184&&G>112&&G<R*.92&&B1<G*.68&&R>G+29){let p={x:xx/res,y:yy/res};if(!L.some(q=>Math.hypot(q.x-p.x,q.y-p.y)<10))L.push(p)}}g.canvas.hhLights=L.slice(0,12)}catch(e){g.canvas.hhLights=[]}
  }
 });
 return {c,ox,oy,res}
};
const elderRoleIndex={Laborer:0,Woodsman:2,Farmer:3,Mason:4,Hunter:5,Herbalist:6,Fisher:7,Carpenter:2,Miner:4,Merchant:9,Stonemason:4,Smith:8,Weaver:9,Scholar:10,Alchemist:11,Sage:10,Warrior:12,Guard:13,Scout:5,Archer:5,Cleric:14,Mage:15,Knight:13,Paladin:14,Archmage:15,Champion:12,Miller:3,Baker:1,Armorer:8};
function elderRole(p){return p.role==='Laborer'?(p.id%2?0:1):(elderRoleIndex[p.role]??0)}
function elderPersonPaint(g,p,frame,dir,detail){let reg=elderRegion('people',elderRole(p));if(!reg)return elderArtPersonOriginal(g,p,frame,dir,detail);
 let stage=Math.floor((p.level-1)/20),height=23+Math.min(3,stage)*.45,[w,h]=elderSize(reg,24,height),walking=frame===1,working=frame===3,bob=walking?1.3:0;
 artShadow(g,0,0,Math.max(4,w*.32),2.4,detail);
 g.save();g.scale(dir<0?-1:1,1);g.translate(0,-bob);if(working)g.rotate(.075);
 // Slight offset of lower body during the second walking frame.
 if(walking){let top=Math.floor(reg.r[3]*.78),{a,r}=reg;g.drawImage(a,r[0],r[1],r[2],top,-w/2,-h,w,h*.78);g.drawImage(a,r[0],r[1]+top,r[2],r[3]-top,-w/2+1,-h*.22,w,h*.22)}else elderDraw(g,reg,-w/2,-h,w,h);
 g.restore();
 if(stage>=2||p.gear>=10){let col=stage>=4?'#dbbb73':'#b0aba0';rect(g,-2,-9-bob,4,1,col)}
}
artPerson=elderPersonPaint;
spritePerson=function(p,frame,dir,detail,res=1){if(!elderRegion('people',elderRole(p)))return elderPersonOriginal(p,frame,dir,detail,res);let ox=19,oy=38,stage=Math.min(4,Math.floor((p.level-1)/20)),gear=Number((p.gear||0)>=10),k='elder/p/'+p.role+'/'+elderRole(p)+'/'+stage+'/'+gear+'/'+frame+'/'+dir+'/'+Number(detail)+'/'+res;
 let c=artCached(k,38*res,43*res,g=>{g.scale(res,res);g.translate(ox,oy);elderPersonPaint(g,p,frame,dir,detail)});return{c,ox,oy,res}
};
function elderNaturalRegion(kind,season,v){return elderRegion('nature',kind==='rock'?(v%2?4:5):season==='Winter'?(kind==='pine'?8:7):season==='Autumn'&&kind!=='pine'?6:kind==='pine'?2+v%2:v%2)}
function elderPaintNature(g,x,y,v,kind,season,detail){let reg=elderNaturalRegion(kind,season,v);if(!reg)return kind==='rock'?elderRockOriginal(g,x,y,v,detail,season):elderTreeOriginal(g,x,y,v,kind,season,detail);
 let rock=kind==='rock',maxW=rock?28+v%7:kind==='pine'?28+v%8:36+v%11,maxH=rock?16+v%5:kind==='pine'?55+v%12:48+v%12,[w,h]=elderSize(reg,maxW,maxH),bottom=rock?4:2;
 artShadow(g,x,y,Math.min(w*.43,24),rock?4:6,detail);g.save();g.translate(x,y);if(v%4>=2)g.scale(-1,1);elderDraw(g,reg,-w/2,bottom-h,w,h);if(rock&&season==='Winter')elderSnow(g,-w/2,bottom-h,w,h,v);g.restore();
}
artTree=(g,x,y,v,kind,season,detail)=>elderPaintNature(g,x,y,v,kind,season,detail);
artRock=(g,x,y,v,detail=true,season='Summer')=>elderPaintNature(g,x,y,v,'rock',season,detail);
spriteNatural=function(o,season,detail,res=1){if(!elderNaturalRegion(o.kind,season,o.v))return elderNaturalOriginal(o,season,detail,res);let v=o.v%12,ox=32,oy=78,k='elder/n/'+o.kind+'/'+v+'/'+season+'/'+Number(detail)+'/'+res,c=artCached(k,64*res,88*res,g=>{g.scale(res,res);g.translate(ox,oy);elderPaintNature(g,0,0,v,o.kind,season,detail)});return{c,ox,oy,res}};
spriteShip=function(ship,dir=1,detail=true,res=1){
 let tier=SHIPS[ship.type].tier,reg=elderRegion('nature',[11,12,13,13,14,15][tier-1]);if(!reg||ship.ready>S.elapsed)return elderShipOriginal(ship,dir,detail,res);
 let w0=34+tier*10,ox=55,oy=88,k='elder/ship/'+tier+'/'+dir+'/'+res,c=artCached(k,110*res,104*res,g=>{g.scale(res,res);g.translate(ox,oy);let[w,h]=elderSize(reg,w0,20+tier*10);artEllipse(g,0,2,w*.42,6,'#142f3b66');g.scale(dir,1);elderDraw(g,reg,-w/2,6-h,w,h)});return{c,ox,oy,res}
};
spriteVisitorCart=function(detail,res=1){let reg=elderRegion('nature',10);if(!reg)return elderCartOriginal(detail,res);let c=artCached('elder/cart/'+res,84*res,74*res,g=>{g.scale(res,res);g.translate(42,57);let[w,h]=elderSize(reg,54,42);artShadow(g,0,0,w*.45,5,detail);elderDraw(g,reg,-w/2,5-h,w,h)});return{c,ox:42,oy:57,res}};
const elderResourceIndex={wood:0,stone:1,food:2,grain:2,coin:3,herbs:4,ore:5,planks:6,brick:7,iron:8,cloth:9,crystal:10,relic:11,knowledge:12,bread:13,flour:14,arms:15};
resourceMedallion=function(k){let reg=elderRegion('resources',elderResourceIndex[k]);if(!reg)return elderResourceOriginal(k);let{c,g}=artSurface(64,64);c.className='resourceArt';c.setAttribute('aria-hidden','true');let[w,h]=elderSize(reg,60,60);elderDraw(g,reg,(64-w)/2,(64-h)/2,w,h);return c};
function elderPortrait(p,large=false){let c=document.createElement('canvas');c.className=large?'elderProfileArt':'personSprite elderPortrait';c.width=large?240:72;c.height=large?240:72;let g=c.getContext('2d');g.imageSmoothingEnabled=false;let reg=elderRegion('portraits',elderRole(p));if(reg){let [w,h]=elderSize(reg,c.width,c.height);elderDraw(g,reg,(c.width-w)/2,(c.height-h)/2,w,h)}else{let s=spritePerson(p,0,1,true,2),[w,h]=elderSize({r:[0,0,s.c.width,s.c.height]},c.width,c.height);g.drawImage(s.c,(c.width-w)/2,(c.height-h)/2,w,h)}c.setAttribute('aria-label',p.role+' illustration');return c}
// Textured terrain is sampled from atlas pixels and projected into each actual
// 2:1 world tile. Existing land/water boundaries, roads and placement math are unchanged.
const elderTerrainOriginal=terrainTile,elderTerrainColorOriginal=terrainColor;
terrainColor=function(t,x,y,season){let col=elderTerrainColorOriginal(t,x,y,season);return mixColor(col,t==='water'?'#263f40':season==='Winter'?'#a4a6a0':'#4f5135',t==='water'?.25:.26)};
function elderTerrainIndex(t,x,y,season){
 if(t==='water')return waterKind(x,y)>=3?8:9;
 if(season==='Winter')return 4;
 if(t==='rock')return 7;
 if(t==='forest'||t==='pine')return 1;
 if(season==='Autumn')return 3;
 if(t==='flowers')return 2;
 return 0;
}
terrainTile=function(g,x,y,wx,wy,t,season,detail){
 let n=elderTerrainIndex(t,wx,wy,season),reg=elderRegion('terrain',n);
 if(!reg||!detail)return elderTerrainOriginal(g,x,y,wx,wy,t,season,detail);
 // The old shore treatment defines the precise tile boundaries.
 elderTerrainOriginal(g,x,y,wx,wy,t,season,false);
 let water=t==='water',m=1.008,rx=TW*m,ry=TH*m,r=reg.r,sz=Math.min(82,r[2]-4,r[3]-4);
 let sx=r[0]+2+((wx*43+wy*11)%Math.max(1,r[2]-sz-4)+Math.max(1,r[2]-sz-4))%Math.max(1,r[2]-sz-4),sy=r[1]+2+((wy*39+wx*13)%Math.max(1,r[3]-sz-4)+Math.max(1,r[3]-sz-4))%Math.max(1,r[3]-sz-4);
 g.save();g.globalAlpha=water?.86:.69+.1*Math.sin(wx*.19)*Math.cos(wy*.24);g.translate(x,y-ry);g.transform(rx,ry,-rx,ry,0,0);g.drawImage(reg.a,sx,sy,sz,sz,0,0,1,1);g.restore();
 if(water){
  const corners=isoQuad(x,y,TW,TH),sides=[[-1,0],[0,-1],[1,0],[0,1]],shore=season==='Winter'?'#c8cec0':'#998b6b',rng=artRand(hash(wx,wy,51));
  for(let i=0;i<4;i++){let [dx,dy]=sides[i];if(terrain(wx+dx,wy+dy)==='water')continue;let a=corners[i],b=corners[(i+1)%4],pa=pt(a,[x,y],.16),pb=pt(b,[x,y],.16);poly(g,[a,b,pb,pa],shore);line(g,pa,pb,'#9eb8a2b3',.75);for(let j=1;j<5;j++){let q=pt(a,b,j/5);rect(g,q[0],q[1],1+rng()*2,1,'#d2bd8e82')}}
 }
 if(t==='flowers'){let rnd=artRand(hash(wx,wy,81));for(let i=0;i<4;i++){let xx=x+(rnd()-.5)*28,yy=y+(rnd()-.5)*13;rect(g,xx,yy,1.4,1.2,['#d9c09a','#9c708b','#c8ad70','#f0d9bc'][i])}}
};
roadSprite=function(b,season,detail,res){let s=elderRoadOriginal(b,season,detail,res),reg=elderRegion('terrain',6);if(!reg||!detail)return s;let mask=roadNeighbours(b),key='elder/road/'+mask+'/'+season+'/'+res,c=artCached(key,s.c.width,s.c.height,g=>{g.drawImage(s.c,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=season==='Winter'?.38:.76;elderDraw(g,reg,0,0,g.canvas.width,g.canvas.height);g.globalAlpha=1;g.globalCompositeOperation='source-over'});return{...s,c}};
// Tactical terrain uses the same material artwork while preserving obstacle geometry,
// fog-of-war, threat highlights and every tactical grid interaction.
const elderTacTileOriginal=tacTile;
tacTile=function(g,x,y,size,theme,v,wall){
 elderTacTileOriginal(g,x,y,size,theme,v,wall);if(wall)return;
 let i=({forest:10,crypt:14,cavern:7,keep:6,frost:4,ember:12,marsh:15,dune:13,astral:14})[theme]??14,reg=elderRegion('terrain',i);if(!reg)return;
 let r=reg.r,n=Math.min(80,r[2]-2,r[3]-2),rng=artRand(v);g.save();g.globalAlpha=.54;g.drawImage(reg.a,r[0]+Math.floor(rng()*(r[2]-n)),r[1]+Math.floor(rng()*(r[3]-n)),n,n,x+.5,y+.5,size-1,size-1);g.restore()
};
const elderMonsterOriginal=monsterSprite;
const elderMonsters={wolf:0,alpha:1,bandit:2,skeleton:3,wisp:4,warden:5,goblin:6,archer:7,golem:8,brute:9,warlord:10,frostlord:11,wyrm:12,emberwyrm:12,hexer:13,witch:13,deathking:14,sovereign:14,ironlord:15,stormlord:11};
monsterSprite=function(type,face=1){let region=elderRegion('monsters',elderMonsters[type]);if(!region)return elderMonsterOriginal(type,face);let k='elder/'+type+'/'+face;if(tacticalMonsterCache.has(k))return tacticalMonsterCache.get(k);let {c,g}=artSurface(98,98),boss=MONSTERS[type].boss;let[w,h]=elderSize(region,boss?91:80,boss?75:68);g.translate(49,74);g.scale(face,1);artEllipse(g,0,0,w*.4,5,'#11181170');elderDraw(g,region,-w/2,2-h,w,h);tacticalMonsterCache.set(k,c);return c};
function elderItemIndex(i){if(Number.isInteger(i.artIndex))return i.artIndex;let ix=ITEM_TYPES.findIndex(t=>i.name?.includes(t[1]));return ix>=0?ix:({weapon:0,tool:3,charm:6}[i.slot]??0)}
function elderGearCanvas(i){let reg=elderRegion('gear',elderItemIndex(i)),{c,g}=artSurface(76,76);c.className='elderGearIcon';let cs=['#9d9b8b','#7ca87b','#7f9dd1','#b68ad9','#d8a44f','#eb9563'];g.fillStyle='#28251f';g.fillRect(0,0,76,76);if(reg){let[w,h]=elderSize(reg,68,68);elderDraw(g,reg,(76-w)/2,(76-h)/2,w,h)}else{g.font='34px Georgia';g.textAlign='center';g.fillStyle='#d1bd91';g.fillText(({weapon:'⚔',tool:'⚒',charm:'◈'})[i.slot]||'◈',38,48)}g.strokeStyle=cs[i.rarity]||cs[0];g.lineWidth=2;g.strokeRect(1,1,74,74);return c}
function elderRefreshResourceIcons(){for(let m of document.querySelectorAll('#resources .resourceArt')){let k=m.parentElement.querySelector('[data-resource]')?.dataset.resource;if(k)m.replaceWith(resourceMedallion(k))}}

function elderGearMount(i){return '<span class="gearMount" data-art-index="'+elderItemIndex(i)+'" data-rarity="'+i.rarity+'" data-slot="'+i.slot+'"></span>'}
function elderMountGear(root){for(let m of root.querySelectorAll('.gearMount'))m.replaceWith(elderGearCanvas({artIndex:Number(m.dataset.artIndex),rarity:Number(m.dataset.rarity),slot:m.dataset.slot}))}
function elderMountPortraits(root){for(let m of root.querySelectorAll('.personMount')){let p=peopleById.get(Number(m.dataset.person));if(p)m.replaceWith(elderPortrait(p,m.dataset.large==='yes'))}}
// Purpose-made landmark and ruin artwork. World coordinates, discovery flags,
// raid levels, click targets and rewards are still handled by the original engine.
const elderLandmarkOriginal=landmarkSprite,elderRaidOriginal=spriteRaidSite,elderCargoOriginal=cargoSprite,elderDrawFireOriginal=drawFire;
function elderPropSprite(index,tag,res,w0,h0,season='Summer',flip=false){
 let region=elderRegion('props',index);if(!region)return null;let ox=Math.ceil(w0/2+10),oy=Math.ceil(h0+7),c=artCached('elder/prop/'+tag+'/'+index+'/'+season+'/'+res+'/'+flip,ox*2*res,(oy+13)*res,g=>{g.scale(res,res);g.translate(ox,oy);let[w,h]=elderSize(region,w0,h0);artShadow(g,0,0,w*.4,4,true);if(flip)g.scale(-1,1);elderDraw(g,region,-w/2,5-h,w,h);if(season==='Winter')elderSnow(g,-w/2,5-h,w,h,index+11)});return{c,ox,oy,res}
}
landmarkSprite=function(site,detail=true,res=1){let kind=SITE_BY_ID[site.id].kind,index=({grove:4,stone:2,camp:5,astral:3,chapel:7,keep:8,barrow:6})[kind]??6;return elderPropSprite(index,'landmark-'+kind,res,55,74)||elderLandmarkOriginal(site,detail,res)};
spriteRaidSite=function(idx,season,detail,res=1){let indices=[9,10,9,6,7,11,8,8,9,8,3,8];return elderPropSprite(indices[idx]??8,'raid-'+idx,res,48+Math.min(16,idx*1.5),43+Math.min(28,idx*2),season)||elderRaidOriginal(idx,season,detail,res)};
elderStructure.fire=['props',0];
drawFire=function(g,x,y,t,detail){if(!elderRegion('props',0))return elderDrawFireOriginal(g,x,y,t,detail);if(!detail)return;let f=(t*.001)%1;for(let i=0;i<3;i++){let q=(f+i*.31)%1;rect(g,x+(i-1)*3+q*3,y-10-q*16,1,1,'rgba(244,188,103,'+(1-q)*.9+')')}};
cargoSprite=function(kind,dir=1,detail=true,res=1,driver=null){let region=elderRegion('props',15);if(!region)return elderCargoOriginal(kind,dir,detail,res,driver);let ox=34,oy=47,k='elder/cargo/'+kind+'/'+dir+'/'+(driver?elderRole(driver):'none')+'/'+res,c=artCached(k,68*res,58*res,g=>{g.scale(res,res);g.translate(ox,oy);let[w,h]=elderSize(region,48,34);artShadow(g,0,0,w*.42,5,detail);g.save();g.scale(dir,1);elderDraw(g,region,-w/2,5-h,w,h);g.restore();if(driver||kind==='trade'){g.save();g.translate(dir*18,1);g.scale(.84,.84);elderPersonPaint(g,driver||{id:3,role:'Merchant',level:1,gear:0},1,dir,detail);g.restore()}});return{c,ox,oy,res}};
