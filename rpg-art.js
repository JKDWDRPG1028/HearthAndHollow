'use strict';
// Three-quarter tactical scene. The logical grid is unchanged, with upright sprite
// silhouettes and depth-sorted scenery. The flat tactical map remains optional.
let rpgView='angled',rpgFloorCache=null,rpgFloorKey='';
const rpgFlatDraw=drawTacticalMap;
function rpgFloor(a){let site=activeSite(),k=site.theme+'/'+a.seed+'/'+a.floor;if(rpgFloorKey===k&&rpgFloorCache)return rpgFloorCache;let {c,g}=artSurface(AW*56,AH*56);for(let y=0;y<AH;y++)for(let x=0;x<AW;x++)tacTile(g,x*56,y*56,56,site.theme,hash(x,y,a.seed+a.floor),false);rpgFloorKey=k;rpgFloorCache=c;return c}
function rpgDiamond(g,px,py,tw,th,fill,stroke){g.beginPath();g.moveTo(px,py-th/2);g.lineTo(px+tw/2,py);g.lineTo(px,py+th/2);g.lineTo(px-tw/2,py);g.closePath();if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}}
function rpgWall(g,a,x,y,px,py,tw,th,dim){let theme=activeSite().theme,p=TACT_THEMES[theme],v=hash(x,y,a.seed+a.floor);g.save();g.globalAlpha=dim?.48:1;
 if(['forest','marsh'].includes(theme)){let scale=tw/39;g.translate(px,py+th*.1);g.scale(scale,scale);artTree(g,0,0,v%1000,v%3===0?'pine':'forest','Summer',true)}
 else{
 let h=th*(.53+(v%3)*.13),l=[px-tw/2,py],r=[px+tw/2,py],b=[px,py+th/2],t=[px,py-th/2],up=([x,y])=>[x,y-h],rock=['cavern','ember','frost','astral'].includes(theme);
 if(rock){
  // Irregular stone formations instead of masonry in natural dungeons.
  let foot=[[px-tw*.39,py],[px-tw*.17,py+th*.34],[px+tw*.12,py+th*.42],[px+tw*.41,py],[px+tw*.23,py-th*.3]],peak=[[px-tw*.27,py-h*.63],[px-tw*.11,py-h-th*.07],[px+tw*.12,py-h],[px+tw*.29,py-h*.55]],colors=[mixColor(p.wall,p.dark,.38),mixColor(p.wall,p.light,.25),mixColor(p.wall,p.dark,.18)];
  poly(g,[foot[0],peak[0],peak[1],foot[1]],colors[0],p.dark,.6);poly(g,[foot[1],peak[1],peak[2],foot[2]],colors[1],p.dark,.55);poly(g,[foot[2],peak[2],peak[3],foot[3]],colors[2],p.dark,.55);poly(g,[peak[0],peak[1],peak[2],peak[3]],mixColor(p.wall,p.light,.16),p.dark,.55);
  for(let j=0;j<4;j++){let xx=px+(hash(v,j,17)%100/100-.5)*tw*.45,yy=py-h*.25-(hash(v,j,21)%100/100)*h*.4;line(g,[xx,yy],[xx+tw*.05,yy-th*.13],p.light+'9c',.8)}
  if(v%4===0){let col=theme==='ember'?'#e9a16b':theme==='frost'?'#bee7e8':'#b8ace5';for(let j=0;j<3;j++){let xx=px+(j-1)*tw*.1,yy=py-th*.15,ch=th*(.34+(hash(v,j,12)%3)*.18);poly(g,[[xx-tw*.035,yy],[xx-tw*.025,yy-ch*.7],[xx,yy-ch],[xx+tw*.035,yy-ch*.6],[xx+tw*.035,yy]],col,p.dark,.5)}} 
 }else{
  poly(g,[l,b,up(b),up(l)],mixColor(p.wall,p.dark,.48),p.dark,.55);poly(g,[b,r,up(r),up(b)],mixColor(p.wall,p.dark,.2),p.dark,.55);poly(g,[up(l),up(t),up(r),up(b)],mixColor(p.wall,p.light,.24),p.dark,.65);
  for(let j=0;j<3;j++){let d=h*j/3;for(let [a0,b0] of [[l,b],[b,r]]){line(g,[a0[0],a0[1]-d],[b0[0],b0[1]-d],p.dark+'b0',.8);for(let k=1;k<4;k++){let f=(k+(j%2)*.5)/4;if(f>.95)continue;let xx=a0[0]+(b0[0]-a0[0])*f,yy=a0[1]+(b0[1]-a0[1])*f-d;line(g,[xx,yy],[xx,yy-h/3],p.dark+'ad',.65);line(g,[xx+1,yy-1],[xx+(b0[0]-a0[0])*.12,yy+(b0[1]-a0[1])*.12-1],p.light+'5b',.75)}}}
  // Chipped capstones, mortar lines and amber wall lamps.
  line(g,[px-tw*.27,py-h-th*.2],[px+tw*.01,py-h+th*.05],p.dark+'a0',.8);line(g,[px+tw*.16,py-h-th*.12],[px-tw*.02,py-h+th*.06],p.light+'80',.8);
  if(v%5===0){let xx=px+tw*.13,yy=py-h*.43;let grad=g.createRadialGradient(xx,yy,0,xx,yy,tw*.24);grad.addColorStop(0,'#e2ac596b');grad.addColorStop(1,'#e2ac5900');g.fillStyle=grad;g.fillRect(xx-tw*.24,yy-tw*.24,tw*.48,tw*.48);g.fillStyle='#503a25';g.fillRect(xx-1,yy,2,4);g.fillStyle='#ebc286';g.fillRect(xx-2,yy-3,4,4);g.fillStyle='#ffe6ab';g.fillRect(xx-1,yy-4,2,3)}
 }
 }
 g.restore()}
drawTacticalMap=function(canvas,a,selectId,mode){if(rpgView==='flat')return rpgFlatDraw(canvas,a,selectId,mode);if(!canvas||!a)return;let box=canvas.getBoundingClientRect(),w=Math.max(1,box.width),h=Math.max(1,box.height),dpr=Math.min(2,typeof devicePixelRatio==='number'?devicePixelRatio:1),bw=Math.round(w*dpr),bh=Math.round(h*dpr);if(canvas.width!==bw)canvas.width=bw;if(canvas.height!==bh)canvas.height=bh;let g=canvas.getContext('2d');g.setTransform(bw/w,0,0,bh/h,0,0);g.imageSmoothingEnabled=false;
 let tw=Math.min((w-14)/AW,(h-42)/(AH*.58)),th=tw*.58,cx=w/2,cy=(h-AH*th)/2+12,r=a.room,u=r.units.find(v=>v.id===selectId),project=(x,y)=>[cx+(x-y)*tw/2,cy+(x+y)*th/2],visible=new Set(),hits=[];tw=Math.max(1,tw);let bg=g.createRadialGradient(w/2,h*.55,5,w/2,h*.55,Math.max(w,h)*.7);bg.addColorStop(0,'#26342d');bg.addColorStop(1,'#0e1619');g.fillStyle=bg;g.fillRect(0,0,w,h);g.save();g.transform(tw/112,th/112,-tw/112,th/112,cx,cy);g.drawImage(rpgFloor(a),0,0,AW*56,AH*56);g.restore();
 for(let y=0;y<AH;y++)for(let x=0;x<AW;x++){let k=aKey(x,y),[px,py]=project(x+.5,y+.5);if(activeVisible(a,x,y))visible.add(k);if(!r.revealed[k])rpgDiamond(g,px,py,tw+.5,th+.5,'#0c171ce9','#102125');else if(!visible.has(k))rpgDiamond(g,px,py,tw+.5,th+.5,'#142129a1');else rpgDiamond(g,px,py,tw,th,null,'#19251e42')}
 if(u?.hp>0&&u.ap>0&&mode==='move')for(let [k,d] of activeReach(a,u)){if(!d)continue;let [x,y]=aPoint(k),[px,py]=project(x+.5,y+.5);rpgDiamond(g,px,py,tw*.9,th*.89,r.revealed[k]?'#8dbb7938':'#8dbb7923','#9fc48799')}
 for(let e of r.enemies)if(e.hp>0&&e.charge&&visible.has(aKey(e.x,e.y)))for(let y=0;y<AH;y++)for(let x=0;x<AW;x++)if(aDist({x,y},e)<=(MONSTERS[e.type].aoe||2)&&activeLOS(a,e,{x,y})){let [px,py]=project(x+.5,y+.5);rpgDiamond(g,px,py,tw*.9,th*.9,'#c86b435d','#f3a46d')}
 let objects=[];for(let y=0;y<AH;y++)for(let x=0;x<AW;x++)if(r.map[aKey(x,y)]&&r.revealed[aKey(x,y)])objects.push({x,y,kind:'wall'});
 if(!activeSite()?.hunt)for(let k of ['exit','cache','shrine','side'])if(r.revealed[aKey(r[k].x,r[k].y)])objects.push({...r[k],kind:k});
 for(let [i,v] of r.units.entries())objects.push({...v,kind:'hero',number:i+1});for(let e of r.enemies)if(e.hp>0&&visible.has(aKey(e.x,e.y)))objects.push({...e,kind:'enemy'});objects.sort((a,b)=>(a.x+a.y)-(b.x+b.y)||a.y-b.y||(a.kind==='wall'?-1:1));
 let time=Date.now();tacticalEffects=tacticalEffects.filter(f=>time-f.time<680);
 for(let e of objects){let [px,py]=project(e.x+.5,e.y+.5),dim=!visible.has(aKey(e.x,e.y));if(e.kind==='wall'){// Keep front scenery short so it does not conceal the player.
   if(e.x===AW-1||e.y===AH-1){rpgDiamond(g,px,py,tw*.88,th*.88,'#263b33b8','#6f796245');continue}rpgWall(g,a,e.x,e.y,px,py,tw,th,dim||activeAlive(a).some(v=>e.x+e.y>v.x+v.y&&aDist(e,v)<=2));continue}
  if(e.kind!=='hero'&&e.kind!=='enemy'){g.globalAlpha=dim?.55:1;if(e.kind==='exit')tacExit(g,px,py,tw,r.cache.opened&&!r.enemies.some(v=>v.chief&&v.hp>0));else if(e.kind==='shrine')tacShrine(g,px,py,tw,e.used);else tacChest(g,px,py,tw,e.kind==='cache',e.opened);g.globalAlpha=1;continue}
  let isHero=e.kind==='hero',fx=[...tacticalEffects].reverse().find(f=>f.type==='move'&&f.id===e.id&&f.enemy===!isHero);if(fx){let t=1-(1-clamp((time-fx.time)/240,0,1))**3;[px,py]=project(fx.fromX+.5+(e.x-fx.fromX)*t,fx.fromY+.5+(e.y-fx.fromY)*t)}
  if(!e.hp){g.font='bold 15px Georgia';g.textAlign='center';g.fillStyle='#e9a996';g.fillText('×',px,py);continue}
  let picked=isHero&&e.id===selectId,range=mode==='technique'?RPG_TECH[u?.class]?.range:mode==='skill'?ACTIVE_CLASSES[u?.class]?.skillRange:u?.range;
  rpgDiamond(g,px,py,tw*.7,th*.7,picked?'#eac77c66':isHero?'#6bb29138':'#992e2b38',picked?'#ffe3a1':isHero?'#75c1ab99':u&&aDist(u,e)<=(range||0)&&activeLOS(a,u,e)?'#ff9880':'#c16b6066');
  let height;if(isHero){let p=peopleById.get(e.id);if(!p)continue;let sp=spritePerson(p,0,1,true,2),scale=Math.min(2.1,tw/21);g.drawImage(sp.c,Math.round(px-sp.ox*scale),Math.round(py-sp.oy*scale),sp.c.width/sp.res*scale,sp.c.height/sp.res*scale);height=tw*.84;if(picked){g.font='bold '+Math.max(9,tw*.24)+'px Georgia';g.textAlign='center';g.fillStyle='#ffe5a9';g.fillText('▼',px,py-height-6)}if(e.shield)artEllipse(g,px,py-tw*.34,tw*.22,tw*.34,'#9ad9df38')}
  else{let sp=monsterSprite(e.type,u&&u.x<e.x?-1:1),scale=tw/(e.type==='wolf'?83:MONSTERS[e.type].faction==='jotun'||MONSTERS[e.type].faction==='dragon'?(e.chief?49:58):(e.chief?56:65));g.drawImage(sp,px-49*scale,py-74*scale,98*scale,98*scale);height=74*scale}
  hits.push({x:e.x,y:e.y,px,py,hw:tw*.27,hh:Math.max(9,height*.65)});tacticBar(g,px-tw*.28,py+th*.19,tw*.56,3.5,e.hp,e.maxHp,isHero?'#91c078':e.chief?'#eab36c':'#d47664')
 }
 // Saved order destinations, visible even while the timeline is paused.
 for(let o of a.command?.orders?.[selectId]||[]){let target=o.kind==='move'?o:o.key?r[o.key]:o.target==='enemy'?activeEnemy(a,o.id):r.units.find(v=>v.id===o.id);if(!target)continue;let [px,py]=project(target.x+.5,target.y+.5);rpgDiamond(g,px,py,tw*.5,th*.5,'#dcbf5744','#ffe2a0')}
 for(let f of tacticalEffects){if(f.type==='move'||!visible.has(aKey(f.x,f.y)))continue;let t=clamp((time-f.time)/680,0,1),[px,py]=project(f.x+.5,f.y+.5);g.globalAlpha=1-t*.9;g.font='bold '+Math.max(12,tw*.31)+'px Georgia';g.textAlign='center';g.strokeStyle='#152023';g.lineWidth=3;let str=(f.type==='heal'?'+':'−')+f.amount;g.strokeText(str,px,py-tw*(.7+t*.4));g.fillStyle=f.type==='heal'?'#b8e1a5':f.enemy?'#f2ddaa':'#ffac95';g.fillText(str,px,py-tw*(.7+t*.4));g.globalAlpha=1}
 canvas._tacGeometry={iso:true,tw,th,cx,cy,width:w,height:h,hits}
};
function rpgTapPoint(canvas,e){let geom=canvas._tacGeometry,r=canvas.getBoundingClientRect(),px=e.clientX-r.left,py=e.clientY-r.top;if(!geom)return null;if(!geom.iso)return{x:Math.floor((px-geom.ox)/geom.s),y:Math.floor((py-geom.oy)/geom.s)};let dx=px-geom.cx,dy=py-geom.cy,x=Math.floor(dx/geom.tw+dy/geom.th),y=Math.floor(-dx/geom.tw+dy/geom.th);if(aValid(x,y)&&S.adventure?.room.units.some(u=>u.hp>0&&u.x===x&&u.y===y))return{x,y};for(let hit of [...geom.hits].reverse())if(Math.abs(px-hit.px)<hit.hw&&py<=hit.py&&py>=hit.py-hit.hh)return{x:hit.x,y:hit.y};return{x,y}}

const rpgOldShrine=tacShrine,rpgOldExit=tacExit,rpgOldChest=tacChest;
function rpgProp(g,index,x,y,size,alpha=1){let reg=elderRegion('props',index);if(!reg)return false;let [w,h]=elderSize(reg,size*.91,size*.83);g.save();g.globalAlpha*=alpha;elderDraw(g,reg,x-w/2,y+size*.12-h,w,h);g.restore();return true}
tacShrine=function(g,x,y,s,used){if(!rpgProp(g,3,x,y,s,used?.55:1))rpgOldShrine(g,x,y,s,used);else if(!used){let glow=g.createRadialGradient(x,y-s*.35,0,x,y-s*.35,s*.35);glow.addColorStop(0,'#8ddcee66');glow.addColorStop(1,'#8ddcee00');g.fillStyle=glow;g.fillRect(x-s*.35,y-s*.7,s*.7,s*.7)}};
tacExit=function(g,x,y,s,open){if(!rpgProp(g,10,x,y,s,open?1:.65))rpgOldExit(g,x,y,s,open);else if(open){g.font='bold '+Math.max(10,s*.25)+'px Georgia';g.textAlign='center';g.fillStyle='#e8d4a1';g.fillText('↗',x,y-s*.72)}};
tacChest=function(g,x,y,s,objective,opened){g.save();g.translate(x,y);g.scale(s/50,s/50);artEllipse(g,0,3,15,6,'#151b178c');let base=objective?'#a68043':'#755538',side=objective?'#614b31':'#47352b',metal=objective?'#f2cd82':'#a6a59a';
 // Three separate timber faces, narrow iron bands, hinges, lock and grain.
 poly(g,[[-12,-7],[0,-1],[12,-7],[0,-13]],base,'#332b22',.8);poly(g,[[-12,-7],[0,-1],[0,7],[-12,1]],side,'#2d241d',.8);poly(g,[[0,-1],[12,-7],[12,1],[0,7]],base,'#33261c',.8);
 if(!opened){poly(g,[[-12,-7],[-12,-12],[0,-19],[12,-12],[12,-7],[0,-1]],'#533c27','#2d241d',.65);poly(g,[[-12,-12],[0,-19],[12,-12],[0,-6]],objective?'#b28d53':'#826344','#402e20',.65);for(let i=0;i<3;i++)line(g,[-9+i*5,-12-i*2.9],[3+i*4,-6-i*2.7],'#d5a76d65',.75)}else {poly(g,[[-12,-8],[0,-14],[12,-8],[0,-3]],'#231e19','#705a3a',.8);poly(g,[[-12,-8],[-13,-16],[-1,-23],[0,-14]],side,'#352b21',.8)}
 for(let dx of [-7,6]){line(g,[dx,-10],[dx,-1],metal,.95);line(g,[dx,-1],[dx/2,3],metal,.7)}rect(g,-2,-3,4,4,metal);rect(g,-.5,-2,1,2,'#382c1f');if(objective&&!opened){artEllipse(g,0,-12,15,14,'#d8a5491d');g.fillStyle='#ffe4a2';g.fillRect(0,-22,1,4)}g.restore()};
const rpgGearOriginal=elderGearCanvas;
let rpgGearAtlas=null,rpgGearRegions=new Map();
elderGearCanvas=function(item){
 let index=elderItemIndex(item),reg=elderRegion('gear',index);if(!reg)return rpgGearOriginal(item);
 if(rpgGearAtlas!==reg.a){rpgGearAtlas=reg.a;rpgGearRegions.clear()}
 let clean=rpgGearRegions.get(index);
 if(!clean){let {c,g}=artSurface(reg.r[2],reg.r[3]),w=c.width,h=c.height;elderDraw(g,reg,0,0,w,h);let im=g.getImageData(0,0,w,h),d=im.data,seen=new Uint8Array(w*h),components=[];
 for(let i=0;i<w*h;i++){if(seen[i]||d[i*4+3]<40)continue;let list=[i];seen[i]=1;for(let j=0;j<list.length;j++){let k=list[j],x=k%w,y=(k/w)|0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let nx=x+dx,ny=y+dy,nk=ny*w+nx;if(nx<0||ny<0||nx>=w||ny>=h||seen[nk]||d[nk*4+3]<40)continue;seen[nk]=1;list.push(nk)}}components.push(list)}
 let max=components.reduce((n,l)=>Math.max(n,l.length),0);for(let list of components)if(list.length<Math.max(12,max*.007))for(let k of list)d[k*4+3]=0;g.putImageData(im,0,0);clean=c;rpgGearRegions.set(index,c)}
 let {c,g}=artSurface(76,76);c.className='elderGearIcon';g.fillStyle='#28251f';g.fillRect(0,0,76,76);let [w,h]=elderSize({r:[0,0,clean.width,clean.height]},68,68);g.drawImage(clean,(76-w)/2,(76-h)/2,w,h);g.strokeStyle=['#9d9b8b','#7ca87b','#7f9dd1','#b68ad9','#d8a44f','#eb9563'][item.rarity]||'#9d9b8b';g.lineWidth=2;g.strokeRect(1,1,74,74);return c
};
