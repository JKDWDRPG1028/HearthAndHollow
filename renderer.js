'use strict';
let canvas=document.getElementById('map'),ctx=canvas.getContext('2d',{alpha:false}), W=0,H=0,DPR=1,cam={x:CENTER,y:CENTER,z:1}, selected=null, placeType=null, orderMode=null, hoverTile=null, pointerMap=new Map(), moved=false, pinch=null, lastFrame=0, hitPeople=[], hitBuildings=[], renderStats={tiles:0,objects:0};
const TW=26,TH=13;
let visualTick=0,walkCache=new Map(),walkRevision=-1,raidHits=[],shipHits=[],activeSiteHits=[],visitorHit=null;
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
 if(layoutChanged){hitPeople=[];hitBuildings=[];raidHits=[];shipHits=[];activeSiteHits=[];visitorHit=null;realmHits=[];scoutHits=[];hoverTile=null;pointerMap.clear();pinch=null;moved=true}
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
function localSeason(x,y,season){return factionAt(x,y)==='jotun'||biomeAt(x,y)==='Frost Highlands'?'Winter':season}
function weatherNow(){if(S.elapsed<100)return'Clear';let q=Math.floor(S.elapsed/100),v=hash(q,61,13)%100,season=worldSeason(),local=localSeason(cam.x,cam.y,season);return v<24?(local==='Winter'?'Snow':'Rain'):v<39?'Mist':'Clear'}
function terrainColor(t,x,y,season){let biome=biomeAt(x,y),v=hash(x,y,16)%100/100,noise=(Math.sin(x*.32)*Math.cos(y*.28)+Math.sin((x+y)*.15)+.45*Math.sin((x-2*y)*.09))*.42;
 let color=season==='Winter'?'#c3d0c4':season==='Autumn'?'#8a8050':season==='Spring'?'#84a66a':'#78975d';
 if(t==='forest'||t==='pine')color=season==='Winter'?'#aabdaf':season==='Autumn'?'#777044':'#5b8251';if(t==='rock'||biome==='Stone Hills')color=season==='Winter'?'#bdc5b9':'#87916e';if(t==='water'){let k=waterKind(x,y),base=['#4c8b91','#74a599','#418d9b','#367c91','#286881'][k]||'#467f88';return mixColor(base,season==='Winter'?'#a3bdc5':noise>0?'#82aba8':'#183f58',season==='Winter'?.38:Math.abs(noise)*.18)}
 return mixColor(color,noise<0?'#3f6442':'#e2cd99',Math.min(.34,Math.abs(noise)*.29+v*.035))
}
function terrainTile(g,x,y,wx,wy,t,season,detail){
 let col=terrainColor(t,wx,wy,season),rng=artRand(hash(wx,wy,77)),winter=season==='Winter';diamond(g,x,y,TW+.6,TH+.4,col);if(t==='water'){
  // Shores are visually carved along the actual water boundary, without altering buildable land.
  let shore=winter?'#dce3d5':'#b1a67a',corners=isoQuad(x,y,TW,TH),sides=[[-1,0],[0,-1],[1,0],[0,1]];
  for(let i=0;i<4;i++){let [dx,dy]=sides[i];if(terrain(wx+dx,wy+dy)!=='water'){let a=corners[i],b=corners[(i+1)%4];poly(g,[a,b,pt(b,[x,y],.2),pt(a,[x,y],.2)],shore);line(g,pt(a,[x,y],.22),pt(b,[x,y],.22),'#9ebcaa',1)}}
  if(detail){let kind=waterKind(wx,wy);for(let i=0;i<8;i++){let xx=x+(rng()-.5)*36,yy=y+(rng()-.5)*17;if(Math.abs(xx-x)/TW+Math.abs(yy-y)/TH>.95)continue;let w=kind===4?5+rng()*12:3+rng()*7;line(g,[xx,yy],[xx+w,yy-1],i%3===0?'#b0d6c66b':'#315e7448',.65)}for(let i=0;i<4;i++){let [dx,dy]=sides[i];if(waterKind(wx+dx,wy+dy))continue;let a=corners[i],b=corners[(i+1)%4];for(let j=1;j<5;j++){let p=pt(a,b,j/5);if(kind<3&&rng()<.62&&!winter){for(let k=0;k<3;k++)line(g,[p[0]+k*1.5,p[1]],[p[0]+k*1.5-1,p[1]-3-rng()*5],['#537c52','#a5aa63','#687c49'][k],.8)}else{artEllipse(g,p[0],p[1],2+rng()*2,1.1,'#d1c7a386')}}}}
  for(let i=0;i<(detail?8:2);i++){let xx=x+(rng()-.5)*31,yy=y+(rng()-.5)*11;rect(g,xx,yy,3+rng()*9,1,mixColor(col,'#c5d4c7',.16+rng()*.2))}return;
 }
 if(detail&&S.mapStyle==='waters'){let edges=0;for(let [dx,dy] of NAV_DIR)if(waterKind(wx+dx,wy+dy))edges++;if(edges){for(let i=0;i<8;i++){let xx=x+(rng()-.5)*32,yy=y+(rng()-.5)*16;if(Math.abs(xx-x)/TW+Math.abs(yy-y)/TH>.9)continue;artEllipse(g,xx,yy,1.5+rng()*2,.7,'#b4ad806a')}}}
 if(!detail){if(t==='flowers'){rect(g,x-3,y-2,2,2,'#c9b878');rect(g,x+6,y+3,2,2,'#c9b878')}return}
 // Fine clustered vegetation and earth flecks deliberately avoid overemphasizing tile boundaries.
 for(let i=0;i<28;i++){let xx=(rng()-.5)*48,yy=(rng()-.5)*24;if(Math.abs(xx)/TW+Math.abs(yy)/TH>.94)continue;let c=mixColor(col,rng()<.48?'#344e3a':winter?'#edf2e6':'#c3c38b',.08+rng()*.24);rect(g,x+xx,y+yy,1+rng()*3,1,c)}
 for(let i=0;i<4;i++){let xx=(rng()-.5)*31,yy=(rng()-.5)*14;if(Math.abs(xx)/TW+Math.abs(yy)/TH>.8)continue;if(winter){rect(g,x+xx,y+yy,2,1,'#e1e8d9');continue}let c=season==='Autumn'?'#b89b56':'#a7b878';rect(g,x+xx,y+yy-2,1,3,c);rect(g,x+xx-2,y+yy-1,1,2,'#4e7549');rect(g,x+xx+1,y+yy,2,1,c)}
 if(!winter&&detail){for(let i=0;i<5;i++){let xx=x+(rng()-.5)*35,yy=y+(rng()-.5)*16;if(Math.abs(xx)/TW+Math.abs(yy)/TH>.85)continue;let c=mixColor(col,'#364e2e',.35);rect(g,xx-2,yy+1,5,1,c);line(g,[xx,yy+1],[xx-2,yy-3],'#527c3f',.65);line(g,[xx,yy+1],[xx+2,yy-4],'#aac37b',.65)}}
 if(t==='flowers'&&!winter)for(let i=0;i<7;i++){let xx=x+(rng()-.5)*32,yy=y+(rng()-.5)*13;rect(g,xx,yy-1,1,3,'#527549');rect(g,xx-1,yy-2,2,2,['#e8c97b','#dcaa9d','#c6b5de','#e9dfc4'][i%4])}
 if(!winter&&rng()<.19){let xx=x+(rng()-.5)*23,yy=y+(rng()-.5)*10;let cl=season==='Autumn'?'#b79559':'#597e47';artEllipse(g,xx+1,yy+1,4,1.8,'#415b384e');for(let a=0;a<5;a++){let dx=(a-2)*1.6;line(g,[xx,yy],[xx+dx,yy-2-Math.abs(dx)*.3],cl,1);artEllipse(g,xx+dx,yy-2,1.4,.85,'#a7ba75')}}if(t==='rock'&&detail)for(let i=0;i<3;i++){let xx=x+(rng()-.5)*31,yy=y+(rng()-.5)*13;poly(g,[[xx-3,yy],[xx-1,yy-3],[xx+2,yy-2],[xx+3,yy],[xx,yy+1]],'#a7b0a2','#647862',.5)}
}
function getChunk(cx,cy,season,detail,res){
 let key= WORLD+'/'+S.mapStyle+'/'+cx+','+cy+'/'+season+'/'+Number(detail)+'/'+res;if(chunkCache.has(key)){let c=chunkCache.get(key);chunkCache.delete(key);chunkCache.set(key,c);chunkHits++;return c}
 chunkMisses++;let width=TW*CHUNK*2+4,height=TH*CHUNK*2+4,ox=TW*CHUNK+2,oy=TH+2,{c,g}=artSurface(width*res,height*res);g.scale(res,res);g.translate(ox,oy);let cells=[],startX=cx*CHUNK,startY=cy*CHUNK;
 for(let sum=0;sum<2*CHUNK-1;sum++){for(let i=Math.max(0,sum-CHUNK+1);i<Math.min(CHUNK,sum+1);i++){let j=sum-i,x=startX+i,y=startY+j;if(x>=WORLD||y>=WORLD)continue;let t=terrain(x,y),se=localSeason(x,y,season);terrainTile(g,(i-j)*TW,(i+j)*TH,x,y,t,se,detail);cells.push({x,y,t,v:hash(x,y,7),season:se})}}
 let e={c,cells,ox,oy,w:width,h:height,bytes:c.width*c.height*4};chunkCache.set(key,e);chunkBytes+=e.bytes;let limit=QUALITY[graphics.quality].chunkBytes;while(chunkBytes>limit&&chunkCache.size>1){let k=chunkCache.keys().next().value;chunkBytes-=chunkCache.get(k).bytes;chunkCache.delete(k)}return e
}
function visibleBounds(){let corners=[world(0,0),world(W,0),world(0,H),world(W,H)];return{minX:Math.max(0,Math.floor(Math.min(...corners.map(p=>p.x)))-10),maxX:Math.min(WORLD-1,Math.ceil(Math.max(...corners.map(p=>p.x)))+10),minY:Math.max(0,Math.floor(Math.min(...corners.map(p=>p.y)))-10),maxY:Math.min(WORLD-1,Math.ceil(Math.max(...corners.map(p=>p.y)))+10)}}
function pathPosition(path,f){let t=clamp(f,0,1)*(path.length-1),i=Math.floor(t),a=path[i],b=path[Math.min(path.length-1,i+1)],v=t-i;return{x:a[0]+(b[0]-a[0])*v,y:a[1]+(b[1]-a[1])*v,dir:(b[0]-a[0])-(b[1]-a[1])>=0?1:-1}}
function commutePath(home,work,salt=0){if(walkRevision!==routeRevision){walkCache.clear();walkRevision=routeRevision}let k=home.id+':'+work.id+':'+(salt%4);if(walkCache.has(k))return walkCache.get(k);let a=accessPoint(home,salt%4),b=accessPoint(work,salt%4),path=findPath(a,b,3500)||[a];walkCache.set(k,path);if(walkCache.size>600)walkCache.delete(walkCache.keys().next().value);return path}
function personPosition(p,t){
 let at=S.elapsed+(paused?0:clamp((t-visualTick)/1000,0,.99));
 if(p.order){let pos=orderPosition(p,at);return pos}
 let home=buildingById.get(p.home)||hall(),work=buildingById.get(p.work),a=accessPoint(home,p.id%4),phase=((at+(p.id%5)*3)%720)/720,f=phase<.12?phase/.12:phase<.67?1:phase<.87?1-(phase-.67)/.20:0;
 if(phase>=.67&&phase<.87){let social=lifeOf(p).friend?peopleById.get(lifeOf(p).friend):null,meet=buildingById.get(social?.home)||(civicMeetingPlace(home));if(meet){let from=work||home,first=commutePath(from,meet,p.id%4),back=commutePath(meet,home,p.id%4),part=phase<.73?pathPosition(first,(phase-.67)/.06):phase<.81?pathPosition(first,1):pathPosition(back,(phase-.81)/.06);part.moving=phase<.73||phase>=.81;return part}}
 if(work){let path=commutePath(home,work,p.id%4),v=pathPosition(path,f);v.moving=(phase<.12||phase>=.67&&phase<.87)&&path.length>1;if(!v.moving){let off=(p.id%5-2)*.095;v.x+=off;v.y-=off}return v}
 // General laborers and idle soldiers walk purposeful short errands.
 if(walkRevision!==routeRevision){walkCache.clear();walkRevision=routeRevision}
 let cacheKey='idle:'+home.id+':'+p.id%16,path=walkCache.get(cacheKey);
 if(!path){let h=hash(p.id,44),spots=[];for(let d=2;d<=4;d++)for(let [dx,dy] of NEIGHBORS){let x=a[0]+dx*d,y=a[1]+dy*d;if(walkable(x,y))spots.push([x,y])}let goal=spots[h%spots.length];path=goal?findPath(a,goal,350)||[a]:[a];walkCache.set(cacheKey,path);if(walkCache.size>600)walkCache.delete(walkCache.keys().next().value)}
 let v=pathPosition(path,f),off=(p.id%5-2)*.09;v.x+=off;v.y-=off;v.moving=(phase<.12||phase>=.67&&phase<.87)&&path.length>1;return v
}
function drawSprite(g,s,x,y){let r=s.res||1;g.drawImage(s.c,Math.round(x-s.ox),Math.round(y-s.oy),s.c.width/r,s.c.height/r)}
function drawBuilding(g,b,x,y,preview=false,season='Summer',detail=true){let s=spriteBuilding(b,season,detail,detail&&graphics.quality==='immersive'&&cam.z>=1.1?2:1);drawSprite(g,s,x,y)}
function opaqueBounds(c){if(c.hhBounds)return c.hhBounds;try{let d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,minX=c.width,minY=c.height,maxX=0,maxY=0;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>20){minX=Math.min(minX,x);minY=Math.min(minY,y);maxX=Math.max(maxX,x);maxY=Math.max(maxY,y)}return c.hhBounds=minX<=maxX?{x:minX,y:minY,w:maxX-minX+1,h:maxY-minY+1}:{x:0,y:0,w:c.width,h:c.height}}catch(e){return{x:0,y:0,w:c.width,h:c.height}}}
function previewCanvas(type,lv=1){let c=document.createElement('canvas');c.className='buildingIcon';c.width=152;c.height=112;let g=c.getContext('2d');g.imageSmoothingEnabled=false;let img=spriteBuilding({type,level:lv},'Summer',true,graphics.quality==='immersive'?2:1);let r=opaqueBounds(img.c),scale=Math.min(138/r.w,100/r.h,2.7/(img.res||1));g.drawImage(img.c,r.x,r.y,r.w,r.h,(152-r.w*scale)/2,(112-r.h*scale)/2,r.w*scale,r.h*scale);if(type==='fire'){g.save();g.translate(76,62);g.scale(2,2);drawFire(g,0,0,600,true);g.restore()}return c}
function personPreviewCanvas(p){let c=document.createElement('canvas');c.className='personSprite';c.width=66;c.height=66;let g=c.getContext('2d');g.imageSmoothingEnabled=false;let img=spritePerson(p,0,1,true,graphics.quality==='immersive'?2:1),r=opaqueBounds(img.c),scale=Math.min(59/r.w,57/r.h,2.4/(img.res||1));g.drawImage(img.c,r.x,r.y,r.w,r.h,(66-r.w*scale)/2,(66-r.h*scale)/2,r.w*scale,r.h*scale);return c}
function drawFire(g,x,y,time,detail){let f=Math.floor(time/100)%4,h=10+f*2;poly(g,[[x-5,y+1],[x-4,y-h+3],[x-1,y-5],[x+1,y-h],[x+5,y-3],[x+3,y+2]],'#e48742');poly(g,[[x-3,y],[x,y-h+4],[x+3,y]],'#ffd079');rect(g,x-1,y-4,2,4,'#ffe8a8');if(detail){for(let i=0;i<3;i++){let f2=(time*.001+i*.31)%1;rect(g,x+(i-1)*4+f2*5,y-6-f2*18,1,1,'rgba(246,180,87,'+(1-f2)+')')}}}
function drawSmoke(g,x,y,t,id){for(let i=0;i<4;i++){let k=(t*.00027+id*.07+i*.23)%1;let xx=x+k*13,yy=y-k*29;artEllipse(g,xx,yy,2+k*4,1.3+k*3,'rgba(200,210,196,'+(.24*(1-k))+')')}}
function lightingFactor(){if(graphics.lighting==='Daylight')return 0;if(graphics.lighting==='Night')return .52;let p=dayPart().phase;if(p<.12)return .25*(1-p/.12);if(p<.62)return 0;if(p<.78)return (p-.62)/.16*.52;return .52}
function lightSprite(){return artCached('glow',96,96,g=>{let grad=g.createRadialGradient(48,48,0,48,48,48);grad.addColorStop(0,'rgba(255,187,84,0.62)');grad.addColorStop(.24,'rgba(246,161,65,0.31)');grad.addColorStop(.6,'rgba(218,115,48,0.08)');grad.addColorStop(1,'rgba(255,179,75,0)');g.fillStyle=grad;g.fillRect(0,0,96,96)})}
function drawLighting(time,fx,lights){let night=lightingFactor(),p=dayPart().phase;if(night>0){ctx.fillStyle='rgba(14,26,52,'+night+')';ctx.fillRect(0,0,W,H);if(fx&&cam.z>.5){let img=lightSprite();ctx.save();ctx.globalCompositeOperation='screen';for(let l of lights.slice(0,fx===2?240:105)){let sz=l.radius*cam.z*(.95+Math.sin(time*.004+l.id)*.05);ctx.globalAlpha=Math.min(.9,night*1.3);ctx.drawImage(img,l.x-sz,l.y-sz,sz*2,sz*2);if(!l.fire){ctx.globalAlpha=Math.min(.85,night*1.25);rect(ctx,l.x-1*cam.z,l.y-1*cam.z,2*cam.z,2*cam.z,'#f9d38a')}}ctx.restore()}}else if(graphics.lighting==='Auto'&&p>.57&&p<.63){ctx.fillStyle='rgba(226,168,91,.055)';ctx.fillRect(0,0,W,H)}}
function drawWeather(time,fx,weather){if(!graphics.weather||!fx||cam.z<.55||weather==='Clear')return;let count=fx===2?Math.min(115,Math.floor(W*H/8000)):Math.min(45,Math.floor(W*H/14000)),wind=time*.035;ctx.save();
 if(weather==='Mist'){let mist=ctx.createLinearGradient(0,0,0,H);mist.addColorStop(0,'rgba(182,202,185,.12)');mist.addColorStop(.55,'rgba(199,212,198,.05)');mist.addColorStop(1,'rgba(174,196,185,.16)');ctx.fillStyle=mist;ctx.fillRect(0,0,W,H)}
 else for(let i=0;i<count;i++){let seed=hash(i,19,8),x=((seed%10000)/10000*W+wind*(weather==='Snow'?.18:1))%W,y=((hash(i,29)%10000)/10000*H+time*(weather==='Snow'?.023:.21))%H;if(weather==='Rain'){line(ctx,[x,y],[x-4,y+10],'#c2d7d948',.8)}else{rect(ctx,x+Math.sin(time*.002+i)*3,y,1+(i%3===0),1+(i%3===0),'#eaf2e4af')}}
 ctx.restore()
}
function drawFrame(time){
 requestAnimationFrame(drawFrame);if(typeof tacticsVisible!=='undefined'&&tacticsVisible)return;let q=QUALITY[graphics.quality],interval=Math.max(q.ms,cam.z<.5?85:0);if(!S||time-lastFrame<interval)return;resize();if(!W||!H)return;updateFollowCamera();lastFrame=time;let start=performance.now();let season=worldSeason(),detail=q.terrainDetail&&cam.z>=.68,fx=cam.z<.55?0:q.fx;let estimate=(W/(TW*CHUNK*cam.z)+2)*(H/(TH*CHUNK*cam.z)+2),fullBytes=(TW*CHUNK*2+4)*(TH*CHUNK*2+4)*4;let res=cam.z<.52?.25:detail&&(cam.z>=1.1||estimate*fullBytes<q.chunkBytes*.88)?1:.5,env=season+'/'+detail+'/'+res;if(lastEnvironment!==env){lastEnvironment=env}
 // Match the exact CSS-to-buffer ratio on each axis, including rounded pixels.
 ctx.setTransform(canvas.width/W,0,0,canvas.height/H,0,0);ctx.imageSmoothingEnabled=false;ctx.fillStyle=season==='Winter'?'#a4b5a6':'#4f6d47';ctx.fillRect(0,0,W,H);ctx.save();ctx.translate(W/2,H/2);ctx.scale(cam.z,cam.z);ctx.translate(-(cam.x-cam.y)*TW,-(cam.x+cam.y)*TH);
 let g=ctx,{minX,maxX,minY,maxY}=visibleBounds(),objects=[],seen=new Set(),water=[],lights=[],miniNature=[],tiles=0,cs=0;hitPeople=[];hitBuildings=[];raidHits=[];shipHits=[];activeSiteHits=[];visitorHit=null;scoutHits=[];realmHits=[];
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
 for(let p of S.people){if(p.quest)continue;if(!p.order){let home=buildingById.get(p.home)||hall(),work=buildingById.get(p.work)||home;if(Math.max(home.x,work.x)<minX-8||Math.min(home.x,work.x)>maxX+8||Math.max(home.y,work.y)<minY-8||Math.min(home.y,work.y)>maxY+8)continue}let pos=personPosition(p,time);if(pos.x<minX||pos.x>maxX||pos.y<minY||pos.y>maxY)continue;let [sx,sy]=screen(pos.x,pos.y);if(sx<-25||sx>W+25||sy<-20||sy>H+60)continue;objects.push({depth:pos.x+pos.y+.2,kind:'p',p,x:pos.x,y:pos.y,dir:pos.dir,moving:pos.moving})}
 for(let s of S.realm.sites){if(s.x<minX||s.x>maxX||s.y<minY||s.y>maxY)continue;objects.push({depth:s.x+s.y+.05,kind:'landmark',site:s,x:s.x,y:s.y})}
 for(let c of S.realm.cargo){let pos=shipmentPosition(c);if(pos.x>=minX&&pos.x<=maxX&&pos.y>=minY&&pos.y<=maxY)objects.push({depth:pos.x+pos.y+.27,kind:'cargo',cargo:c,...pos})}
 for(let c of S.realm.trade){let pos=caravanPosition(c);if(pos.x>=minX&&pos.x<=maxX&&pos.y>=minY&&pos.y<=maxY)objects.push({depth:pos.x+pos.y+.28,kind:'caravan',cargo:c,...pos})}
 for(let q of S.scouting.missions){let pos=scoutPosition(q);if(pos.x>=minX&&pos.x<=maxX&&pos.y>=minY&&pos.y<=maxY)objects.push({depth:pos.x+pos.y+.29,kind:'scout',q,...pos})}
 for(let ship of S.ships||[]){let pos=shipPosition(ship);if(pos.x<minX||pos.x>maxX||pos.y<minY||pos.y>maxY)continue;objects.push({depth:pos.x+pos.y+.3,kind:'ship',ship,...pos})}
 for(let i=0;i<QUESTS.length;i++){if(NAVAL[i])continue;let {x,y}=raidLocation(i);if(x<minX||x>maxX||y<minY||y>maxY||occupied.has(key(x,y)))continue;objects.push({depth:x+y+.04,kind:'raid',idx:i,x,y,season:localSeason(x,y,season)})}
 for(let site of FACTION_SITES){let {x,y}=adventureLocation(site);if(x<minX||x>maxX||y<minY||y>maxY||occupied.has(key(x,y)))continue;objects.push({depth:x+y+.04,kind:'factionSite',site,x,y,season:localSeason(x,y,season)})}
 if(S.campaign?.event){let h=hall(),roads=[];for(let dy=-8;dy<=8;dy++)for(let dx=-8;dx<=8;dx++)if(Math.abs(dx)+Math.abs(dy)<=8){let b=buildingById.get(occupied.get(key(h.x+dx,h.y+dy)));if(b?.type==='road')roads.push(b)}let start=roads[0],end=roads[Math.min(roads.length-1,4)];let pos=end?{x:end.x,y:end.y}:{x:h.x-2,y:h.y-2};if(start&&end&&S.elapsed-S.campaign.event.appeared<12){let path=commutePath(start,end,0);pos=pathPosition(path,clamp((S.elapsed-S.campaign.event.appeared)/12,0,1))}if(pos.x>=minX&&pos.x<=maxX&&pos.y>=minY&&pos.y<=maxY)objects.push({depth:pos.x+pos.y+.24,kind:'visitor',x:pos.x,y:pos.y})}
 wildRenderObjects(objects,{minX,maxX,minY,maxY});
 objects.sort((a,b)=>a.depth-b.depth);
 drawTrackedJourney(g);
 // The current order has a persistent destination and a visible route.
 let chosen=selected?.kind==='person'?peopleById.get(selected.id):null;
 if((typeof questView!=='undefined'&&questView==='scout'&&tab==='adventure')||scoutPick){g.save();for(let i=0;i<QUESTS.length;i++){if(NAVAL[i])continue;let {x,y}=raidLocation(i);if(x<minX-5||x>maxX+5||y<minY-5||y>maxY+5)continue;let px=(x-y)*TW,py=(x+y)*TH;g.strokeStyle='#c4866c80';g.fillStyle='#a95f4320';g.lineWidth=1.2;g.setLineDash([5,5]);g.beginPath();g.moveTo(px,py-TH*5);g.lineTo(px+TW*5,py);g.lineTo(px,py+TH*5);g.lineTo(px-TW*5,py);g.closePath();g.fill();g.stroke()}g.restore();g.save();g.strokeStyle='#bcdf9fb5';g.lineWidth=1.7;g.setLineDash([5,4]);for(let q of S.scouting.missions){g.beginPath();for(let [i,[x,y]] of q.path.entries()){if(i===0)g.moveTo((x-y)*TW,(x+y)*TH);else g.lineTo((x-y)*TW,(x+y)*TH)}g.stroke()}if(scoutTarget){let path=scoutRoute(scoutMode,scoutTarget.x,scoutTarget.y);if(Array.isArray(path)){g.strokeStyle='#f5e2a9ad';g.beginPath();for(let [i,[x,y]] of path.entries()){if(i===0)g.moveTo((x-y)*TW,(x+y)*TH);else g.lineTo((x-y)*TW,(x+y)*TH)}g.stroke()}}g.restore();if(scoutTarget)diamond(g,(scoutTarget.x-scoutTarget.y)*TW,(scoutTarget.x+scoutTarget.y)*TH,TW,TH,'#c6e8a247','#d3f1b0')}
 if(chosen?.order){let o=chosen.order;g.save();g.strokeStyle='#f1d68cbb';g.lineWidth=1.5;g.setLineDash([4,3]);g.beginPath();for(let i=0;i<o.path.length;i++){let [x,y]=o.path[i],px=(x-y)*TW,py=(x+y)*TH;if(i===0)g.moveTo(px,py);else g.lineTo(px,py)}g.stroke();g.restore();diamond(g,(o.x-o.y)*TW,(o.x+o.y)*TH,TW*.93,TH*.93,'#e9cc742a','#f1d78b')}


 // Expensive work is limited to cached sprites; far-away subjects use reduced detail.
 let staffed=new Set(S.people.filter(p=>p.work&&!p.quest).map(p=>p.work));let objDetail=graphics.quality!=='performance'&&cam.z>=.65&&objects.length<1200,spriteRes=objDetail&&((graphics.quality==='immersive'&&cam.z>=1.03&&objects.length<220)||(graphics.quality==='balanced'&&cam.z>=1.15&&objects.length<320))?2:1;let activeFX=objects.length>2500?0:objects.length>1000?Math.min(fx,1):fx,smokeCount=0,labelQueue=[];
 for(let o of objects){let px=(o.x-o.y)*TW,py=(o.x+o.y)*TH,sc=screen(o.x,o.y);
  if(o.kind==='b'){let b=o.b,d=B[b.type],s=d.size;if(selected?.kind==='building'&&selected.id===b.id)diamond(g,px,py,TW*s,TH*s,'#e7ca7a38','#f4d58b');
   let sp=spriteBuilding(b,o.season,objDetail,spriteRes);drawSprite(g,sp,px,py);if(activeFX&&cam.z>.8&&staffed.has(b.id)&&b.type==='grainmill'){let a=time*.0012;for(let i=0;i<6;i++){let r=a+i*Math.PI/3;line(g,[px+10,py-19],[px+10+Math.cos(r)*15,py-19+Math.sin(r)*16],'#d2aa70',.85)}}if(activeFX&&cam.z>.85&&staffed.has(b.id)&&['smith','armorer','bakery'].includes(b.type)){let xx=px+TW*.46,yy=py+TH*.3-9;let pulse=.4+.24*Math.sin(time*.008);artEllipse(g,xx,yy,3,2,'rgba(255,188,87,'+pulse+')');if(b.type!=='bakery'&&Math.floor(time/120)%3===0){rect(g,xx+Math.sin(time*.01)*4,yy-6,1.4,1.4,'#f0ca80');rect(g,xx-3,yy-9,1,1,'#e19b56')}}if(d.style==='fire')drawFire(g,px,py,time,activeFX>0);
   if(activeFX&&cam.z>.7&&smokeCount<(activeFX===2?45:16)&&['house','hall','smith','kiln','inn','manor','bakery','armorer'].includes(d.style)){smokeCount++;drawSmoke(g,px+TW*s*.17,py-25-s*6-buildingTier(b)*5,time,b.id)}
   if(activeFX&&lightingFactor()>0&&lights.length<(activeFX===2?240:105)){if(d.style==='fire')lights.push({id:b.id,x:sc[0],y:sc[1]-5*cam.z,radius:29,fire:true});else for(let lp of (sp.c.hhLights||[]).slice(0,activeFX===2?12:6)){lights.push({id:b.id,x:sc[0]+(lp.x-sp.ox)*cam.z,y:sc[1]+(lp.y-sp.oy)*cam.z,radius:9+s*1.5,fire:false})}}
   hitBuildings.push({id:b.id,x:sc[0],y:sc[1],w:TW*s*cam.z,h:sp.oy*cam.z,detail:objDetail,res:spriteRes,season:o.season});if(cam.z>=.8&&d.style!=='road'&&((selected?.kind==='building'&&selected.id===b.id)||b.type==='hall'))labelQueue.push({b,px,py,s,top:py-sp.oy+opaqueBounds(sp.c).y/(sp.res||1)});
  }else if(o.kind==='p'){let p=o.p;if(selected?.kind==='person'&&selected.id===p.id)diamond(g,px,py,7,4,'#efcf7848','#f9c96c');let working=!o.moving&&(p.order||p.work),frame=o.moving?Math.floor(time/180+hash(p.id,9)%4)%2:working?2+Math.floor(time/500+hash(p.id,9)%4)%2:0,visual=p.order&&p.role==='Laborer'?{...p,role:({wood:'Woodsman',stone:'Mason',food:'Hunter',herbs:'Herbalist',fish:'Fisher'}[p.order.kind]||p.role)}:p,sp=spritePerson(visual,frame,o.dir,objDetail,spriteRes);drawSprite(g,sp,px,py);if(p.order&&!o.moving&&cam.z>.75){let k=TASKS[p.order.kind],xx=px,yy=py-31;diamond(g,xx,yy,3,2,'#e4c477');if(selected?.id===p.id){g.font='bold 9px Georgia';g.textAlign='center';g.fillStyle='#f0ddb1';g.fillText(k.name,xx,yy-5)}}hitPeople.push({id:p.id,x:sc[0],y:sc[1]-10*cam.z})}
  else if(o.kind==='landmark'){let site=o.site,sp=landmarkSprite(site,objDetail,spriteRes);drawSprite(g,sp,px,py);realmHits.push({kind:'site',id:site.id,x:sc[0],y:sc[1]-18*cam.z});if(cam.z>=.8&&site.found){let name=SITE_BY_ID[site.id].name;g.font='bold 9px Georgia';let m=g.measureText(name).width;g.textAlign='center';rect(g,px-m/2-4,py-60,m+8,13,'#20342de8');g.fillStyle='#eadab6';g.fillText(name,px,py-50)}else if(hall().level>=SITE_BY_ID[site.id].hall){diamond(g,px,py-52,4,5,'#e4cf9b','#455d4d')}}
  else if(o.kind==='cargo'||o.kind==='caravan'){drawSprite(g,cargoSprite(o.kind==='caravan'?'trade':'goods',o.dir,objDetail,spriteRes,peopleById.get(o.cargo.driver)),px,py);realmHits.push({kind:o.kind,id:o.cargo.id,x:sc[0],y:sc[1]-10*cam.z});if(cam.z>=1.1&&o.kind==='caravan'){g.font='bold 9px Georgia';g.textAlign='center';rect(g,px-28,py-41,56,12,'#27392fea');g.fillStyle='#eadab2';g.fillText('Caravan',px,py-32)}}
  else if(o.kind==='scout'){let p=peopleById.get(o.q.ids[0]);if(p){let frame=o.moving?Math.floor(time/180)%2:0;diamond(g,px,py,10,5,'#a7d69b55','#c4e4a3');drawSprite(g,spritePerson(p,frame,o.dir,objDetail,spriteRes),px,py);if(o.q.ids.length>1){let p2=peopleById.get(o.q.ids[1]);if(p2)drawSprite(g,spritePerson(p2,frame,o.dir,objDetail,spriteRes),px+7,py+3)}g.font='bold 9px Georgia';g.textAlign='center';let label='Scouts · '+o.q.ids.length,m=g.measureText(label).width;rect(g,px-m/2-4,py-48,m+8,13,'#21372aee');g.fillStyle='#d4e9b9';g.fillText(label,px,py-38);scoutHits.push({id:o.q.id,x:sc[0],y:sc[1]-14*cam.z})}}
  else if(o.kind==='visitor'){let sp=spriteVisitorCart(objDetail,spriteRes);drawSprite(g,sp,px,py);visitorHit={x:sc[0],y:sc[1]-12*cam.z};if(cam.z>=.8){let label='Village visitor';g.font='bold 9px Georgia';g.textAlign='center';rect(g,px-44,py-52,88,13,'#26382cea');g.fillStyle='#f0d9a5';g.fillText(label,px,py-42)}}
  else if(o.kind==='ship'){if(o.moving&&activeFX){let dx=-o.dir;for(let j=0;j<3;j++)line(g,[px+dx*(13+j*5),py+2+j*2],[px+dx*(22+j*7),py+3+j*2],'#cce6d780',.9)}let sp=spriteShip(o.ship,o.dir,objDetail,spriteRes);drawSprite(g,sp,px,py);shipHits.push({id:o.ship.id,x:sc[0],y:sc[1]-7*cam.z})}
  else if(o.kind==='wildPack'||o.kind==='wildParty'){drawWildObject(g,o,px,py,sc,time,objDetail,spriteRes)}
  else if(o.kind==='factionSite'){drawSprite(g,factionSiteSprite(o.site.faction,o.site.chapter,o.season,objDetail,spriteRes),px,py)}
  else if(o.kind==='raid'){let sp=spriteRaidSite(o.idx,o.season,objDetail,spriteRes);drawSprite(g,sp,px,py)}else{let sp=spriteNatural(o,o.season,objDetail,spriteRes);drawSprite(g,sp,px,py)}
 }
 for(let i=0;i<QUESTS.length;i++){if(NAVAL[i]&&S.mapStyle!=='waters')continue;let {x,y}=raidLocation(i),sc=screen(x,y);if(sc[0]<0||sc[0]>W||sc[1]<0||sc[1]>H)continue;let px=(x-y)*TW,py=(x+y)*TH,f=factionRaidId(i),mh=f?88:29;artShadow(g,px,py,13,5,true);rect(g,px-1,py-mh,2,f?14:29,'#d2c39a');poly(g,[[px+1,py-mh],[px+17,py-mh+4],[px+1,py-mh+11]],NAVAL[i]?'#68aab8':f?FACTIONS[f].color:hall().level>=QUESTS[i][2]?'#b76e4e':'#766a59','#423d31');if(cam.z>=.8){g.fillStyle='#eed7aa';g.font='bold 9px Georgia';g.textAlign='center';g.fillText(QUESTS[i][0],px,py-mh-5)}raidHits.push({i,x:sc[0],y:sc[1]-(f?mh-3:18)*cam.z});if(f)raidHits.push({i,x:sc[0],y:sc[1]-32*cam.z})}
 for(let site of ADVENTURE_SITES){let {x,y}=adventureLocation(site),sc=screen(x,y);if(sc[0]<0||sc[0]>W||sc[1]<0||sc[1]>H||occupied.has(key(x,y)))continue;let px=(x-y)*TW,py=(x+y)*TH,mh=site.faction?88:27;artShadow(g,px,py,12,5,true);rect(g,px-1,py-mh,2,site.faction?14:27,'#c9b58a');diamond(g,px,py-mh+1,7,7,site.faction?FACTIONS[site.faction].color:activeUnlocked(site)?'#e8c072':'#857b65','#3c4130');diamond(g,px,py-mh+1,3,3,activeUnlocked(site)?'#4e6547':'#423c36');if(cam.z>=.8){g.font='bold 9px Georgia';g.textAlign='center';let label=site.name,m=g.measureText(label).width;rect(g,px-m/2-3,py-mh-19,m+6,13,'#1a2823e8');g.fillStyle='#ecd6a4';g.fillText(label,px,py-mh-9)}activeSiteHits.push({id:site.id,x:sc[0],y:sc[1]-(site.faction?mh-1:20)*cam.z});if(site.faction)activeSiteHits.push({id:site.id,x:sc[0],y:sc[1]-32*cam.z})}
 // Verified discovery markers stay on the map across visits.
 for(let d of S.scouting.discoveries){if(occupied.has(key(d.x,d.y)))continue;let sc=screen(d.x,d.y);if(sc[0]<0||sc[0]>W||sc[1]<0||sc[1]>H)continue;let px=(d.x-d.y)*TW,py=(d.x+d.y)*TH;diamond(g,px,py,8,4,'#9acf8c55','#bce3a8');rect(g,px-1,py-16,2,16,'#b9b995');diamond(g,px,py-16,5,5,d.found?'#b6d994':'#879779','#374d34');scoutHits.push({site:d,x:sc[0],y:sc[1]-14*cam.z})}
 // Labels above all sprites: never obscured by the next building in the painter order.
 for(let {b,px,top} of labelQueue){g.font='bold 10px Georgia';g.textAlign='center';let label=b.type==='hall'?'Founders’ Hall · '+b.level:B[b.type].name+' · '+b.level,m=g.measureText(label).width,yy=top-18;rect(g,px-m/2-5,yy,m+10,15,'#1a2b23ec');rect(g,px-m/2-5,yy,m+10,1,'#bda673');g.fillStyle='#f0ddb1';g.fillText(label,px,yy+11)}
 if(scoutPick&&hoverTile){let {x,y}=hoverTile,err=scoutTargetError(scoutMode,x,y);diamond(g,(x-y)*TW,(x+y)*TH,TW,TH,err?'#a8564e55':'#c7e29455',err?'#f09b91':'#dbf5a4')}
 if(orderMode&&hoverTile){let p=peopleById.get(orderMode.id),{x,y}=hoverTile,err=taskAllowed(p,orderMode.kind,x,y);diamond(g,(x-y)*TW,(x+y)*TH,TW,TH,err?'#a8564e55':'#c7e29455',err?'#f09b91':'#dbf5a4')}
 if(placeType&&hoverTile){let d=B[placeType],s=d.size,x=hoverTile.x,y=hoverTile.y,cx=x+(s-1)/2,cy=y+(s-1)/2,px=(cx-cy)*TW,py=(cx+cy)*TH,err=canPlace(placeType,x,y);diamond(g,px,py,TW*s,TH*s,err?'#e46b6555':'#b6db8555',err?'#f09b91':'#dbf5a4');g.globalAlpha=.6;drawBuilding(g,{type:placeType,level:1,x,y},px,py,false,localSeason(x,y,season),objDetail);g.globalAlpha=1}
 ctx.restore();drawLighting(time,activeFX,lights);drawWeather(time,activeFX,weatherNow());if(activeFX&&cam.z>.65){let vignette=ctx.createRadialGradient(W*.5,H*.48,Math.min(W,H)*.28,W*.5,H*.48,Math.max(W,H)*.68);vignette.addColorStop(0,'rgba(21,38,28,0)');vignette.addColorStop(1,'rgba(21,38,28,.17)');ctx.fillStyle=vignette;ctx.fillRect(0,0,W,H)}
 renderStats={tiles,objects:objects.length+miniNature.length,chunks:cs,terrainCached:chunkCache.size,spritesCached:ART.sprites.size,terrainHits:chunkHits,terrainMisses:chunkMisses,spriteHits:ART.hits,spriteMisses:ART.misses,memoryMB:Math.round((chunkBytes+ART.bytes)/1048576*10)/10,frameMs:Math.round((performance.now()-start)*10)/10,quality:graphics.quality,spriteRes};
}

function cameraSave(){S.camera={...cam}}
function focus(x,y,z=cam.z){cam.x=clamp(x,0,WORLD-1);cam.y=clamp(y,0,WORLD-1);cam.z=clamp(z,.34,2.6);cameraSave();updateMapInfo()}
function zoomAt(z,x=W/2,y=H/2){let old=world(x,y);cam.z=clamp(z,.34,2.6);let next=world(x,y);focus(cam.x+old.x-next.x,cam.y+old.y-next.y)}
function updateMapInfo(){document.getElementById('coords').textContent='X '+Math.round(cam.x)+' · Y '+Math.round(cam.y);document.getElementById('scaleLabel').textContent=Math.round(cam.z*100)+'%';document.getElementById('mapHint').textContent=(factionAt(cam.x,cam.y)?FACTIONS[factionAt(cam.x,cam.y)].region+' · '+FACTIONS[factionAt(cam.x,cam.y)].name:biomeAt(cam.x,cam.y))+' · drag to explore'}
function evPos(e){let r=canvas.getBoundingClientRect();resize(r);return{x:e.clientX-r.left,y:e.clientY-r.top}}
// Tall painted sprites can overlap the tile behind them. Test the uppermost
// visible opaque building pixel first; placement and orders still use tileAt.
function visibleBuildingAt(x,y){
 for(let i=hitBuildings.length-1;i>=0;i--){let h=hitBuildings[i],b=buildingById.get(h.id);if(!b||b.type==='road'||Math.abs(x-h.x)>h.w*1.12||y<h.y-h.h||y>h.y+h.w*.55)continue;
  let s=spriteBuilding(b,h.season,h.detail,h.res),r=s.res||1,xx=Math.floor(((x-h.x)/cam.z+s.ox)*r),yy=Math.floor(((y-h.y)/cam.z+s.oy)*r);
  if(xx<0||yy<0||xx>=s.c.width||yy>=s.c.height)continue;
  try{if(s.c.getContext('2d').getImageData(xx,yy,1,1).data[3]>135)return h.id}catch(e){}
 }
 return null;
}
function onMapTap(x,y){let t=tileAt(x,y);
 if(scoutPick){scoutMapTap(t.x,t.y);return}
 if(!orderMode&&!placeType){let wh=wildHits.slice().reverse().find(v=>Math.hypot(v.x-x,v.y-y)<Math.max(12,16*cam.z));if(wh){if(wh.kind==='pack')openHunt(wh.id);else handleWildAction('openJourney',wh.id);return}let rh=realmHits.find(v=>Math.hypot(v.x-x,v.y-y)<Math.max(10,11*cam.z));if(rh){if(rh.kind==='site')openLandmark(rh.id);else openStewardship(rh.kind==='cargo'?'economy':'trade');return}let h=scoutHits.find(v=>Math.hypot(v.x-x,v.y-y)<Math.max(12,13*cam.z));if(h){if(h.id)goScouting(h.id);else{let d=h.site;goScouting();if(!scoutTargetError(scoutMode,d.x,d.y)){scoutTarget={x:d.x,y:d.y};refresh(true)}}return}}
 if(orderMode){let p=peopleById.get(orderMode.id),err=issueOrder(p,orderMode.kind,t.x,t.y);if(err){notifyMsg(err);return}orderMode=null;hoverTile=null;document.getElementById('placement').hidden=true;document.getElementById('repeatPlace').hidden=false;selectPerson(p.id);save();notifyMsg('Order issued · '+timeText(p.order.arrive-S.elapsed)+' travel');return}
 if(placeType){let result=addBuilding(placeType,t.x,t.y);if(typeof result==='string'){notifyMsg(result);return}if(repeatPlacement){hoverTile=null;selected=null;notifyMsg(B[result.type].name+' built · tap another tile');refresh(false);save();return}placeType=null;hoverTile=null;document.getElementById('placement').hidden=true;selected={kind:'building',id:result.id};tab='build';notifyMsg(B[result.type].name+' built');refresh(true);save();return}
if(visitorHit&&S.campaign?.event&&Math.hypot(visitorHit.x-x,visitorHit.y-y)<Math.max(12,14*cam.z)){openStewardship('overview');requestAnimationFrame(()=>{let el=document.querySelector('.villageEvent');el?.scrollIntoView({block:'start'})});return}
let siteHit=activeSiteHits.find(v=>Math.hypot(v.x-x,v.y-y)<Math.max(12,12*cam.z));if(siteHit){activeSiteId=siteHit.id;activeMode=0;questView='active';showTab('adventure');return}
let shipHit=shipHits.find(v=>Math.hypot(v.x-x,v.y-y)<Math.max(12,13*cam.z));if(shipHit){let ship=shipById(shipHit.id);if(ship){selectBuilding(ship.port);return}}
let raid=raidHits.find(r=>Math.hypot(r.x-x,r.y-y)<Math.max(12,12*cam.z));if(raid){if(hall().level<QUESTS[raid.i][2]){notifyMsg('Raid unlocks at Hall '+QUESTS[raid.i][2]);return}questView='idle';questIndex=raid.i;questMode=0;selectedShipId=null;questParty.clear();showTab('adventure');return}
 let person=[...hitPeople].reverse().find(p=>Math.hypot(p.x-x,p.y-y)<Math.max(9,10*cam.z));if(person){selectPerson(person.id);return}let id=visibleBuildingAt(x,y)||occupied.get(key(t.x,t.y));if(id){selectBuilding(id)}else{selected=null;refresh(true)}}
canvas.addEventListener('pointerdown',e=>{if(followingJourney){followingJourney=null;dirty=true}canvas.setPointerCapture(e.pointerId);let p=evPos(e);pointerMap.set(e.pointerId,p);if(pointerMap.size===1){moved=false;pinch=null}else if(pointerMap.size===2){let [a,b]=[...pointerMap.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),x:(a.x+b.x)/2,y:(a.y+b.y)/2};moved=true}});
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
