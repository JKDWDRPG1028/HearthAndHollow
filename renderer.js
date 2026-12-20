'use strict';
let canvas=document.getElementById('map'),ctx=canvas.getContext('2d',{alpha:false}), W=0,H=0,DPR=1,cam={x:CENTER,y:CENTER,z:1}, selected=null, placeType=null, hoverTile=null, pointerMap=new Map(), moved=false, pinch=null, lastFrame=0, hitPeople=[], hitBuildings=[], renderStats={tiles:0,objects:0};
const TW=26,TH=13;
// The canvas drawing buffer must track its *actual rendered area*, not the
// device's viewport. Mobile browsers can settle their layout after a resize.
function resize(r=canvas.getBoundingClientRect()){
 const w=r.width,h=r.height;
 if(!(w>0&&h>0)){W=0;H=0;return false}
 const dpr=Math.min(QUALITY[graphics.quality].dpr,devicePixelRatio||1),
       bw=Math.max(1,Math.round(w*dpr)),bh=Math.max(1,Math.round(h*dpr));
 const layoutChanged=W!==w||H!==h;
 if(!layoutChanged&&DPR===dpr&&canvas.width===bw&&canvas.height===bh)return false;
 W=w;H=h;DPR=dpr;
 // Avoid clearing/context resets when only the fractional CSS size changed.
 if(canvas.width!==bw)canvas.width=bw;
 if(canvas.height!==bh)canvas.height=bh;
 ctx.imageSmoothingEnabled=false;
 if(layoutChanged){hitPeople=[];hitBuildings=[];hoverTile=null;pointerMap.clear();pinch=null;moved=true}
 lastFrame=-Infinity;
 return true;
}
function screen(x,y){return [(x-y-cam.x+cam.y)*TW*cam.z+W/2, (x+y-cam.x-cam.y)*TH*cam.z+H/2]}
function world(px,py){let a=(px-W/2)/(TW*cam.z),b=(py-H/2)/(TH*cam.z);return {x:cam.x+(a+b)/2,y:cam.y+(b-a)/2}}
function tileAt(px,py){let p=world(px,py);return{x:Math.round(p.x),y:Math.round(p.y)}}
function poly(g,pts,fill,stroke=null,width=1){g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let p of pts.slice(1))g.lineTo(p[0],p[1]);g.closePath();g.fillStyle=fill;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}}
function rect(g,x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function diamond(g,x,y,w,h,c,stroke=null){poly(g,[[x,y-h],[x+w,y],[x,y+h],[x-w,y]],c,stroke,.6)}
const GRAPHICS_KEY='hearth_hollow_graphics_v1';
const QUALITY={
 performance:{label:'Performance',dpr:1,ms:65,terrainDetail:false,fx:0,chunkBytes:12*1024*1024},
 balanced:{label:'Balanced',dpr:1.5,ms:40,terrainDetail:true,fx:1,chunkBytes:24*1024*1024},
 immersive:{label:'Immersive',dpr:2,ms:32,terrainDetail:true,fx:2,chunkBytes:32*1024*1024}
};
let graphics={quality:'balanced',season:'Auto',lighting:'Auto',weather:true};
try{let gd=JSON.parse(localStorage.getItem(GRAPHICS_KEY)||'null');if(gd){if(QUALITY[gd.quality])graphics.quality=gd.quality;if(['Auto',...ART_SEASONS].includes(gd.season))graphics.season=gd.season;if(['Auto','Daylight','Night'].includes(gd.lighting))graphics.lighting=gd.lighting;if(typeof gd.weather==='boolean')graphics.weather=gd.weather}}catch(e){}
const CHUNK=16,chunkCache=new Map();let chunkBytes=0,chunkHits=0,chunkMisses=0,lastEnvironment='';
function clearRenderCaches(){chunkCache.clear();chunkBytes=0;ART.sprites.clear();ART.bytes=0}
function setGraphics(values){let old=graphics.quality;let n={...graphics,...values};if(!QUALITY[n.quality]||!['Auto',...ART_SEASONS].includes(n.season)||!['Auto','Daylight','Night'].includes(n.lighting))return false;graphics=n;try{localStorage.setItem(GRAPHICS_KEY,JSON.stringify(graphics))}catch(e){}if(old!==graphics.quality){clearRenderCaches();resize()}lastFrame=0;return true}
function dayPart(){let day=Math.floor(S.elapsed/720)+1,phase=(S.elapsed%720)/720;return{day,phase,name:phase<.12?'Dawn':phase<.62?'Daylight':phase<.76?'Dusk':'Night'}}
function worldSeason(){return graphics.season==='Auto'?ART_SEASONS[Math.floor((dayPart().day-1)/6)%4]:graphics.season}
function biomeAt(x,y){let nx=(x-CENTER)/CENTER,ny=(y-CENTER)/CENTER;let elevation=(Math.sin(x*.022)+Math.sin(y*.018)+Math.sin((x+y)*.008))*.33;if(Math.abs(x-CENTER)<32&&Math.abs(y-CENTER)<32)return'Elderwood';if(ny<-.43&&elevation>.02)return'Frost Highlands';if(elevation>.49)return'Stone Hills';if(nx>.28&&elevation<.05)return'Riverlands';if(elevation<-.35)return'Deepwood';return'Green Marches'}
function localSeason(x,y,season){return biomeAt(x,y)==='Frost Highlands'?'Winter':season}
function weatherNow(){if(S.elapsed<100)return'Clear';let q=Math.floor(S.elapsed/100),v=hash(q,61,13)%100,season=worldSeason(),local=localSeason(cam.x,cam.y,season);return v<24?(local==='Winter'?'Snow':'Rain'):v<39?'Mist':'Clear'}
function terrainColor(t,x,y,season){let biome=biomeAt(x,y),v=hash(x,y,16)%100/100,noise=(Math.sin(x*.46)*Math.cos(y*.4)+Math.sin((x+y)*.21))*.5;
 let color=season==='Winter'?'#c2cdbc':season==='Autumn'?'#82794e':season==='Spring'?'#72985d':'#668751';
 if(t==='forest'||t==='pine')color=season==='Winter'?'#aabdaf':season==='Autumn'?'#777044':'#52784a';if(t==='rock'||biome==='Stone Hills')color=season==='Winter'?'#bdc5b9':'#788a65';if(t==='water')return season==='Winter'?'#7199a0':'#467f88';
 return mixColor(color,noise<0?'#374f3b':'#b7c18d',Math.min(.18,Math.abs(noise)*.17+v*.035))
}
function terrainTile(g,x,y,wx,wy,t,season,detail){
 let col=terrainColor(t,wx,wy,season),rng=artRand(hash(wx,wy,77)),winter=season==='Winter';diamond(g,x,y,TW+.6,TH+.4,col);if(t==='water'){
  // Shores are visually carved along the actual water boundary, without altering buildable land.
  let shore=winter?'#dce3d5':'#a39c75',corners=isoQuad(x,y,TW,TH),sides=[[-1,0],[0,-1],[1,0],[0,1]];
  for(let i=0;i<4;i++){let [dx,dy]=sides[i];if(terrain(wx+dx,wy+dy)!=='water'){let a=corners[i],b=corners[(i+1)%4];poly(g,[a,b,pt(b,[x,y],.2),pt(a,[x,y],.2)],shore);line(g,pt(a,[x,y],.22),pt(b,[x,y],.22),'#9ebcaa',1)}}
  for(let i=0;i<(detail?6:2);i++){let xx=x+(rng()-.5)*31,yy=y+(rng()-.5)*11;rect(g,xx,yy,3+rng()*9,1,mixColor(col,'#c5d4c7',.16+rng()*.2))}return;
 }
 if(!detail){if(t==='flowers'){rect(g,x-3,y-2,2,2,'#c9b878');rect(g,x+6,y+3,2,2,'#c9b878')}return}
 // Fine clustered vegetation and earth flecks deliberately avoid overemphasizing tile boundaries.
 for(let i=0;i<20;i++){let xx=(rng()-.5)*48,yy=(rng()-.5)*24;if(Math.abs(xx)/TW+Math.abs(yy)/TH>.94)continue;let c=mixColor(col,rng()<.48?'#344e3a':winter?'#edf2e6':'#c3c38b',.08+rng()*.24);rect(g,x+xx,y+yy,1+rng()*3,1,c)}
 for(let i=0;i<4;i++){let xx=(rng()-.5)*31,yy=(rng()-.5)*14;if(Math.abs(xx)/TW+Math.abs(yy)/TH>.8)continue;if(winter){rect(g,x+xx,y+yy,2,1,'#e1e8d9');continue}let c=season==='Autumn'?'#b89b56':'#a7b878';rect(g,x+xx,y+yy-2,1,3,c);rect(g,x+xx-2,y+yy-1,1,2,'#4e7549');rect(g,x+xx+1,y+yy,2,1,c)}
 if(t==='flowers'&&!winter)for(let i=0;i<7;i++){let xx=x+(rng()-.5)*32,yy=y+(rng()-.5)*13;rect(g,xx,yy-1,1,3,'#527549');rect(g,xx-1,yy-2,2,2,['#e8c97b','#dcaa9d','#c6b5de','#e9dfc4'][i%4])}
 if(t==='rock'&&detail)for(let i=0;i<3;i++){let xx=x+(rng()-.5)*31,yy=y+(rng()-.5)*13;poly(g,[[xx-3,yy],[xx-1,yy-3],[xx+2,yy-2],[xx+3,yy],[xx,yy+1]],'#a7b0a2','#647862',.5)}
}
function getChunk(cx,cy,season,detail,res){
 let key= cx+','+cy+'/'+season+'/'+Number(detail)+'/'+res;if(chunkCache.has(key)){let c=chunkCache.get(key);chunkCache.delete(key);chunkCache.set(key,c);chunkHits++;return c}
 chunkMisses++;let width=TW*CHUNK*2+4,height=TH*CHUNK*2+4,ox=TW*CHUNK+2,oy=TH+2,{c,g}=artSurface(width*res,height*res);g.scale(res,res);g.translate(ox,oy);let cells=[],startX=cx*CHUNK,startY=cy*CHUNK;
 for(let sum=0;sum<2*CHUNK-1;sum++){for(let i=Math.max(0,sum-CHUNK+1);i<Math.min(CHUNK,sum+1);i++){let j=sum-i,x=startX+i,y=startY+j;if(x>=WORLD||y>=WORLD)continue;let t=terrain(x,y),se=localSeason(x,y,season);terrainTile(g,(i-j)*TW,(i+j)*TH,x,y,t,se,detail);cells.push({x,y,t,v:hash(x,y,7),season:se})}}
 let e={c,cells,ox,oy,w:width,h:height,bytes:c.width*c.height*4};chunkCache.set(key,e);chunkBytes+=e.bytes;let limit=QUALITY[graphics.quality].chunkBytes;while(chunkBytes>limit&&chunkCache.size>1){let k=chunkCache.keys().next().value;chunkBytes-=chunkCache.get(k).bytes;chunkCache.delete(k)}return e
}
function visibleBounds(){let corners=[world(0,0),world(W,0),world(0,H),world(W,H)];return{minX:Math.max(0,Math.floor(Math.min(...corners.map(p=>p.x)))-10),maxX:Math.min(WORLD-1,Math.ceil(Math.max(...corners.map(p=>p.x)))+10),minY:Math.max(0,Math.floor(Math.min(...corners.map(p=>p.y)))-10),maxY:Math.min(WORLD-1,Math.ceil(Math.max(...corners.map(p=>p.y)))+10)}}
function personPosition(p,t){let work=buildingById.get(p.work),home=buildingById.get(p.home)||hall(),angle=(hash(p.id,8)%628)/100;let anchor=work||home,dist=work?1.25:2.7+(hash(p.id,13)%50)/18,ph=t*.00014+(hash(p.id,44)%628)/100;let cycle=(S.elapsed%720)/720,commute=work?(cycle<.12?cycle/.12:cycle<.62?1:cycle<.76?1-(cycle-.62)/.14:0):0;let hx=home.x+(B[home.type].size-1)*.5,hy=home.y+(B[home.type].size-1)*.5,wx=anchor.x+(B[anchor.type].size-1)*.5,wy=anchor.y+(B[anchor.type].size-1)*.5;return{x:hx+(wx-hx)*commute+Math.cos(ph+angle)*dist,y:hy+(wy-hy)*commute+Math.sin(ph+angle)*dist,dir:Math.sin(ph+angle)>0?-1:1}}
function drawBuilding(g,b,x,y,preview=false,season='Summer',detail=true){let s=spriteBuilding(b,season,detail);g.drawImage(s.c,Math.round(x-s.ox),Math.round(y-s.oy))}
function opaqueBounds(c){if(c.hhBounds)return c.hhBounds;try{let d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,minX=c.width,minY=c.height,maxX=0,maxY=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>20){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}return c.hhBounds=minX<=maxX?{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1}:{x:0,y:0,w:c.width,h:c.height}}catch(e){return{x:0,y:0,w:c.width,h:c.height}}}
function previewCanvas(type,lv=1){let c=document.createElement('canvas');c.className='buildingIcon';c.width=152;c.height=112;let g=c.getContext('2d');g.imageSmoothingEnabled=false;let img=spriteBuilding({type,level:lv},'Summer',true);let r=opaqueBounds(img.c),scale=Math.min(138/r.w,100/r.h,2.7);g.drawImage(img.c,r.x,r.y,r.w,r.h,(152-r.w*scale)/2,(112-r.h*scale)/2,r.w*scale,r.h*scale);if(type==='fire'){g.save();g.translate(76,62);g.scale(2,2);drawFire(g,0,0,600,true);g.restore()}return c}
function personPreviewCanvas(p){let c=document.createElement('canvas');c.className='personSprite';c.width=66;c.height=66;let g=c.getContext('2d');g.imageSmoothingEnabled=false;let img=spritePerson(p,0,1,true),r=opaqueBounds(img.c),scale=Math.min(59/r.w,57/r.h,2.4);g.drawImage(img.c,r.x,r.y,r.w,r.h,(66-r.w*scale)/2,(66-r.h*scale)/2,r.w*scale,r.h*scale);return c}
function drawFire(g,x,y,time,detail){let f=Math.floor(time/100)%4,h=10+f*2;poly(g,[[x-5,y+1],[x-4,y-h+3],[x-1,y-5],[x+1,y-h],[x+5,y-3],[x+3,y+2]],'#e48742');poly(g,[[x-3,y],[x,y-h+4],[x+3,y]],'#ffd079');rect(g,x-1,y-4,2,4,'#ffe8a8');if(detail){for(let i=0;i<3;i++){let f2=(time*.001+i*.31)%1;rect(g,x+(i-1)*4+f2*5,y-6-f2*18,1,1,'rgba(246,180,87,'+(1-f2)+')')}}}
function drawSmoke(g,x,y,t,id){for(let i=0;i<4;i++){let k=(t*.00027+id*.07+i*.23)%1;let xx=x+k*13,yy=y-k*29;artEllipse(g,xx,yy,2+k*4,1.3+k*3,'rgba(200,210,196,'+(.24*(1-k))+')')}}
function lightingFactor(){if(graphics.lighting==='Daylight')return 0;if(graphics.lighting==='Night')return .66;let p=dayPart().phase;if(p<.12)return .25*(1-p/.12);if(p<.62)return 0;if(p<.78)return (p-.62)/.16*.66;return .66}
function lightSprite(){return artCached('glow',96,96,g=>{let grad=g.createRadialGradient(48,48,0,48,48,48);grad.addColorStop(0,'rgba(255,187,84,0.62)');grad.addColorStop(.24,'rgba(246,161,65,0.31)');grad.addColorStop(.6,'rgba(218,115,48,0.08)');grad.addColorStop(1,'rgba(255,179,75,0)');g.fillStyle=grad;g.fillRect(0,0,96,96)})}
function drawLighting(time,fx,lights){let night=lightingFactor(),p=dayPart().phase;if(night>0){ctx.fillStyle='rgba(14,26,52,'+night+')';ctx.fillRect(0,0,W,H);if(fx&&cam.z>.5){let img=lightSprite();ctx.save();ctx.globalCompositeOperation='screen';for(let l of lights.slice(0,fx===2?240:105)){let sz=l.radius*cam.z*(.95+Math.sin(time*.004+l.id)*.05);ctx.globalAlpha=Math.min(.9,night*1.3);ctx.drawImage(img,l.x-sz,l.y-sz,sz*2,sz*2);if(!l.fire){ctx.globalAlpha=Math.min(.85,night*1.25);rect(ctx,l.x-1*cam.z,l.y-1*cam.z,2*cam.z,2*cam.z,'#f9d38a')}}ctx.restore()}}else if(graphics.lighting==='Auto'&&p>.57&&p<.63){ctx.fillStyle='rgba(226,168,91,.055)';ctx.fillRect(0,0,W,H)}}
function drawWeather(time,fx,weather){if(!graphics.weather||!fx||cam.z<.55||weather==='Clear')return;let count=fx===2?Math.min(115,Math.floor(W*H/8000)):Math.min(45,Math.floor(W*H/14000)),wind=time*.035;ctx.save();
 if(weather==='Mist'){let mist=ctx.createLinearGradient(0,0,0,H);mist.addColorStop(0,'rgba(182,202,185,.12)');mist.addColorStop(.55,'rgba(199,212,198,.05)');mist.addColorStop(1,'rgba(174,196,185,.16)');ctx.fillStyle=mist;ctx.fillRect(0,0,W,H)}
 else for(let i=0;i<count;i++){let seed=hash(i,19,8),x=((seed%10000)/10000*W+wind*(weather==='Snow'?.18:1))%W,y=((hash(i,29)%10000)/10000*H+time*(weather==='Snow'?.023:.21))%H;if(weather==='Rain'){line(ctx,[x,y],[x-4,y+10],'#c2d7d948',.8)}else{rect(ctx,x+Math.sin(time*.002+i)*3,y,1+(i%3===0),1+(i%3===0),'#eaf2e4af')}}
 ctx.restore()
}
function drawFrame(time){
 requestAnimationFrame(drawFrame);let q=QUALITY[graphics.quality],interval=Math.max(q.ms,cam.z<.5?85:0);if(!S||time-lastFrame<interval)return;resize();if(!W||!H)return;lastFrame=time;let start=performance.now();let season=worldSeason(),detail=q.terrainDetail&&cam.z>=.68,fx=cam.z<.55?0:q.fx;let estimate=(W/(TW*CHUNK*cam.z)+2)*(H/(TH*CHUNK*cam.z)+2),fullBytes=(TW*CHUNK*2+4)*(TH*CHUNK*2+4)*4;let res=cam.z<.52?.25:detail&&(cam.z>=1.1||estimate*fullBytes<q.chunkBytes*.88)?1:.5,env=season+'/'+detail+'/'+res;if(lastEnvironment!==env){lastEnvironment=env}
 // Match the exact CSS-to-buffer ratio on each axis, including rounded pixels.
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle=season==='Winter'?'#a4b5a6':'#4f6d47';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2);ctx.scale(cam.z,cam.z);ctx.translate(-(cam.x-cam.y)*TW,-(cam.x+cam.y)*TH);
 let g=ctx,{minX,maxX,minY,maxY}=visibleBounds(),objects=[],seen=new Set(),water=[],lights=[],miniNature=[],tiles=0,cs=0;hitPeople=[];hitBuildings=[];
 let bounds={left:-100*cam.z-15,right:W+100*cam.z+15,top:-70*cam.z-15,bottom:H+170*cam.z+15};
 for(let cx=Math.floor(minX/CHUNK);cx<=Math.floor(maxX/CHUNK);cx++)for(let cy=Math.floor(minY/CHUNK);cy<=Math.floor(maxY/CHUNK);cy++){
  let wx=cx*CHUNK,wy=cy*CHUNK,sc=screen(wx,wy),cw=TW*CHUNK*cam.z,ch=TH*CHUNK*2*cam.z;if(sc[0]+cw<bounds.left||sc[0]-cw>bounds.right||sc[1]+ch<bounds.top||sc[1]-TH*cam.z>bounds.bottom)continue;
  let c=getChunk(cx,cy,season,detail,res);g.drawImage(c.c,(wx-wy)*TW-c.ox,(wx+wy)*TH-c.oy,c.w,c.h);cs++;
  for(let o of c.cells){let {x,y,t,v}=o;if(x<minX||x>maxX||y<minY||y>maxY)continue;let [sx,sy]=screen(x,y);if(sx<bounds.left||sx>bounds.right||sy<bounds.top||sy>bounds.bottom)continue;tiles++;let id=occupied.get(key(x,y));if(id){if(!seen.has(id)){seen.add(id);let b=buildingById.get(id),s=B[b.type].size,xx=b.x+(s-1)/2,yy=b.y+(s-1)/2;objects.push({depth:B[b.type].style==='road'?-100000:xx+yy+s*.4,kind:'b',b,x:xx,y:yy,season:localSeason(b.x,b.y,season)})}}
   else if(t==='forest'||t==='pine'||t==='rock'){let item={depth:x+y,kind:t,x,y,v,season:o.season};if(cam.z<.48)miniNature.push(item);else objects.push(item)}else if(t==='water'&&fx&&water.length<90&&v%3===0)water.push(o)
  }
 }
 if(miniNature.length){
  // Strategic zoom: batch distant natural objects into a handful of canvas paths.
  g.fillStyle='#253f2d65';g.beginPath();for(let o of miniNature){let x=(o.x-o.y)*TW,y=(o.x+o.y)*TH;g.rect(x-7,y-2,15,5)}g.fill();
  for(let winter of [false,true]){g.fillStyle=winter?'#657d70':'#315b3f';g.beginPath();for(let o of miniNature){if((o.season==='Winter')!==winter||o.kind==='rock')continue;let x=(o.x-o.y)*TW,y=(o.x+o.y)*TH,n=8+o.v%5,h=18+o.v%8;g.moveTo(x,y-h);g.lineTo(x-n,y-4);g.lineTo(x,y+1);g.lineTo(x+n,y-4);g.closePath()}g.fill();g.fillStyle=winter?'#c0d1c3':'#628c51';g.beginPath();for(let o of miniNature){if((o.season==='Winter')!==winter||o.kind==='rock')continue;let x=(o.x-o.y)*TW,y=(o.x+o.y)*TH,n=7+o.v%4,h=18+o.v%8;g.moveTo(x,y-h);g.lineTo(x-n,y-7);g.lineTo(x,y-3);g.closePath()}g.fill()}
  g.fillStyle='#849384';g.beginPath();for(let o of miniNature){if(o.kind!=='rock')continue;let x=(o.x-o.y)*TW,y=(o.x+o.y)*TH;g.rect(x-5,y-4,10,5)}g.fill()
 }
 for(let o of water){let t=(time*.001+o.v%100/100)%1,px=(o.x-o.y)*TW,py=(o.x+o.y)*TH;rect(g,px-13+t*10,py-2,5+Math.sin(t*Math.PI)*6,1,'rgba(179,215,200,'+(.22*Math.sin(t*Math.PI))+')')}
 for(let p of S.people){if(p.quest)continue;let pos=personPosition(p,time);if(pos.x<minX||pos.x>maxX||pos.y<minY||pos.y>maxY)continue;let [sx,sy]=screen(pos.x,pos.y);if(sx<-25||sx>W+25||sy<-20||sy>H+60)continue;objects.push({depth:pos.x+pos.y+.2,kind:'p',p,x:pos.x,y:pos.y,dir:pos.dir})}
 objects.sort((a,b)=>a.depth-b.depth);
 // Expensive work is limited to cached sprites; far-away subjects use reduced detail.
 let objDetail=graphics.quality!=='performance'&&cam.z>=.65&&objects.length<1200;let activeFX=objects.length>2500?0:objects.length>1000?Math.min(fx,1):fx,smokeCount=0,labelQueue=[];
 for(let o of objects){let px=(o.x-o.y)*TW,py=(o.x+o.y)*TH,sc=screen(o.x,o.y);
  if(o.kind==='b'){let b=o.b,d=B[b.type],s=d.size;if(selected?.kind==='building'&&selected.id===b.id)diamond(g,px,py,TW*s,TH*s,'#e7ca7a38','#f4d58b');
   let sp=spriteBuilding(b,o.season,objDetail);g.drawImage(sp.c,Math.round(px-sp.ox),Math.round(py-sp.oy));if(d.style==='fire')drawFire(g,px,py,time,activeFX>0);
   if(activeFX&&cam.z>.7&&smokeCount<(activeFX===2?45:16)&&['house','hall','smith','kiln','inn','manor'].includes(d.style)){smokeCount++;drawSmoke(g,px+TW*s*.17,py-25-s*6-buildingTier(b)*5,time,b.id)}
   if(activeFX&&lightingFactor()>0&&lights.length<(activeFX===2?240:105)){if(d.style==='fire')lights.push({id:b.id,x:sc[0],y:sc[1]-5*cam.z,radius:29,fire:true});else for(let lp of (sp.c.hhLights||[]).slice(0,activeFX===2?12:6)){lights.push({id:b.id,x:sc[0]+(lp.x-sp.ox)*cam.z,y:sc[1]+(lp.y-sp.oy)*cam.z,radius:9+s*1.5,fire:false})}}
   hitBuildings.push({id:b.id,x:sc[0],y:sc[1],w:TW*s*cam.z,h:Math.min(sp.oy,95+TH*s)*cam.z});if(cam.z>=.8&&d.style!=='road'&&((selected?.kind==='building'&&selected.id===b.id)||b.type==='hall'))labelQueue.push({b,px,py,s,top:py-sp.oy+opaqueBounds(sp.c).y});
  }else if(o.kind==='p'){let p=o.p;if(selected?.kind==='person'&&selected.id===p.id)diamond(g,px,py,7,4,'#efcf7848','#f9c96c');let frame=Math.floor(time/180+hash(p.id,9)%4)%2,sp=spritePerson(p,frame,o.dir,objDetail);g.drawImage(sp.c,Math.round(px-sp.ox),Math.round(py-sp.oy));hitPeople.push({id:p.id,x:sc[0],y:sc[1]-10*cam.z})}
  else{let sp=spriteNatural(o,o.season,objDetail);g.drawImage(sp.c,Math.round(px-sp.ox),Math.round(py-sp.oy))}
 }
 // Labels above all sprites: never obscured by the next building in the painter order.
 for(let {b,px,top} of labelQueue){g.font='bold 10px Georgia';g.textAlign='center';let label=b.type==='hall'?'Founders’ Hall · '+b.level:B[b.type].name+' · '+b.level,m=g.measureText(label).width,yy=top-18;rect(g,px-m/2-5,yy,m+10,15,'#1a2b23ec');rect(g,px-m/2-5,yy,m+10,1,'#bda673');g.fillStyle='#f0ddb1';g.fillText(label,px,yy+11)}
 if(placeType&&hoverTile){let d=B[placeType],s=d.size,x=hoverTile.x,y=hoverTile.y,cx=x+(s-1)/2,cy=y+(s-1)/2,px=(cx-cy)*TW,py=(cx+cy)*TH,err=canPlace(placeType,x,y);diamond(g,px,py,TW*s,TH*s,err?'#e46b6555':'#b6db8555',err?'#f09b91':'#dbf5a4');g.globalAlpha=.6;drawBuilding(g,{type:placeType,level:1,x,y},px,py,false,localSeason(x,y,season),objDetail);g.globalAlpha=1}
 ctx.restore();drawLighting(time,activeFX,lights);drawWeather(time,activeFX,weatherNow());
 renderStats={tiles,objects:objects.length+miniNature.length,chunks:cs,terrainCached:chunkCache.size,spritesCached:ART.sprites.size,terrainHits:chunkHits,terrainMisses:chunkMisses,spriteHits:ART.hits,spriteMisses:ART.misses,memoryMB:Math.round((chunkBytes+ART.bytes)/1048576*10)/10,frameMs:Math.round((performance.now()-start)*10)/10,quality:graphics.quality};
}

function cameraSave(){S.camera={...cam}}
function focus(x,y,z=cam.z){cam.x=clamp(x,0,WORLD-1);cam.y=clamp(y,0,WORLD-1);cam.z=clamp(z,.34,2.6);cameraSave();updateMapInfo()}
function zoomAt(z,x=W/2,y=H/2){let old=world(x,y);cam.z=clamp(z,.34,2.6);let next=world(x,y);focus(cam.x+old.x-next.x,cam.y+old.y-next.y)}
function updateMapInfo(){document.getElementById('coords').textContent='X '+Math.round(cam.x)+' · Y '+Math.round(cam.y);document.getElementById('scaleLabel').textContent=Math.round(cam.z*100)+'%';document.getElementById('mapHint').textContent=biomeAt(cam.x,cam.y)+' · drag to explore'}
function evPos(e){let r=canvas.getBoundingClientRect();resize(r);return{x:e.clientX-r.left,y:e.clientY-r.top}}
function onMapTap(x,y){let t=tileAt(x,y);if(placeType){let result=addBuilding(placeType,t.x,t.y);if(typeof result==='string'){notifyMsg(result);return}if(repeatPlacement){hoverTile=null;selected=null;notifyMsg(B[result.type].name+' built · tap another tile');refresh(false);save();return}placeType=null;hoverTile=null;document.getElementById('placement').hidden=true;selected={kind:'building',id:result.id};tab='build';notifyMsg(B[result.type].name+' built');refresh(true);save();return}
let person=[...hitPeople].reverse().find(p=>Math.hypot(p.x-x,p.y-y)<Math.max(9,10*cam.z));if(person){selectPerson(person.id);return}let id=occupied.get(key(t.x,t.y));if(!id){let b=[...hitBuildings].reverse().find(b=>Math.abs(x-b.x)<b.w*.8&&y<b.y+b.w*.19&&y>b.y-b.h*.7);id=b?.id}if(id){selectBuilding(id)}else{selected=null;refresh(true)}}
canvas.addEventListener('pointerdown',e=>{canvas.setPointerCapture(e.pointerId);let p=evPos(e);pointerMap.set(e.pointerId,p);if(pointerMap.size===1){moved=false;pinch=null}else if(pointerMap.size===2){let [a,b]=[...pointerMap.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};moved=true}});
canvas.addEventListener('pointermove',e=>{let p=evPos(e);hoverTile=tileAt(p.x,p.y);if(!pointerMap.has(e.pointerId))return;let old=pointerMap.get(e.pointerId);pointerMap.set(e.pointerId,p);if(pointerMap.size===2){let [a,b]=[...pointerMap.values()];let d=Math.hypot(a.x-b.x,a.y-b.y),mx=(a.x+b.x)/2,my=(a.y+b.y)/2;if(pinch){zoomAt(cam.z*d/Math.max(1,pinch.d),pinch.x,pinch.y);let dx=mx-pinch.x,dy=my-pinch.y;focus(cam.x-(dx/TW+dy/TH)/(2*cam.z),cam.y-(-dx/TW+dy/TH)/(2*cam.z))}pinch={d,x:mx,y:my};moved=true;return}let dx=p.x-old.x,dy=p.y-old.y;if(Math.abs(dx)+Math.abs(dy)>1){moved=true;focus(cam.x-(dx/TW+dy/TH)/(2*cam.z),cam.y-(-dx/TW+dy/TH)/(2*cam.z))}});
function endPointer(e){let p=evPos(e),tap=pointerMap.size===1&&!moved&&e.type==='pointerup';pointerMap.delete(e.pointerId);if(pointerMap.size<2)pinch=null;if(tap)onMapTap(p.x,p.y)}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);
canvas.addEventListener('wheel',e=>{e.preventDefault();let p=evPos(e);zoomAt(cam.z*Math.exp(-e.deltaY*.001),p.x,p.y)},{passive:false});
window.addEventListener('resize',()=>resize());
// Observe the actual canvas box: Safari's window resize can fire before
// orientation changes, split-view or dynamic browser chrome finish layout.
if(typeof ResizeObserver==='function'){
 const mapResizeObserver=new ResizeObserver(()=>resize());
 mapResizeObserver.observe(canvas);
}
if(window.visualViewport)window.visualViewport.addEventListener('resize',()=>resize());
function initRenderer(){cam={...S.camera};focus(cam.x,cam.y,cam.z);resize();requestAnimationFrame(drawFrame)}
