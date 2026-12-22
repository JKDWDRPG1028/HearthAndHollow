'use strict';
// Six original terrain palettes, illustrated tactical props and monster sprites.
// Work is cached per room, and canvas resolution follows its real displayed size.
const TACT_THEMES={
 forest:{floor:'#526545',light:'#727e52',dark:'#354631',wall:'#344835',edge:'#9eaf72',floor2:'#61754d'},
 crypt:{floor:'#4e5552',light:'#73786b',dark:'#313d3b',wall:'#59635e',edge:'#b5a77e',floor2:'#5b625c'},
 cavern:{floor:'#453d43',light:'#69606c',dark:'#302b35',wall:'#5f535c',edge:'#a9b6ce',floor2:'#514950'},
 keep:{floor:'#6a6554',light:'#8a846f',dark:'#3d443b',wall:'#706d60',edge:'#c2af86',floor2:'#78715e'},
 frost:{floor:'#718b94',light:'#a9c0c3',dark:'#455d68',wall:'#839da6',edge:'#d0e2dc',floor2:'#809da2'},
 ember:{floor:'#574039',light:'#80604a',dark:'#331e20',wall:'#6b4537',edge:'#d99754',floor2:'#65493e'},
 marsh:{floor:'#43594d',light:'#6e8063',dark:'#30433d',wall:'#354c42',edge:'#9da878',floor2:'#536855'},
 dune:{floor:'#8e7956',light:'#b5a27a',dark:'#6e5943',wall:'#9f8e71',edge:'#d6c69a',floor2:'#a18b65'},
 astral:{floor:'#41405b',light:'#777597',dark:'#28283f',wall:'#655d83',edge:'#c5aedf',floor2:'#514b69'}
};
let tacticalBg=null,tacticalBgKey='',tacticalMonsterCache=new Map();
function tacTile(g,x,y,size,theme,v,wall){
 let p=TACT_THEMES[theme],rng=artRand(v),s=size;g.fillStyle=mixColor(p.floor,rng()<.45?p.dark:p.light,.12+rng()*.17);g.fillRect(x,y,s+1,s+1);
 if(['crypt','keep','frost','dune','astral'].includes(theme)){for(let j=0;j<4;j++)for(let i=0;i<3;i++){let xx=x+i*s/3+(j%2)*s/6,yy=y+j*s/4;let bw=Math.min(s/3-1,x+s-xx);g.fillStyle=mixColor(p.floor,rng()<.5?p.light:p.dark,.10+rng()*.17);g.fillRect(xx,yy,bw,s/4-1);g.fillStyle=p.light+'36';g.fillRect(xx+.5,yy+.7,Math.max(0,bw-1.5),.75);g.fillStyle=p.dark+'5b';g.fillRect(xx+.5,yy+s/4-2.2,Math.max(0,bw-1.5),.8);if(rng()<.15){line(g,[xx+bw*.3,yy+1],[xx+bw*.45,yy+s*.1],p.dark,.6);line(g,[xx+bw*.45,yy+s*.1],[xx+bw*.38,yy+s*.2],p.dark,.6)}}}else{
  for(let i=0;i<65;i++){let xx=x+rng()*s,yy=y+rng()*s;g.fillStyle=mixColor(p.floor,rng()<.45?p.light:p.dark,.2+rng()*.25);g.fillRect(xx,yy,1+rng()*3,1+rng()*2)}
  if(theme==='ember'&&v%5===0){g.strokeStyle='#aa5737';g.lineWidth=1.2;g.beginPath();g.moveTo(x+s*.1,y+s*.8);g.lineTo(x+s*.38,y+s*.65);g.lineTo(x+s*.4,y+s*.35);g.lineTo(x+s*.7,y+s*.1);g.stroke()}
  if(['forest','marsh'].includes(theme)){for(let j=0;j<6;j++){let xx=x+s*(.12+rng()*.75),yy=y+s*(.14+rng()*.7);line(g,[xx,yy],[xx-1.5,yy-3.5],'#809569',.7);line(g,[xx,yy],[xx+2,yy-2.8],'#42593a',.9)}if(v%7===0){artEllipse(g,x+s*.68,y+s*.72,s*.10,s*.05,'#263a2b73');artEllipse(g,x+s*.65,y+s*.67,s*.08,s*.075,'#8b9580');artEllipse(g,x+s*.72,y+s*.72,s*.055,s*.055,'#a8b096')}}if(['forest','marsh'].includes(theme)&&v%5===0){for(let j=0;j<5;j++){let xx=x+s*(.15+rng()*.7),yy=y+s*(.15+rng()*.7);line(g,[xx,yy],[xx-1,yy-4],'#829367',.7);rect(g,xx-1,yy-4,2,2,['#e2c583','#c4aaa1','#c3cb9a'][v%3])}}
 }
 if(!wall){g.strokeStyle='#17252033';g.lineWidth=.75;g.strokeRect(x+.5,y+.5,s-1,s-1);return}
 // Solid terrain has depth/shadow distinct from movable floor.
 g.fillStyle='#101b2080';g.fillRect(x+2,y+4,s-2,s-1);
 if(['forest','marsh'].includes(theme)){
  g.save();g.translate(x+s*.5,y+s*.82);g.scale(s/49,s/49);artTree(g,0,0,v%1000,v%3===0?'pine':'forest','Summer',true);g.restore();
  if(v%3===0){g.save();g.translate(x+s*.81,y+s*.85);g.scale(s/95,s/95);artRock(g,0,0,v,true,'Summer');g.restore()}
 }else if(['cavern','ember','frost','astral'].includes(theme)){
  let face=[[x+s*.07,y+s*.72],[x+s*.17,y+s*.22],[x+s*.47,y+s*.08],[x+s*.83,y+s*.19],[x+s*.94,y+s*.64],[x+s*.73,y+s*.89],[x+s*.31,y+s*.91]];
  poly(g,face,p.wall,p.dark,1.2);poly(g,[face[0],face[1],face[2],[x+s*.44,y+s*.55],face[6]],mixColor(p.wall,p.light,.35));poly(g,[face[2],face[3],face[4],face[5],[x+s*.44,y+s*.55]],mixColor(p.wall,p.dark,.35));
  for(let j=0;j<4;j++){let xx=x+s*(.23+rng()*.5),yy=y+s*(.35+rng()*.4);line(g,[xx,yy],[xx+s*.06,yy-s*.09],p.light,.9)}
  if(v%4===0){let col=theme==='ember'?'#d58b60':theme==='frost'?'#c3e4e6':'#ac9fc9';for(let j=0;j<3;j++){let xx=x+s*(.27+j*.18),yy=y+s*.76,h=s*(.25+rng()*.23);poly(g,[[xx-s*.08,yy],[xx-s*.06,yy-h*.65],[xx,yy-h],[xx+s*.08,yy-h*.55],[xx+s*.07,yy]],col,p.dark,.65);line(g,[xx,yy-h],[xx,yy],'#ece1df80',1)}}
 }else{
  let w=s*.88,h=s*.67,xx=x+s*.06,yy=y+s*.1;
  g.fillStyle=p.dark;g.fillRect(xx,yy+h*.6,w,h*.5);g.fillStyle=p.wall;g.fillRect(xx,yy,w,h*.73);
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){let bx=xx+i*w/3+(j%2)*w/6,by=yy+j*h*.24;if(bx>xx+w-2)continue;g.fillStyle=mixColor(p.wall,rng()<.5?p.light:p.dark,.15+rng()*.2);g.fillRect(bx,by,Math.min(w/3-1,xx+w-bx),h*.24-1)}
  g.fillStyle=p.light;g.fillRect(xx,yy,w,2);g.fillStyle='#1f28234f';g.fillRect(xx,yy+h*.77,w,3);
  if(v%4===0){let q=x+s*.48;rect(g,q-1,y+s*.18,3,s*.3,'#aa8660');artEllipse(g,q,y+s*.15,s*.12,s*.09,'#d5a36055');poly(g,[[q-4,y+s*.22],[q-2,y+s*.03],[q+2,y+s*.09],[q+4,y+s*.23]],'#e9b875')}
 }
}
function tacticalTerrain(a){
 let site=siteById(a.site),key=site.theme+':'+a.seed+':'+a.floor+':'+a.room.map.join('');if(tacticalBgKey===key&&tacticalBg)return tacticalBg;
 let tile=56,{c,g}=artSurface(AW*tile,AH*tile);g.imageSmoothingEnabled=false;
 // Start with all floor tiles so raised scenery does not get overwritten.
 for(let y=0;y<AH;y++)for(let x=0;x<AW;x++)tacTile(g,x*tile,y*tile,tile,site.theme,hash(x,y,a.seed+a.floor),false);
 for(let y=0;y<AH;y++)for(let x=0;x<AW;x++)if(a.room.map[aKey(x,y)])tacTile(g,x*tile,y*tile,tile,site.theme,hash(x,y,a.seed+a.floor),true);
 if(site.theme!=='forest'&&site.theme!=='marsh'){
  let cool=['cavern','frost','astral'].includes(site.theme);g.save();g.globalCompositeOperation='screen';
  for(let y=1;y<AH-1;y++)for(let x=1;x<AW-1;x++)if(a.room.map[aKey(x,y)]&&hash(x,y,a.seed+a.floor)%4===0){let px=(x+.48)*tile,py=(y+.4)*tile,rad=tile*1.06,grad=g.createRadialGradient(px,py,2,px,py,rad);grad.addColorStop(0,cool?'rgba(151,185,224,0.25)':'rgba(245,183,92,0.26)');grad.addColorStop(.45,cool?'rgba(110,152,206,0.12)':'rgba(220,152,67,0.12)');grad.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=grad;g.fillRect(px-rad,py-rad,rad*2,rad*2)}g.restore()
 }
 tacticalBg=c;tacticalBgKey=key;return c;
}
function tacChest(g,x,y,s,isObjective,opened){
 g.save();g.translate(x,y);g.scale(s/50,s/50);artEllipse(g,0,5,16,6,'#17242066');
 if(opened){artBlock(g,0,3,13,7,6,'wood',true,9);poly(g,[[-12,-3],[-12,-15],[10,-18],[12,-6]],'#6c4d30','#3b3529',1.2);rect(g,-8,-8,16,4,'#382d23')}
 else{artBlock(g,0,4,13,7,10,'wood',true,11);poly(g,[[-13,-6],[0,-13],[13,-6],[13,-2],[0,4],[-13,-2]],isObjective?'#c6a568':'#9d774c','#624a30',1);line(g,[-8,-9],[-8,1],'#d6b37c',2);line(g,[7,-9],[7,1],'#d6b37c',2);rect(g,-2,0,4,4,isObjective?'#f7d48d':'#ccbc82');if(isObjective){artEllipse(g,0,-10,19,13,'#e8c87a1b');diamond(g,0,-17,4,4,'#e6d39b')}}
 g.restore()
}
function tacShrine(g,x,y,s,used){g.save();g.translate(x,y);g.scale(s/50,s/50);artEllipse(g,0,6,16,7,'#18282777');artBlock(g,0,4,14,8,5,'stone',true,8);artBlock(g,0,-1,9,5,9,'dark',true,3);diamond(g,0,-12,7,4,used?'#7f9290':'#b5d5b1','#334b44');if(!used){artEllipse(g,0,-14,13,12,'#a4d8a527');poly(g,[[0,-27],[-6,-15],[0,-10],[6,-15]],'#bfe8bf','#759f92',.8);line(g,[0,-26],[0,-10],'#e8f1c9',1.2)}g.restore()}
function tacExit(g,x,y,s,open){g.save();g.translate(x,y);g.scale(s/50,s/50);artEllipse(g,0,4,19,10,'#14262388');artBlock(g,0,6,18,9,4,'stone',true,39);let col=open?'#85cba3':'#74675f';for(let i=0;i<3;i++)diamond(g,0,1-i*3,13-i*2,7-i*1.3,i%2?'#536c65':'#324941',col);poly(g,[[0,-16],[-5,-8],[5,-8]],col);g.restore()}
function monsterSprite(type,face=1){
 let k=type+':'+face;if(tacticalMonsterCache.has(k))return tacticalMonsterCache.get(k);
 let {c,g}=artSurface(98,98);g.scale(2,2);g.translate(24,37);g.scale(face,1);let m=MONSTERS[type],kind=m.kind,boss=m.boss;
 artEllipse(g,0,1,boss?15:12,4,'#07110b66');
 if(kind==='wolf'){
  let fur=type==='alpha'?'#846952':'#888b7b',dark='#47483f';poly(g,[[-15,0],[-14,-12],[-5,-17],[6,-13],[11,-5],[5,-1],[-6,-3]],fur,dark,.8);
  for(let i=0;i<4;i++){let x=-12+i*7;rect(g,x,-4,3,7,dark);rect(g,x-1,2,5,1,'#3b3c35')}
  poly(g,[[5,-13],[8,-22],[11,-17],[16,-20],[16,-11],[20,-7],[16,-4],[9,-6]],fur,dark,.8);line(g,[-15,-10],[-20,-18],dark,3);rect(g,13,-14,2,1,boss?'#f3ac71':'#e6d9a2');poly(g,[[9,-10],[17,-9],[17,-6],[11,-5]],'#b0a18a');rect(g,18,-8,2,2,'#292e2a');if(boss)line(g,[-9,-13],[1,-17],'#bd9d75',2);
 }else if(kind==='wisp'){
  artEllipse(g,0,-15,13,16,'#619dc033');poly(g,[[-9,-4],[-12,-16],[-8,-24],[0,-30],[9,-25],[13,-15],[6,-4],[0,2],[-2,-7]],'#8dbeb8','#4c787d',1);poly(g,[[-4,-16],[0,-26],[6,-16],[5,-8],[-2,-5]],'#c0d9c3');rect(g,-4,-19,2,2,'#314b4d');rect(g,4,-19,2,2,'#314b4d');
 }else if(kind==='golem'){
  let core=['frostlord','stormlord'].includes(type)?'#93b9c6':type==='brute'?'#84716a':'#92938a',shadow='#494f4b';for(let side of [-1,1]){poly(g,[[side*3,-9],[side*11,-7],[side*12,2],[side*3,3]],shadow,'#333d37');poly(g,[[side*7,-21],[side*16,-18],[side*19,-8],[side*11,-5],[side*5,-14]],core,shadow,1)}
  poly(g,[[-10,-8],[-12,-20],[-5,-27],[7,-26],[12,-19],[10,-7],[0,-4]],core,shadow,1);poly(g,[[-6,-28],[-6,-35],[5,-36],[10,-30],[6,-22],[-4,-22]],mixColor(core,'#d4d5bb',.25),shadow,.8);rect(g,-2,-30,2,1,'#f0c87a');rect(g,5,-30,2,1,'#f0c87a');diamond(g,0,-15,4,5,type==='frostlord'?'#bfe7eb':'#d2a46a',shadow);line(g,[-9,-19],[-5,-12],shadow,1);line(g,[8,-19],[6,-10],shadow,1);
 }else if(kind==='wyrm'){
  poly(g,[[-14,-11],[-22,-30],[-10,-23],[0,-31],[7,-11]],'#a36d50','#523932',.9);poly(g,[[4,-14],[15,-33],[22,-18],[15,-7]],'#bb8055','#593c32',1);poly(g,[[-17,-2],[-24,-2],[-28,-10],[-13,-7],[-8,-22],[6,-22],[12,-10],[8,-1]],'#846344','#473b30',1);
  poly(g,[[4,-18],[7,-30],[15,-34],[18,-24],[22,-23],[22,-15],[14,-12],[7,-14]],'#bd8b58','#593b32',1);rect(g,16,-25,2,2,'#f9d66e');poly(g,[[10,-32],[9,-39],[14,-34]],'#d4baa0');poly(g,[[17,-31],[21,-36],[20,-29]],'#d4baa0');for(let i=0;i<4;i++)diamond(g,-10+i*5,-9-i%2*4,3,2,'#d0a86f');line(g,[7,-6],[13,3],'#59442e',3);
 }else{
  let skeleton=kind==='skeleton',archer=kind==='archer',cloth=skeleton?'#b2baa5':type==='goblin'?'#79845d':'#977451',metal=skeleton?'#81928f':'#69574e',skin=skeleton?'#d0cbb1':type==='goblin'?'#8da275':'#c5a17e';
  rect(g,-7,-6,5,8,metal);rect(g,3,-6,5,8,'#444641');rect(g,-8,1,7,3,'#363b34');rect(g,2,1,7,3,'#363b34');
  poly(g,[[-9,-19],[-5,-23],[6,-22],[10,-15],[7,-5],[-7,-5]],cloth,'#41483c',1);
  if(skeleton){for(let i=0;i<3;i++)line(g,[-5,-17+i*3],[5,-17+i*3],'#e1dfc7',1.1);line(g,[0,-19],[0,-6],'#d3d4c1',1.3)}
  else{line(g,[-6,-22],[6,-6],metal,2);rect(g,-7,-8,14,3,'#493e32');rect(g,-1,-8,3,3,'#d6b780')}
  rect(g,-6,-31,13,10,skin);poly(g,[[-7,-29],[-4,-34],[5,-34],[9,-29],[5,-26],[-6,-26]],boss?'#a6a48c':metal,'#43483f',.7);rect(g,-4,-27,2,1,skeleton?'#3b5c64':'#3c382f');rect(g,3,-27,2,1,'#3c382f');
  if(archer){g.strokeStyle='#c3a876';g.lineWidth=1.7;g.beginPath();g.arc(9,-14,9,-Math.PI*.5,Math.PI*.5);g.stroke();line(g,[9,-23],[9,-5],'#e6d9b3',.7);line(g,[0,-14],[20,-14],'#c6ba8c',.9)}
  else{line(g,[7,-15],[14,-25],'#c1c9c1',2.4);line(g,[8,-19],[14,-15],'#ae965c',1.6);if(boss){diamond(g,-11,-12,7,10,'#936d50','#cab788');diamond(g,-11,-12,3,4,'#d4b978')}}
 }
 if(boss&&['sovereign','deathking','ironlord'].includes(type)){poly(g,[[-7,-30],[-8,-38],[-3,-34],[0,-40],[4,-34],[8,-38],[7,-30]],'#d4b46d','#635235',.85);rect(g,-2,-34,3,2,'#9ad1c7');line(g,[-12,-20],[-16,-12],'#966a56',3)}
 tacticalMonsterCache.set(k,c);return c;
}
function tacticBar(g,x,y,w,h,v,max,color){g.fillStyle='#0f1c19';g.fillRect(x,y,w,h);g.fillStyle=color;g.fillRect(x+1,y+1,Math.max(0,(w-2)*v/max),h-2)}
function drawTacticalMap(canvas,a,selectId,mode){
 if(!a||!canvas)return;let bounds=canvas.getBoundingClientRect(),width=Math.max(1,bounds.width),height=Math.max(1,bounds.height),dpr=Math.min(2,typeof devicePixelRatio==='number'?devicePixelRatio:1),bufW=Math.round(width*dpr),bufH=Math.round(height*dpr);if(canvas.width!==bufW)canvas.width=bufW;if(canvas.height!==bufH)canvas.height=bufH;let g=canvas.getContext('2d');g.setTransform(bufW/width,0,0,bufH/height,0,0);g.imageSmoothingEnabled=false;
 let s=Math.min(width/AW,height/AH),ox=(width-s*AW)/2,oy=(height-s*AH)/2,r=a.room,u=r.units.find(v=>v.id===selectId),visible=new Set();
 g.fillStyle='#151d20';g.fillRect(0,0,width,height);g.save();g.translate(ox,oy);g.drawImage(tacticalTerrain(a),0,0,s*AW,s*AH);
 for(let y=0;y<AH;y++)for(let x=0;x<AW;x++){let k=aKey(x,y);if(activeVisible(a,x,y))visible.add(k);if(!r.revealed[k]){g.fillStyle='#101a20e6';g.fillRect(x*s,y*s,s+.5,s+.5)}else if(!visible.has(k)){g.fillStyle='#1421299c';g.fillRect(x*s,y*s,s+.5,s+.5)}}
 if(u?.hp>0&&u.ap>0&&mode==='move'){for(let [k,d] of activeReach(a,u)){if(!d)continue;let [x,y]=aPoint(k);{g.fillStyle=r.revealed[k]?'#8dbb7940':'#8dbb7926';g.fillRect(x*s+2,y*s+2,s-4,s-4);g.strokeStyle='#a3d09280';g.lineWidth=1;g.strokeRect(x*s+3,y*s+3,s-6,s-6)}}}
 for(let e of r.enemies)if(e.hp>0&&e.charge&&visible.has(aKey(e.x,e.y)))for(let y=0;y<AH;y++)for(let x=0;x<AW;x++)if(aDist({x,y},e)<=(MONSTERS[e.type].aoe||2)&&activeLOS(a,e,{x,y})){g.fillStyle='#c86b4352';g.fillRect(x*s+1,y*s+1,s-2,s-2);g.strokeStyle='#ee8b62';g.strokeRect(x*s+2,y*s+2,s-4,s-4)}
 for(let k of activeSite()?.hunt?[]:['exit','cache','shrine','side']){let v=r[k],px=(v.x+.5)*s,py=(v.y+.59)*s;if(!r.revealed[aKey(v.x,v.y)])continue;let full=visible.has(aKey(v.x,v.y));g.globalAlpha=full?1:.5;if(k==='exit')tacExit(g,px,py,s,r.cache.opened&&!r.enemies.some(e=>e.chief&&e.hp>0));else if(k==='shrine')tacShrine(g,px,py,s,v.used);else tacChest(g,px,py,s,k==='cache',v.opened);g.globalAlpha=1}
 let entities=[...r.units.map((v,i)=>({...v,hero:true,number:i+1})),...r.enemies.filter(e=>e.hp>0&&visible.has(aKey(e.x,e.y)))].sort((a,b)=>a.y-b.y);
 let ftime=Date.now();tacticalEffects=tacticalEffects.filter(f=>ftime-f.time<680);
 for(let e of entities){let x=e.x,y=e.y,fx=[...tacticalEffects].reverse().find(f=>f.type==='move'&&f.id===e.id&&f.enemy===!e.hero);if(fx){let t=clamp((ftime-fx.time)/240,0,1);t=1-(1-t)**3;x=fx.fromX+(x-fx.fromX)*t;y=fx.fromY+(y-fx.fromY)*t}let px=(x+.5)*s,py=(y+.77)*s;if(e.hero){let p=peopleById.get(e.id);if(!p)continue;if(!e.hp){g.fillStyle='#9f9e9655';g.fillRect(px-s*.23,py-s*.2,s*.46,s*.15);g.fillStyle='#e0aa98';g.font='bold '+Math.max(9,s*.25)+'px sans-serif';g.textAlign='center';g.fillText('×',px,py);continue}
   if(e.id===selectId){g.strokeStyle='#f5d992';g.lineWidth=2;g.strokeRect(e.x*s+2,e.y*s+2,s-4,s-4);artEllipse(g,px,py,s*.31,s*.14,'#eac77c60')}
   else artEllipse(g,px,py,s*.27,s*.12,'#6bb29150');
   let sp=spritePerson(p,0,1,true,2),scale=Math.min(2.1,s/24);g.drawImage(sp.c,Math.round(px-sp.ox*scale),Math.round(py-sp.oy*scale),sp.c.width/sp.res*scale,sp.c.height/sp.res*scale);
   let bh=3.5;g.fillStyle='#172622';g.font='bold '+Math.max(9,s*.22)+'px sans-serif';g.textAlign='center';g.fillStyle='#e8d7aa';g.fillText(e.number,px-s*.29,py-s*.49);
   tacticBar(g,px-s*.31,py+s*.08,s*.62,bh,e.hp,e.maxHp,'#91c078');if(e.shield)artEllipse(g,px,py-s*.33,s*.35,s*.44,'#9ad9df40')
  }else{if(u?.hp>0&&u.ap>0&&aDist(u,e)<=(mode==='skill'?ACTIVE_CLASSES[u.class].skillRange:u.range)&&activeLOS(a,u,e)){g.strokeStyle='#e89879';g.lineWidth=1.5;g.strokeRect(e.x*s+2,e.y*s+2,s-4,s-4)}
   if(e.chief)artEllipse(g,px,py,s*.34,s*.16,'#e7ac6b66');
   let sp=monsterSprite(e.type,u&&u.x<e.x?-1:1),scale=s/(e.chief?67:79);g.drawImage(sp,px-49*scale,py-74*scale,98*scale,98*scale);tacticBar(g,px-s*.32,py+s*.08,s*.64,3.7,e.hp,e.maxHp,e.chief?'#eab36c':'#d47664')}
 }
 for(let f of tacticalEffects){if(f.type==='move'||!visible.has(aKey(f.x,f.y)))continue;let t=clamp((ftime-f.time)/680,0,1),px=(f.x+.5)*s,py=(f.y+.3)*s-t*s*.55;g.globalAlpha=1-t*.9;g.font='bold '+Math.max(12,s*.34)+'px Georgia';g.textAlign='center';g.strokeStyle='#1a2020';g.lineWidth=3;let txt=(f.type==='heal'?'+':'−')+f.amount;g.strokeText(txt,px,py);g.fillStyle=f.type==='heal'?'#b8e1a5':f.enemy?'#f2ddaa':'#ffac95';g.fillText(txt,px,py);g.globalAlpha=1}
 g.restore();canvas._tacGeometry={s,ox,oy,width,height};
}
