'use strict';
/* All art is original and generated into bounded, reusable canvas sprite atlases.
   Coordinates are isometric ground units; sprites use transparent backgrounds. */
const ART={sprites:new Map(),bytes:0,limit:12*1024*1024,hits:0,misses:0};
const ART_SEASONS=['Spring','Summer','Autumn','Winter'];
function artSurface(w,h){let c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));let g=c.getContext('2d');g.imageSmoothingEnabled=false;return{c,g}}
function artCached(k,w,h,draw){if(ART.sprites.has(k)){let e=ART.sprites.get(k);ART.sprites.delete(k);ART.sprites.set(k,e);ART.hits++;return e.c}ART.misses++;let {c,g}=artSurface(w,h);draw(g);let bytes=c.width*c.height*4;ART.sprites.set(k,{c,bytes});ART.bytes+=bytes;while(ART.bytes>ART.limit&&ART.sprites.size>1){let oldest=ART.sprites.keys().next().value;ART.bytes-=ART.sprites.get(oldest).bytes;ART.sprites.delete(oldest)}return c}
function artRand(seed){let x=seed>>>0;return()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296}}
function pt(a,b,t){return[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}
function line(g,a,b,c,w=1){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke()}
function clipPoly(g,p,fn){g.save();g.beginPath();g.moveTo(...p[0]);for(let q of p.slice(1))g.lineTo(...q);g.closePath();g.clip();fn();g.restore()}
function mixColor(a,b,t){let A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16),n=0;for(let s of [16,8,0])n|=Math.round(((A>>s)&255)*(1-t)+((B>>s)&255)*t)<<s;return '#'+n.toString(16).padStart(6,'0')}
function artEllipse(g,x,y,rx,ry,c){g.fillStyle=c;g.beginPath();g.ellipse(x,y,rx,ry,0,0,Math.PI*2);g.fill()}
function artShadow(g,x,y,w,h,detail=true){artEllipse(g,x+4,y+3,w*1.06,h*1.04,'#172a1b25');if(detail){artEllipse(g,x+2,y+2,w*.94,h*.95,'#142a1e26');artEllipse(g,x+1,y+1,w*.73,h*.74,'#12251c36');artEllipse(g,x,y,w*.48,h*.55,'#10211928')}}
function isoQuad(x,y,w,h){return[[x-w,y],[x,y-h],[x+w,y],[x,y+h]]}
function facePoint(x,y,w,h,z,side,u,v){return[x+side*w*(1-u),y+h*u-z*v]}
function faceQuad(x,y,w,h,z,side,u0,v0,u1,v1){return[facePoint(x,y,w,h,z,side,u0,v0),facePoint(x,y,w,h,z,side,u1,v0),facePoint(x,y,w,h,z,side,u1,v1),facePoint(x,y,w,h,z,side,u0,v1)]}
function masonry(g,x,y,w,h,z,side,col,detail,seed){
 const p=faceQuad(x,y,w,h,z,side,0,0,1,1);poly(g,p,col,'#27372b',.65);
 if(!detail)return;let rng=artRand(seed+side*419),rowH=4.2,colW=7.5;
 clipPoly(g,p,()=>{for(let j=0;j<Math.ceil(z/rowH);j++){let v=j*rowH/z,v2=Math.min(1,(j+1)*rowH/z),offset=j%2?.5:0;for(let k=-1;k<Math.ceil(w/colW)+1;k++){let u=(k+offset)*colW/w,u2=Math.min(1,u+colW/w);if(u2<=0||u>=1)continue;u=Math.max(0,u);let fq=faceQuad(x,y,w,h,z,side,u+.005,v+.018,u2-.009,v2-.012);poly(g,fq,mixColor(col,rng()<.5?'#344237':'#e5d8ae',.06+rng()*.13));}line(g,facePoint(x,y,w,h,z,side,0,v),facePoint(x,y,w,h,z,side,1,v),'#293c303b',.7)}});
 line(g,facePoint(x,y,w,h,z,side,0,1),facePoint(x,y,w,h,z,side,1,1),'#d4d1ae55',1);
}
function woodFace(g,x,y,w,h,z,side,col,detail,seed){
 let p=faceQuad(x,y,w,h,z,side,0,0,1,1);poly(g,p,col,'#3e3325',.75);if(!detail)return;let rng=artRand(seed+side*313);
 clipPoly(g,p,()=>{for(let j=0;j<z;j+=3){let v=j/z;line(g,facePoint(x,y,w,h,z,side,0,v),facePoint(x,y,w,h,z,side,1,v),'#62432e64',.6)}for(let i=0;i<Math.max(2,Math.floor(w/2));i++){let u=rng(),v=rng(),q=facePoint(x,y,w,h,z,side,u,v);rect(g,q[0],q[1],1+rng()*3,1,'#dec49845')}});
 let beam='#553f2e';for(let u of [.04,.5,.96])line(g,facePoint(x,y,w,h,z,side,u,0),facePoint(x,y,w,h,z,side,u,1),beam,2);
 for(let v of [.06,.95])line(g,facePoint(x,y,w,h,z,side,0,v),facePoint(x,y,w,h,z,side,1,v),beam,2);
 if(w>19){for(let i=0;i<2;i++)line(g,facePoint(x,y,w,h,z,side,i*.5+.05,.12),facePoint(x,y,w,h,z,side,i*.5+.44,.94),'#60432d',1.7)}
}
function artBlock(g,x,y,w,h,z,style,detail,seed){let stone=style!=='wood',p=style==='marble'?['#d9d4b9','#b1ad94','#918f80']:style==='dark'?['#a3a9a4','#737f7a','#586b69']:stone?['#b6b7a1','#a09e86','#777f70']:['#b79b72','#c5ad7d','#94734d'];for(let side of [-1,1]){if(stone)masonry(g,x,y,w,h,z,side,p[side<0?1:2],detail,seed);else woodFace(g,x,y,w,h,z,side,p[side<0?1:2],detail,seed)}diamond(g,x,y-z,w,h,p[0],'#3c493a')}
const ROOF_PALETTES={
 terracotta:['#ba7050','#92523d','#694337','#e3a375'],
 slate:['#718e98','#536c79','#344d60','#a9bdbe'],
 moss:['#7e8c59','#596c48','#3d5238','#b2b57a'],
 black:['#626e70','#475356','#303a3b','#a1a6a0'],
 thatch:['#d1b270','#a27e45','#755832','#ead39a'],
 indigo:['#7777ac','#525f94','#394572','#bdaed7'],
 gold:['#c99e50','#a87a3a','#735b36','#f1ce82']
};
function roofFace(g,p,pal,seed,detail,reverse=false){
 poly(g,p,pal[reverse?1:0],pal[2],.9);if(!detail)return;
 let rng=artRand(seed),[a,b,c,d]=p;clipPoly(g,p,()=>{let n=Math.max(3,Math.round(Math.hypot(a[0]-d[0],a[1]-d[1])/3.1));let m=Math.max(3,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/5));for(let j=0;j<n;j++){let t=j/n,t2=(j+1)/n,A=pt(a,d,t),B=pt(b,c,t),A2=pt(a,d,t2),B2=pt(b,c,t2);for(let i=-1;i<m;i++){let u=(i+(j%2)*.5)/m,u2=u+1/m;if(u2<=0||u>=1)continue;u=Math.max(0,u);u2=Math.min(1,u2);let q=[pt(A,B,u),pt(A,B,u2),pt(A2,B2,u2),pt(A2,B2,u)];poly(g,q,mixColor(pal[reverse?1:0],rng()<.58?pal[3]:pal[2],.04+rng()*.22));line(g,q[0],q[1],pal[2]+'88',.6);line(g,q[1],q[2],pal[2]+'66',.5)}}});
 line(g,a,b,pal[3]+'aa',.9);line(g,d,c,pal[2],1.15)
}
function artRoof(g,x,y,w,h,rise,color,season,detail,seed){
 let pal=ROOF_PALETTES[color]||ROOF_PALETTES.terracotta;w+=3;h+=1.5;
 let L=[x-w,y],T=[x,y-h],R=[x+w,y],D=[x,y+h],A=[x-w*.5,y-h*.5-rise],C=[x+w*.5,y+h*.5-rise];
 // gabled roof: near gable, two sloped shingle faces, raised ridge.
 poly(g,[R,D,C],pal[2],'#3c3b2f',1);
 roofFace(g,[A,C,D,L],pal,seed,detail,false);roofFace(g,[A,C,R,T],pal,seed+71,detail,true);
 line(g,A,C,pal[3],1.5);line(g,L,D,pal[2],1.5);line(g,D,R,pal[2],1.5);
 if(season==='Winter'){poly(g,[A,pt(A,C,.63),pt(pt(A,C,.63),D,.35),pt(A,L,.38)],'#e2e8dfd9');poly(g,[A,C,pt(C,R,.35),pt(A,T,.3)],'#eaf0e7c5');if(detail)for(let i=0;i<4;i++){let q=pt(L,D,i/6);rect(g,q[0],q[1],1,2+i%2,'#d4e4df')}}
}
function artWindow(g,x,y,s=1,style='normal',light=true){
 let w=Math.max(3,Math.round(6*s)),h=Math.max(5,Math.round(9*s)),left=x-w/2;
 if(style==='arch'){poly(g,[[left,y],[left,y-h+3],[x,y-h-1],[left+w,y-h+3],[left+w,y]],'#343a33','#575e50',.8);rect(g,left+1,y-h+3,w-2,h-4,light?'#e2ba6e':'#587c8a');rect(g,x-1,y-h+1,2,3,light?'#f7dc91':'#7198a3')}
 else{rect(g,left-1,y-h-1,w+2,h+2,'#4f4230');rect(g,left,y-h,w,h,light?'#dca65c':'#587c8a');rect(g,left+1,y-h+1,w-3,h-2,light?'#f4cd83':'#83a3a8')}
 rect(g,x,y-h+1,1,h-1,'#65503a');rect(g,left,y-h/2,w,1,'#71583b');rect(g,left-1,y,w+2,1,'#d0bd90');if(light&&g.hhLights){let tr=g.getTransform();let wx=x-1,wy=y-h*.7;g.hhLights.push({x:tr.a*wx+tr.c*wy+tr.e,y:tr.b*wx+tr.d*wy+tr.f})}}
function artDoor(g,x,y,w=6,h=13,stone=false){poly(g,[[x-w/2,y],[x-w/2,y-h+3],[x,y-h],[x+w/2,y-h+3],[x+w/2,y]],stone?'#39413b':'#654730','#3e372c',1);for(let i=1;i<3;i++)rect(g,x-w/2+i*w/3,y-h+4,1,h-4,'#2d322b70');rect(g,x+w*.2,y-5,1,2,'#d6b16f');rect(g,x-w/2-2,y+1,w+4,2,'#b4a284')}
function artBanner(g,x,y,c='#ad6249',size=1){rect(g,x-1,y-2,Math.round(9*size),2,'#b99d66');poly(g,[[x,y],[x+7*size,y],[x+7*size,y+13*size],[x+3.5*size,y+10*size],[x,y+13*size]],c,'#594735',.55);diamond(g,x+3.5*size,y+5*size,2*size,3*size,'#e0ca90')}
function artChimney(g,x,y,h=11,detail=true){artBlock(g,x,y,3.5,2,h,'dark',detail,255);diamond(g,x,y-h-1,5,3,'#8a9188','#3b453c');diamond(g,x,y-h-1,2.5,1.25,'#30352f')}
function artBarrel(g,x,y,s=1){artEllipse(g,x+1,y+1,4*s,2*s,'#1c2c2340');rect(g,x-3*s,y-6*s,6*s,6*s,'#8a633f');artEllipse(g,x,y-6*s,3*s,1.4*s,'#b28a55');rect(g,x-3*s,y-4*s,6*s,1*s,'#4e5040');rect(g,x-3*s,y-1*s,6*s,1*s,'#41483b');rect(g,x-1*s,y-5*s,1*s,4*s,'#d3a96a')}
function artCrate(g,x,y,s=1){artBlock(g,x,y,4*s,2*s,5*s,'wood',false,1);line(g,[x-3*s,y-4*s],[x,y-1*s],'#a88754',1)}
function artFence(g,x,y,w,h,detail=true){for(let side of [-1,1]){let a=[x+side*w,y],b=[x,y+h];for(let z of [3,7])line(g,[a[0],a[1]-z],[b[0],b[1]-z],'#92764d',1.35);let n=Math.max(2,Math.ceil(w/9));for(let i=0;i<=n;i++){let p=pt(a,b,i/n);rect(g,p[0]-1,p[1]-9,2,10,'#b99b64');rect(g,p[0]-1,p[1]-10,2,1,'#dfbd84')}}}
function artFlowerBed(g,x,y,w,seed,season){let rng=artRand(seed);artEllipse(g,x,y,w,w*.35,'#6b5a3d');for(let i=0;i<Math.ceil(w*1.5);i++){let xx=x+(rng()-.5)*w*1.7,yy=y+(rng()-.5)*w*.55;rect(g,xx,yy-2,1,3,'#718d4b');rect(g,xx-1,yy-3,2,2,season==='Autumn'?'#db9254':['#e2c582','#c6a3ba','#e4ddc2'][i%3])}}
function artHouse(g,x,y,w,h,z,o){let {stone=false,roof='terracotta',detail=true,season='Summer',seed=1,vestibule=false,banner=false,chimney=true,trim=false}=o;
 artBlock(g,x,y,w+1,h+1,3,'dark',detail,seed+2);artBlock(g,x,y-2,w,h,z,stone?'stone':'wood',detail,seed);
 let h0=y-2;let d=facePoint(x,h0,w,h,z,1,.55,0);artDoor(g,d[0],d[1],Math.max(5,Math.min(10,w*.31)),Math.min(z*.8,15),stone);
 let cnt=Math.max(1,Math.floor(w/13));for(let i=0;i<cnt;i++){let p=facePoint(x,h0,w,h,z,-1,(i+.55)/cnt,.31);artWindow(g,p[0],p[1],Math.min(1,w/20),stone?'arch':'normal')}
 if(w>22){let p=facePoint(x,h0,w,h,z,1,.16,.45);artWindow(g,p[0],p[1],.9,stone?'arch':'normal')}
 if(z>24){for(let side of [-1,1])for(let i=0;i<cnt;i++){let p=facePoint(x,h0,w,h,z,side,(i+.5)/cnt,.72);artWindow(g,p[0],p[1],.8,stone?'arch':'normal')}}
 if(trim){for(let side of [-1,1])line(g,facePoint(x,h0,w,h,z,side,0,.84),facePoint(x,h0,w,h,z,side,1,.84),'#d8c8a2',2)}
 artRoof(g,x,h0-z,w,h,Math.max(7,w*.47),roof,season,detail,seed);
 if(chimney&&w>12)artChimney(g,x+w*.28,h0-z-h*.45-w*.14,9+Math.floor(w/10),detail);
 if(banner)artBanner(g,x+w*.55,h0-z*.6,'#a85143',Math.min(1.2,w/21));
 if(detail&&vestibule){artBarrel(g,x+w*.55,y+h*.43,.7);artCrate(g,x+w*.38,y+h*.69,.7)}
}
function artTower(g,x,y,w,height,style,lv,o){let {detail,season,seed}=o,z=height+Math.min(20,lv)*.35,arc=style==='arcane'||style==='sanctum',pal=style==='palace',pointed=arc||style==='cathedral'||pal;
 artBlock(g,x,y,w+2,(w+2)*.49,4,'dark',detail,seed);artBlock(g,x,y-2,w,w*.5,z,pal?'marble':'stone',detail,seed+4);
 for(let i=0;i<Math.max(1,Math.floor(z/15));i++){artWindow(g,x-w*.5,y-5-(i+.45)*13+w*.23,.72,'arch');if(i%2===0&&w>11)artWindow(g,x+w*.45,y-6-(i+.45)*13+w*.2,.65,'arch')}
 artBlock(g,x,y-z,w+3,(w+3)*.48,4,pal?'marble':'stone',detail,seed+9);
 if(pointed){let p=ROOF_PALETTES[arc?'indigo':pal?'gold':'slate'],r=w+4,top=[x,y-z-r*1.55];poly(g,[[x-r,y-z],top,[x,y-z+r*.5]],p[0],p[2],1);poly(g,[[x,y-z+r*.5],top,[x+r,y-z]],p[1],p[2],1);
 if(detail)for(let j=1;j<=5;j++){let t=j/6;line(g,pt(top,[x-r,y-z],t),pt(top,[x,y-z+r*.5],t),p[3]+'66',.8);line(g,pt(top,[x,y-z+r*.5],t),pt(top,[x+r,y-z],t),p[2]+'99',.8)}
 if(season==='Winter')poly(g,[top,pt(top,[x-r,y-z],.4),pt(top,[x,y-z+r*.5],.55)],'#e6ede2b8');rect(g,x-1,top[1]-5,2,6,'#d9c38a');if(arc)diamond(g,x,top[1]-8,3,5,'#c5b8e9');else diamond(g,x,top[1]-6,2,3,'#e3ca85')
 }else{diamond(g,x,y-z-4,w,w*.48,'#6e7768');for(let [sx,sy] of [[-1,0],[-.5,-.5],[0,-1],[.5,-.5],[1,0],[.5,.5],[0,1],[-.5,.5]])artBlock(g,x+sx*(w+1),y-z+sy*(w*.5),3,1.5,5,'stone',detail,seed+18);if(w>10)artBanner(g,x-w*.53,y-z+8,'#8e5c43',.85)}
}
function artCrop(g,x,y,w,h,style,season,detail,seed){
 diamond(g,x,y,w,h,season==='Winter'?'#a1a38a':'#856749','#665b42');let rng=artRand(seed);
 let rows=Math.max(4,Math.ceil(w/8));for(let i=0;i<rows;i++){let u=(i+.5)/rows;let a=[x-w+u*w,y+u*h],b=[x+u*w,y-h+u*h];line(g,a,b,'#503f2d',2);for(let j=0;j<Math.max(5,rows);j++){let t=(j+.6)/Math.max(5,rows),q=pt(a,b,t),xx=q[0],yy=q[1];if(season==='Winter'){rect(g,xx-2,yy-1,4,1,'#dae2d3a0');continue}let colors=style==='garden'?['#6e9d4e','#9abd6d','#c4aa90']:season==='Spring'?['#779a51','#a2b85b','#cfce7b']:['#d5b96c','#e0c97f','#9c8444'];if(detail){rect(g,xx,yy-4,1,5,colors[2]);rect(g,xx-2,yy-5,2,2,colors[1]);rect(g,xx+1,yy-3,2,2,colors[0]);if(rng()>.7)rect(g,xx-1,yy-6,2,2,colors[1])}else rect(g,xx,yy-3,2,4,colors[0])}}
 artFence(g,x,y,w,h,detail);if(detail){artBarrel(g,x+w*.66,y+h*.2,.72);artCrate(g,x-w*.67,y+h*.22,.63)}
}
function artRock(g,x,y,v,detail=true,season='Summer'){
 let rng=artRand(v),n=6+v%8,h=5+(v>>>3)%8;artShadow(g,x,y,n+3,4,detail);poly(g,[[x-n,y],[x-n*.65,y-h*.7],[x-1,y-h],[x+n*.6,y-h*.75],[x+n,y],[x+n*.3,y+3],[x-n*.4,y+4]],'#829185','#465b50',.8);poly(g,[[x-1,y-h],[x+n*.6,y-h*.75],[x+n,y],[x+n*.3,y+3],[x+1,y-2]],'#62766b');poly(g,[[x-n*.65,y-h*.7],[x-1,y-h],[x+n*.6,y-h*.75],[x+1,y-2],[x-n*.45,y-2]],season==='Winter'?'#d4e0d8':'#aeb6a4');if(detail){for(let i=0;i<9;i++){let xx=x+(rng()-.5)*n*1.2,yy=y-rng()*h*.6;rect(g,xx,yy,2+rng()*2,1,rng()<.5?'#d5d6be65':'#4a665369')}line(g,[x-2,y-h+2],[x-4,y-h*.35],'#d3d2bf',.65);line(g,[x+1,y-2],[x+n*.28,y+1],'#455c50',.8);if(season!=='Winter'){for(let i=0;i<4;i++){let xx=x-n*.75+i*n*.32;rect(g,xx,y+1+(i%2),2,1,'#60834a')}}}
}
function artTree(g,x,y,v,kind,season,detail){
 let rng=artRand(v),pine=kind==='pine',w=pine?11+v%5:12+v%7,h=pine?39+v%19:33+v%14;
 artShadow(g,x,y,w+3,w*.43,detail);
 rect(g,x-2,y-16,5,16,'#5e4730');rect(g,x-1,y-17,1,16,'#bc9560');if(detail){for(let i=0;i<4;i++)line(g,[x-2,y-3-i*3],[x+1,y-4-i*3],'#473e2d88',.6);rect(g,x+1,y-12,1,10,'#473b2b');line(g,[x-1,y-5],[x-7,y-12],'#8b6f44',1.2);line(g,[x+1,y-8],[x+6,y-17],'#8b6f44',1.2);poly(g,[[x-2,y-2],[x-8,y+2],[x-4,y-2],[x-2,y-8]],'#725a39');poly(g,[[x+2,y-3],[x+7,y+1],[x+5,y-5],[x+2,y-12]],'#59492f')}
 let cols=season==='Winter'?['#375b4d','#58766b','#789188','#d4e2d4']:season==='Autumn'&&!pine?['#76613c','#a77c3e','#ca9349','#e0b763']:pine?['#294e3e','#3b684d','#55815b','#8a9d67']:season==='Spring'?['#365c3d','#548148','#79a45b','#a9bf77']:['#315b3f','#42784b','#6e9756','#97ae65'];
 if(pine){for(let j=0;j<5;j++){let f=j/5,yy=y-8-j*h*.14,ww=w*(1-f*.77);let p=[[x,yy-h*.41],[x-ww,yy+3],[x-ww*.56,yy+3],[x-ww*.4,yy+7],[x,yy+9],[x+ww*.52,yy+5],[x+ww,yy+3]];poly(g,p,cols[1],cols[0],.6);poly(g,[[x,yy-h*.41],[x,yy+9],[x+ww*.52,yy+5],[x+ww,yy+3]],cols[0]);poly(g,[[x,yy-h*.35],[x-ww*.45,yy-1],[x-ww*.15,yy+2]],cols[2]);if(season==='Winter')poly(g,[[x,yy-h*.26],[x-ww*.6,yy],[x-ww*.25,yy+2],[x,yy-1],[x+ww*.24,yy+2]],cols[3]);if(detail)for(let i=0;i<5;i++){let xx=x+(rng()-.5)*ww*1.3,dy=yy-rng()*h*.17;rect(g,xx,dy,2+rng()*3,1,rng()<.5?cols[2]:cols[0])}}}
 else if(season==='Winter'&&v%3===0){for(let side of [-1,1])for(let i=0;i<4;i++){let yy=y-12-i*5,xx=x+side*(w-i*1.5);line(g,[x,yy],[xx,yy-9],'#796646',2);line(g,[xx,yy-9],[xx+side*3,yy-17],'#98876b',1)}rect(g,x-1,y-h,3,h-10,'#866f4b');rect(g,x-2,y-h,3,6,'#dbe4d9')}
 else{let clusters=[[-.5,-.46,.68],[.46,-.5,.75],[-.62,-.72,.62],[.55,-.77,.66],[0,-.65,.93],[-.3,-.96,.65],[.25,-1,.64],[-.05,-1.14,.48]];
 for(let j=0;j<clusters.length;j++){let [ox,oy,r]=clusters[j],xx=x+ox*w,yy=y+oy*h,ww=w*r,hh=ww*.88;let p=[[xx-ww,yy],[xx-ww*.77,yy-hh*.65],[xx-ww*.24,yy-hh],[xx+ww*.46,yy-hh*.85],[xx+ww,yy-hh*.16],[xx+ww*.76,yy+hh*.61],[xx+ww*.22,yy+hh],[xx-ww*.52,yy+hh*.66]];poly(g,p,cols[j<2?0:j<5?1:2]);if(detail)clipPoly(g,p,()=>{for(let i=0;i<Math.ceil(ww*1.8);i++){let px=xx+(rng()-.5)*ww*1.8,py=yy+(rng()-.5)*hh*1.8;rect(g,px,py,1+rng()*3,1+rng()*2,rng()<.36?cols[3]+'bb':cols[rng()<.5?0:1]+'a0');if(i%5===0){rect(g,px-1,py-1,2,1,cols[3]+'99');rect(g,px+1,py+1,2,1,cols[0]+'66')}}});if(season==='Winter'&&j>3)poly(g,[p[1],p[2],p[3],pt(p[3],p[4],.4),[xx,yy]],'#dbe6dbc8')}
 }
}
function artLog(g,x,y,len=15){poly(g,[[x,y-3],[x+len,y-3-len*.28],[x+len,y+2-len*.28],[x,y+2]],'#8c633e','#604c35',.6);artEllipse(g,x+len,y-len*.28,2.5,2.8,'#c6a16b');artEllipse(g,x+len,y-len*.28,1.2,1.3,'#8f714a');line(g,[x,y-2],[x+len,y-2-len*.28],'#c39a64',.75)}
function buildingTier(b){let lv=b.level||1;if(b.type==='hall')return lv>=75?6:lv>=50?5:lv>=25?4:lv>=15?3:lv>=8?2:lv>=4?1:0;return lv>=15?3:lv>=10?2:lv>=5?1:0}
function artBuilding(g,b,season,detail,variant=0){
 let d=B[b.type],s=d.size,st=d.style,t=buildingTier(b),lv=b.level,w=TW*s*.82,h=TH*s*.79,seed=hash(b.type.length,variant+17,t+13),z=13+t*5,stone=t>=2||['manor','temple','cathedral','castle','palace','sanctum','arcane','gate','tower','wall'].includes(st),roof=stone?'slate':st==='inn'?'moss':st==='smith'?'black':b.type==='hunt'?'moss':b.type==='weaver'?'thatch':variant===2?'thatch':'terracotta';
 if(b.type==='hunt')roof='moss';if(b.type==='weaver')roof='terracotta';if(b.type==='apothecary')roof='indigo';if(b.type==='library'||b.type==='university')roof='moss';if(b.type==='inn')roof='moss';if(isWaterfront(b.type)||st==='bridge'){artMaritime(g,b,season,detail,variant);return}if(st==='road'){diamond(g,0,0,TW+.2,TH+.2,season==='Winter'?'#a7aaa0':'#9e9679');let rng=artRand(seed);clipPoly(g,isoQuad(0,0,TW,TH),()=>{if(detail)for(let row=-4;row<=4;row++)for(let col=-4;col<=4;col++){let xx=col*6+row%2*3,yy=row*3;rect(g,xx,yy,5,2,mixColor('#aca58a',rng()<.5?'#625d4b':'#e2d9bd',rng()*.33))}});return}
 artShadow(g,0,1,w+4,h+2,detail);
 if(st==='fire'){diamond(g,0,0,16,8,'#766b50');for(let i=0;i<10;i++){let a=i*Math.PI/5;artRock(g,Math.cos(a)*9,Math.sin(a)*4,20+i,false,'Summer')}artLog(g,-6,-1,11);artLog(g,-4,3,11);return}
 if(st==='farm'||st==='garden'){artCrop(g,0,1,w,h,st,season,detail,seed);if(s>1)artHouse(g,-w*.38,-h*.36,w*.3,h*.26,9+t*2,{stone:t>=2,roof:'thatch',detail,season,seed,chimney:false});else if(detail)artBarrel(g,w*.48,h*.26,.7);return}
 if(st==='pond'){diamond(g,0,0,w,h,'#a49a72');diamond(g,0,0,w*.86,h*.83,season==='Winter'?'#91b2b9':'#477f86','#3d676d');for(let i=0;i<4;i++){let xx=-w*.55+i*w*.31;rect(g,xx,-2+(i%2)*4,5,1,'#a4c5b7');rect(g,xx-1,4,1,4,'#98a768')}artBlock(g,w*.45,h*.3,w*.29,h*.2,3,'wood',detail,seed);if(detail){artBarrel(g,w*.45,h*.3,.65);artCrate(g,w*.17,h*.48,.65)}return}
 if(st==='quarry'||st==='mine'){diamond(g,0,0,w,h,'#8b8873','#6e755c');for(let i=0;i<6;i++)artRock(g,(i%3-1)*w*.45,(Math.floor(i/3)-.5)*h*.8,seed+i*611,detail,season);if(st==='mine'){artBlock(g,1,-4,w*.5,h*.37,16,'dark',detail,seed);artDoor(g,4,4,11,14,true);artRoof(g,1,-20,w*.52,h*.35,8,'black',season,detail,seed);for(let i=0;i<5;i++){line(g,[-w*.12+i*2,3+i*1.4],[w*.38+i*2,9+i*1.4],'#c3b18e',1)}artCrate(g,-w*.4,h*.6,1)}return}
 if(st==='lumber'){artHouse(g,-w*.16,-h*.25,w*.67,h*.63,12+t*3,{stone:t>=2,roof:'thatch',detail,season,seed,chimney:false});for(let i=0;i<4+t;i++)artLog(g,-w*.2+i%3*4,3+Math.floor(i/3)*3,14);artRock(g,-w*.55,h*.4,seed,false,season);return}
 if(st==='market'){diamond(g,0,0,w,h,'#a18d69');for(let i of [-1,1]){let xx=i*w*.43;artBlock(g,xx,2,w*.29,h*.29,6,'wood',detail,seed+i);let p=isoQuad(xx,-11,w*.32,h*.33);poly(g,p,i>0?'#bdbb88':'#b75842','#5e4b35',1);for(let k=-2;k<=2;k++){let a=k*w*.1;line(g,[xx+a,-11-h*.25],[xx+a+w*.12,-11+h*.25],i>0?'#527d7e':'#e8c283',3)}rect(g,xx-10,-7,2,9,'#654b30');rect(g,xx+9,-7,2,9,'#654b30');artCrate(g,xx-3,7,1)}if(detail)artBarrel(g,0,h*.8,.8);return}
 if(st==='storehouse'||st==='granary'||st==='treasury'){
 let treasury=st==='treasury',granary=st==='granary';let sRoof=treasury?'slate':granary?'thatch':'terracotta';
 diamond(g,0,1,w,h,season==='Winter'?'#c3cdbf':'#9b946e','#707a5c');
 artHouse(g,0,-h*.1,w*.79,h*.7,18+t*4,{stone:treasury||t>=2,roof:sRoof,detail,season,seed,chimney:false,trim:treasury,vestibule:true});
 if(granary){for(let i=0;i<3;i++){let xx=-w*.58+i*w*.48,yy=h*.5+(i%2)*3;artBarrel(g,xx,yy,.85);rect(g,xx-2,yy-7,4,2,'#d6c68c')}}
 else if(treasury){artBanner(g,-w*.45,-h*.1-15,'#b19652',1.2);artBlock(g,w*.48,h*.37,6,3,7,'dark',detail,seed);rect(g,w*.48-2,h*.37-5,4,2,'#dfc171')}
 else{for(let i=0;i<3;i++)artCrate(g,-w*.55+i*5,h*.5-i*.7,.8);artBarrel(g,w*.55,h*.45,.7)}
 return}
 if(st==='wall'){artBlock(g,0,0,w,h*.46,18+t*3,'stone',detail,seed);for(let i=-2;i<=2;i++){artBlock(g,i*w*.35,Math.abs(i)*2-17-t*3,w*.105,2.6,6,'stone',detail,seed+i)}return}
 if(st==='tower'||st==='arcane'){artTower(g,0,0,w*.61,27+s*8+t*7,st,lv,{detail,season,seed});if(st==='arcane')for(let i=0;i<3;i++){let xx=(i-1)*w*.58,yy=h*.45;artBlock(g,xx,yy,4,2,9,'stone',detail,seed);diamond(g,xx,yy-12,3,5,'#adade5')}return}
 if(st==='gate'){
 artBlock(g,0,0,w,h,4,'stone',detail,seed);let a=w*.65;
 for(let side of [-1,1])artTower(g,side*a,-h*.05,w*.25,38+t*6,'tower',lv,{detail,season,seed:seed+side});
 artBlock(g,0,-h*.22,w*.52,h*.28,30+t*5,'stone',detail,seed);
 // Recessed gateway, stone voussoirs and raised portcullis.
 let yy=h*.24,archW=w*.41,archH=24+t*3;poly(g,[[-archW/2,yy],[-archW/2,yy-archH+6],[0,yy-archH],[archW/2,yy-archH+6],[archW/2,yy]],'#293a33','#c2bea4',2);
 for(let j=-2;j<=2;j++)line(g,[j*archW/5,yy-archH+7],[j*archW/5,yy-4],'#737b70',1);
 for(let i=-2;i<=2;i++)artBlock(g,i*w*.19,-29-t*5+Math.abs(i)*1.8,w*.065,2.5,6,'stone',detail,seed+i);
 artBanner(g,-w*.36,-h*.1-20,'#a55d46',1);artBanner(g,w*.22,h*.05-20,'#a55d46',1);return
 }
 if(['castle','palace','cathedral','sanctum'].includes(st)){
 let arc=st==='sanctum',cat=st==='cathedral',pal=st==='palace',gate=st==='gate',a=w*.68,stoneStyle=pal?'marble':'stone',spire=arc?'sanctum':cat?'cathedral':pal?'palace':'tower';
 artBlock(g,0,0,w,h,5,stoneStyle,detail,seed);
 // Back towers and rear enclosure.
 artTower(g,0,-h*.74,w*.24,40+t*7+s*5,spire,lv,{detail,season,seed:seed+1});
 for(let side of [-1,1])artTower(g,side*a,-h*.25,w*.21,33+s*3+t*6,spire,lv,{detail,season,seed:seed+side});
 artHouse(g,0,-h*.19,w*.58,h*.47,25+s*4+t*6,{stone:true,roof:arc?'indigo':pal?'gold':'slate',detail,season,seed,chimney:false,trim:true,banner:true});
 // Broad front curtain wall and central gate.
 for(let side of [-1,1]){let xx=side*w*.3;artBlock(g,xx,h*.47,w*.3,h*.22,19+t*3,stoneStyle,detail,seed+side*2);for(let i=-1;i<=1;i++)artBlock(g,xx+i*w*.15,h*.47-19-t*3+Math.abs(i)*2,w*.06,2.5,5,stoneStyle,detail,seed+i)}
 artBlock(g,0,h*.63,w*.23,h*.19,20+t*3,stoneStyle,detail,seed+4);artDoor(g,0,h*.83,w*.23,Math.min(24,18+t*3),true);if(detail){artBanner(g,-w*.2,h*.55-15,'#b36a49',1.1);artBanner(g,w*.12,h*.75-15,'#b36a49',1.1)}
 for(let side of [-1,1])artTower(g,side*w*.6,h*.52,w*.19,29+s*4+t*5,gate?'tower':spire,lv,{detail,season,seed:seed+side*7});
 if(cat||arc)artTower(g,0,-h*.38,w*.16,55+s*7+t*7,arc?'arcane':'cathedral',lv,{detail,season,seed:seed+98});
 if(st==='castle'&&b.type==='bastion'){artTower(g,-w*.23,h*.05,w*.14,51+t*9,'tower',lv,{detail,season,seed:seed+69});artTower(g,w*.23,h*.05,w*.14,51+t*9,'tower',lv,{detail,season,seed:seed+70})}
 return}
 let big=['hall','manor','temple','barracks','outpost','inn','mill','kiln','smith'].includes(st),huge=b.type==='hall'&&t>=4;
 diamond(g,0,1,w,h,season==='Winter'?'#c1caba':'#8e926a','#65714e');if(detail){let rng=artRand(seed);clipPoly(g,isoQuad(0,1,w,h),()=>{for(let i=0;i<20*s;i++){let x=(rng()-.5)*w*1.8,y=(rng()-.5)*h*1.7;rect(g,x,y,1+rng()*3,1,rng()<.5?'#d5c6a45c':'#4b63424b')}});diamond(g,w*.35,h*.5,Math.max(4,w*.19),Math.max(2,h*.2),'#b3a58a','#7d8060')}
 if(big&&s>1)artHouse(g,-w*.43,-h*.14,w*.4,h*.36,z*.65,{stone,roof,detail,season,seed,chimney:st==='smith'});
 artHouse(g,0,-h*.09,w*.78,h*.71,z+(big?9:0),{stone,roof,detail,season,seed,vestibule:detail,banner:['hall','barracks','outpost','inn'].includes(st),chimney:st!=='temple',trim:stone&&t>=2});
 if(st==='mill'){
 let cx=-w*.05,cy=-z-14;rect(g,cx-2,cy-15,4,31,'#816443');rect(g,cx-15,cy-2,31,4,'#816443');for(let i=0;i<4;i++){let a=i*Math.PI/2,xx=Math.cos(a),yy=Math.sin(a);poly(g,[[cx+xx*5-yy*2,cy+yy*5+xx*2],[cx+xx*18-yy*2,cy+yy*18+xx*2],[cx+xx*18+yy*5,cy+yy*18-xx*5],[cx+xx*5+yy*5,cy+yy*5-xx*5]],'#decba3','#735d3f',.7)}diamond(g,cx,cy,4,4,'#aa8858')}
 if(st==='temple'){artTower(g,w*.48,-h*.3,w*.17,26+t*3,'cathedral',lv,{detail,season,seed});}
 if(st==='smith'||st==='kiln'){artChimney(g,w*.48,-z*.65,15+t*2,detail);artCrate(g,-w*.46,h*.38,1);rect(g,-w*.32,h*.42-5,8,3,'#646d67');rect(g,-w*.27,h*.42-3,4,5,'#444b43')}
 if(st==='barracks'||st==='outpost'){artFence(g,0,1,w,h);for(let side of [-1,1])artBanner(g,side*w*.58,-h*.4,'#a46148',1)}
 if(b.type==='hall'&&t>=2){artTower(g,-w*.48,-h*.3,w*.18,28+t*6,huge?'tower':'cathedral',lv,{detail,season,seed});if(huge)artTower(g,w*.48,-h*.3,w*.18,28+t*6,'tower',lv,{detail,season,seed:seed+8})}
 if(b.type==='hunt'){let xx=-w*.55,yy=h*.44;rect(g,xx-5,yy-12,2,13,'#825e3e');rect(g,xx+6,yy-12,2,13,'#825e3e');line(g,[xx-4,yy-11],[xx+7,yy-11],'#c1a872',2);poly(g,[[xx-4,yy-9],[xx+5,yy-9],[xx+3,yy-2],[xx,yy-3],[xx-3,yy]],'#b48755');line(g,[xx-2,yy-12],[xx-6,yy-16],'#dbca9c',1);line(g,[xx+3,yy-12],[xx+7,yy-16],'#dbca9c',1)}
 if(b.type==='weaver'){let xx=-w*.55,yy=h*.47;rect(g,xx-5,yy-12,2,13,'#9a754f');rect(g,xx+6,yy-12,2,13,'#9a754f');line(g,[xx-4,yy-11],[xx+7,yy-11],'#b99d6b',2);for(let i=0;i<3;i++)rect(g,xx-4+i*4,yy-9,4,7,['#bd8f8a','#d0b675','#8eaaa8'][i])}
 if(b.type==='apothecary'){artFlowerBed(g,-w*.47,h*.4,w*.25,seed,season);for(let i=0;i<3;i++){let xx=w*.39+i*3,yy=h*.46;rect(g,xx,yy-6,2,2,'#d2cba0');artEllipse(g,xx+1,yy-3,2,3,['#7ba888','#c1b0d9','#b0ba68'][i])}}
 if(b.type==='inn'){let xx=w*.6,yy=-z*.65;rect(g,xx-1,yy-7,2,14,'#59472f');rect(g,xx,yy-5,9,2,'#705137');rect(g,xx+3,yy-4,8,8,'#826039');rect(g,xx+5,yy-2,4,4,'#e4c785')}
 if(b.type==='kiln'){let xx=-w*.47,yy=h*.44;artBlock(g,xx,yy,8,4,11,'dark',detail,seed);poly(g,[[xx-8,yy-11],[xx,yy-18],[xx+8,yy-11],[xx,yy-8]],'#ab957b','#625c4d',.7);rect(g,xx-2,yy-7,5,7,'#303631');rect(g,xx-1,yy-5,3,4,'#ca7447')}
 if(b.type==='library'){artBanner(g,-w*.53,-z*.7,'#587b79',1);artCrate(g,-w*.53,h*.41,.8)}
 if(detail&&['house','manor','hall','inn'].includes(st)){artFlowerBed(g,-w*.48,h*.53,w*.2,seed,season);artBarrel(g,w*.62,h*.3,.8)}
}
function spriteBuilding(b,season='Summer',detail=true,res=1){
 let d=B[b.type],size=d.size,t=buildingTier(b),variant=b.type==='bridge'&&Number.isInteger(b.x)?(b.axis??bridgeAxis(b.x,b.y)):hash(b.x||0,b.y||0,b.type.length)%3,wide=56*size+24,high=96+40*size+t*8,origin=[wide/2,high-TH*size-12],bw=wide*res,bh=high*res,k='b/'+b.type+'/'+t+'/'+variant+'/'+season+'/'+Number(detail)+'/'+res;
 let c=artCached(k,bw,bh,g=>{g.hhLights=[];g.scale(res,res);g.translate(...origin);artBuilding(g,{...b,level:b.type==='hall'?[1,4,8,15,25,50,75][t]:[1,5,10,15][t]},season,detail,variant);let points=g.hhLights;
 try{let pixels=g.getImageData(0,0,bw,bh).data;points=points.filter(p=>{let xx=Math.round(p.x),yy=Math.round(p.y);if(xx<1||yy<1||xx>=bw-1||yy>=bh-1)return false;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){let i=((yy+dy)*bw+xx+dx)*4,r=pixels[i],g1=pixels[i+1],bl=pixels[i+2];if(r>155&&g1>90&&r>g1+8&&g1>bl+14)return true}return false})}catch(e){}g.canvas.hhLights=points.map(p=>({x:p.x/res,y:p.y/res}))});return{c,ox:origin[0],oy:origin[1],res}
}
function spriteNatural(o,season,detail,res=1){let v=o.v%12,kind=o.kind,k='n/'+kind+'/'+v+'/'+season+'/'+Number(detail)+'/'+res;let c=artCached(k,64*res,100*res,g=>{g.scale(res,res);g.translate(32,83);if(kind==='rock')artRock(g,0,0,v*521+71,detail,season);else artTree(g,0,0,v*791+35,kind,season,detail)});return{c,ox:32,oy:83,res}}
const OUTFIT={
 Laborer:['#b1a783','#74654b','none'],Woodsman:['#638253','#354f37','axe'],Farmer:['#b89b58','#6f653d','hoe'],Mason:['#81948b','#506861','hammer'],Hunter:['#7c8a50','#485b3a','bow'],Herbalist:['#75986c','#426e48','satchel'],Fisher:['#7096a3','#486e7b','rod'],Carpenter:['#ad8e58','#735339','axe'],Miner:['#9b9a88','#646157','pick'],Merchant:['#b07856','#72493e','satchel'],Stonemason:['#b1aa90','#6e7566','hammer'],Smith:['#898f8c','#503f31','hammer'],Weaver:['#b090a5','#765b75','satchel'],Scholar:['#8095a9','#465f75','book'],Alchemist:['#809580','#4b695a','flask'],Sage:['#c1ad7f','#826f4e','book'],Warrior:['#a0a9a8','#596973','sword'],Guard:['#82969b','#4e626d','shield'],Scout:['#8b9367','#526444','bow'],Archer:['#91a779','#4d6c4f','bow'],Cleric:['#d3ceaa','#8d876b','staff'],Mage:['#9796cb','#555c9a','staff'],Knight:['#bfc5c0','#657681','shield'],Paladin:['#d7c08b','#94794b','sword'],Archmage:['#a6a1e3','#665aab','staff'],Champion:['#c8a46d','#82634d','sword']
};
function artPerson(g,p,frame,dir,detail){let tier=Math.floor((p.level-1)/20),out=OUTFIT[p.role]||OUTFIT.Laborer,[col,dark,tool]=out,skin=['#e2b88a','#d6a47b','#ac805b','#c69667'][p.id%4],hair=['#513f30','#977247','#3b382d','#b8ab82'][Math.floor(p.id/5)%4],stride=frame<2?frame%2:0;
 artShadow(g,0,0,4.5,2,detail);rect(g,-3,-6+stride,2,6,'#3d4740');rect(g,1,-6+(1-stride),2,6,'#333e36');rect(g,-3,0+stride,3,1,'#282e2a');rect(g,1,1-stride,3,1,'#282e2a');if(detail){rect(g,-3,-4+stride,1,3,'#677363');rect(g,1,-4+(1-stride),1,3,'#596659')}
 let robe=['Cleric','Mage','Sage','Archmage','Scholar','Alchemist'].includes(p.role);
 poly(g,[[-3,-15],[3,-15],[robe?5:4,-6],[-(robe?5:4),-6]],col,'#3c493b',.6);rect(g,-3,-12,2,5,dark);rect(g,2,-12,2,5,mixColor(col,'#ece0bd',.18));rect(g,-4,-8,8,1,'#4b4937');rect(g,-1,-8,2,1,'#d6b978');if(detail){rect(g,-5,-14,2,6+stride,dark);rect(g,4,-14,2,6+(1-stride),col);rect(g,-5,-8+stride,2,2,skin);rect(g,4,-8+(1-stride),2,2,skin);rect(g,-2,-14,1,5,mixColor(col,'#eaddb4',.27));rect(g,1,-13,1,4,dark)}rect(g,-3,-20,6,6,skin);rect(g,-3,-21,6,2,hair);rect(g,-4,-19,1,4,hair);rect(g,dir>0?1:-2,-17,1,1,'#3b362b');if(detail){rect(g,-2,-18,2,1,mixColor(skin,'#f3dfbb',.35));rect(g,dir>0?2:-3,-16,1,1,mixColor(skin,'#654833',.35));rect(g,-1,-15,2,1,mixColor(skin,'#865744',.4))}
 if(['Warrior','Knight','Guard','Paladin','Champion'].includes(p.role)){rect(g,-4,-21,8,3,'#b3bcb3');rect(g,-4,-19,2,5,'#74877f');rect(g,3,-19,1,5,'#899b96');if(detail){rect(g,-4,-14,2,4,'#c4c9b9');rect(g,2,-14,2,4,'#c4c9b9')}}
 else if(robe){poly(g,[[-5,-19],[0,-25],[5,-19]],dark,'#4b5264',.7);rect(g,-5,-19,10,1,col)}
 else if(['Farmer','Fisher','Hunter','Scout','Woodsman'].includes(p.role)){rect(g,-4,-21,8,2,dark);rect(g,-5,-19,10,1,col)}
 if(tier>=1||p.gear>=5){rect(g,-3,-14,6,1,'#d8bb78');rect(g,-2,-7,4,1,'#e2c27d')}
 if(tier>=3||p.gear>=15)poly(g,[[-4,-14],[-6,-7],[-5,-3],[-1,-7]],'#984e43');
 if(!detail)return;let xx=dir*(frame===3?7:5),swing=frame===3?4:0;
 if(['sword','axe','hoe','pick','hammer','staff','rod'].includes(tool)){line(g,[xx,-5],[xx+dir,-19+swing],'#725635',1.5);if(tool==='sword'){line(g,[xx+dir,-10],[xx+dir*2,-23],'#d3d9d1',2);rect(g,xx-2,-11,5,1,'#d6bd84')}else if(tool==='staff'){diamond(g,xx+dir,-20,2,3,p.role==='Cleric'?'#e7cf88':'#b8ace8')}else if(tool==='axe'||tool==='pick'||tool==='hammer'||tool==='hoe'){rect(g,xx-2,-19+swing,5,3,'#aab2ac')}else line(g,[xx+dir,-19],[xx+dir*4,-10],'#d8d0a7',.7)}
 else if(tool==='bow'){g.strokeStyle='#c3a26b';g.lineWidth=1.3;g.beginPath();g.moveTo(xx,-21);g.quadraticCurveTo(xx+dir*6,-13,xx,-5);g.stroke();line(g,[xx,-21],[xx,-5],'#ead8b0',.7)}
 else if(tool==='shield'){poly(g,[[xx-3,-15],[xx+3,-15],[xx+3,-8],[xx,-5],[xx-3,-8]],'#627c8a','#dad0ad',1);diamond(g,xx,-11,1.5,2,'#e3c377')}
 else if(tool==='book')rect(g,xx-2,-14,5,7,'#ab7150');else if(tool==='flask'){rect(g,xx,-15,2,3,'#a5c3b0');artEllipse(g,xx+1,-10,2.5,3,'#7aa795')}else if(tool==='satchel')rect(g,xx-2,-10,5,5,'#99704a')
}
function spritePerson(p,frame,dir,detail,res=1){let stage=Math.floor((p.level-1)/20),gear=Math.floor((p.gear||0)/5),variant=p.id%4+4*(Math.floor(p.id/5)%4),k='p/'+p.role+'/'+stage+'/'+gear+'/'+variant+'/'+frame+'/'+dir+'/'+Number(detail)+'/'+res;let c=artCached(k,30*res,36*res,g=>{g.scale(res,res);g.translate(15,31);artPerson(g,p,frame,dir,detail)});return{c,ox:15,oy:31,res}}


// Original compact landmarks make raid destinations recognizable in the world.
function spriteRaidSite(idx,season,detail,res=1){
 let c=artCached('raid/'+idx+'/'+season+'/'+Number(detail)+'/'+res,100*res,115*res,g=>{
 g.scale(res,res);g.translate(50,90);let seed=idx*847+19;artShadow(g,0,0,23,11,detail);diamond(g,0,1,23,10,season==='Winter'?'#b7c6b7':'#817f5c','#536247');
 if(idx===0||idx===2){for(let j=0;j<5;j++)artRock(g,(j%3-1)*10,Math.floor(j/3)*5-5,seed+j*131,detail,season);poly(g,[[-9,1],[-7,-10],[0,-15],[8,-8],[10,1]],'#313d32','#747d6c',1);rect(g,-3,-6,5,6,'#202e29');artLog(g,-17,7,10)}
 else if(idx===1||idx===3||idx===4){for(let i of [-1,1]){artBlock(g,i*12,-2,5,3,15+(idx%2)*3,'dark',detail,seed+i);artBlock(g,i*12,-17-(idx%2)*3,6,4,3,'stone',detail,seed+i)}poly(g,[[-13,-17],[0,-23],[13,-17],[9,-13],[0,-18],[-9,-13]],'#989b85','#465648',1);artRock(g,10,6,seed,detail,season);artRock(g,-13,7,seed+71,detail,season)}
 else{artBlock(g,0,0,18,8,4,'dark',detail,seed);artBlock(g,-11,-2,7,5,20+idx,'dark',detail,seed);artBlock(g,10,-1,7,5,12+idx%4,'stone',detail,seed+5);artDoor(g,0,4,10,15,true);if(idx>=8){artTower(g,0,-7,7,32+idx*1.3,idx>=10?'arcane':'tower',3,{detail,season,seed})}else{artBlock(g,0,-9,9,4,19,'dark',detail,seed);artBanner(g,-5,-12,'#ac7553',.85)}}
 if(detail){let rng=artRand(seed);for(let i=0;i<12;i++){let x=(rng()-.5)*36,y=4+rng()*4;rect(g,x,y,2,1,season==='Winter'?'#c6d4c5':'#819c59')}}
 });return{c,ox:50,oy:90,res}
}

// Harbor architecture and vessels use the same shaded, high-resolution isometric art
// pipeline as the land buildings. Hulls, masonry, decking, sails, rigging and cargo
// are drawn once per cached quality/variant.
function dockDeck(g,x,y,w,h,detail,seed,stone=false){
 artBlock(g,x,y,w,h,5,stone?'stone':'wood',detail,seed);
 let q=isoQuad(x,y-5,w,h);clipPoly(g,q,()=>{let rng=artRand(seed);for(let j=-w*2;j<w*2;j+=4){line(g,[x+j-w,y-h-5],[x+j+w,y+h-5],stone?'#777e75':'#59452e',.8);if(detail)line(g,[x+j-w+1,y-h-4],[x+j+w+1,y+h-4],stone?'#d6d2b0':'#d9b986',.55)}});
 for(let u of [-1,1]){let xx=x+u*w*.8;rect(g,xx-1.5,y-11,3,12,'#5b4531');rect(g,xx-2,y-12,4,2,'#b8a17c');rect(g,xx-2,y-8,4,1,'#d8c39b')}
}
function artMaritime(g,b,season,detail,variant){
 let s=B[b.type].size,w=TW*s*.86,h=TH*s*.85,st=b.type,t=buildingTier(b),seed=hash(st.length,variant,t),stone=['harbor','navalBase'].includes(st);
 if(st==='bridge'){
 // Direction is selected from adjoining land/bridge; low railings and elevated deck.
 let dir=variant%2===0?1:-1;g.save();g.scale(dir,1);
 let a=[-TW,-TH-5],c=[TW,TH-5],off=[5,-2.5],p=[[a[0]+off[0],a[1]+off[1]],[c[0]+off[0],c[1]+off[1]],[c[0]-off[0],c[1]-off[1]],[a[0]-off[0],a[1]-off[1]]];
 for(let f of [.18,.82]){let q=pt(a,c,f);artBlock(g,q[0],q[1]+9,5,3,9,'stone',detail,seed)}
 poly(g,p,'#b39265','#614e39',1.2);for(let i=0;i<=14;i++){let q=pt(a,c,i/14);line(g,[q[0]-5,q[1]+2.5],[q[0]+5,q[1]-2.5],'#6e5036',.75)}
 for(let side of [-1,1]){for(let i=0;i<=4;i++){let q=pt(a,c,i/4);line(g,[q[0]+side*5,q[1]-side*2.5],[q[0]+side*5,q[1]-side*2.5-7],'#614c35',1.6)}line(g,[a[0]+side*5,a[1]-side*2.5-7],[c[0]+side*5,c[1]-side*2.5-7],'#d4b083',2)}g.restore();return}
 dockDeck(g,0,1,w,h,detail,seed,stone);
 // Rope bollards and cargo keep the silhouettes distinct from ordinary buildings.
 for(let i=0;i<3;i++){let xx=-w*.65+i*w*.35,yy=h*.38+(i%2)*2;artCrate(g,xx,yy,.64+s*.1);if(detail)artEllipse(g,xx+4,yy-2,3,1.6,'#d1bb86')}
 if(st==='dock'||st==='fishingPier'){
  artHouse(g,-w*.18,-h*.2,w*.46,h*.4,9+t*2,{stone:false,roof:st==='dock'?'slate':'thatch',detail,season,seed,chimney:false});
  artBarrel(g,w*.44,h*.25,.75);
  if(st==='fishingPier'){line(g,[w*.12,-12],[w*.73,2],'#6d5a3c',1.4);line(g,[w*.73,2],[w*.73,8],'#e1d5ac',.6);for(let j=0;j<3;j++)artEllipse(g,w*.4+j*2,h*.54,2.6,1,'#9ec6bd')}
  else{rect(g,w*.53-1,-13,2,15,'#6e4c31');poly(g,[[w*.53,-13],[w*.53+10,-10],[w*.53,-6]],'#69a4a4','#314e50',.6)}return;
 }
 if(st==='shipyard'){
  artHouse(g,-w*.3,-h*.24,w*.45,h*.45,18+t*3,{stone:false,roof:'thatch',detail,season,seed,chimney:false});
  g.save();g.translate(w*.23,h*.23);g.scale(.78,.78);artHull(g,2,true,detail);g.restore();
  for(let i=0;i<5;i++){let xx=w*.38+i*3;line(g,[xx,-h*.5],[xx-10,h*.18],'#846342',2.4);line(g,[xx,-h*.5-1],[xx-10,h*.18-1],'#c1a075',.65)}artBarrel(g,-w*.55,h*.35,.85);return;
 }
 artHouse(g,-w*.24,-h*.24,w*.53,h*.45,20+t*3,{stone:true,roof:'slate',detail,season,seed,chimney:false,vestibule:true,trim:true});
 artTower(g,w*.54,-h*.19,w*.17,32+t*6,st==='navalBase'?'tower':'cathedral',b.level,{detail,season,seed});
 if(st==='navalBase'){artTower(g,-w*.64,-h*.3,w*.17,36+t*5,'tower',b.level,{detail,season,seed:seed+2});artBlock(g,0,h*.49,w*.4,h*.17,15+t*3,'stone',detail,seed);artDoor(g,0,h*.67,12,15,true)}
 artBanner(g,w*.42,h*.09-21,'#4d8997',1.2);artBarrel(g,w*.47,h*.53,1);
}
function artHull(g,tier,unfinished=false,detail=true){
 let w=12+tier*3.2,h=4+tier*.7,depth=3+tier*.8;
 let bottom=[[-w,0],[-w*.58,h],[w*.52,h],[w+3,-2],[w*.62,-h],[-w*.53,-h]];
 let rim=bottom.map(([x,y])=>[x,y-depth]);poly(g,[rim[0],rim[1],rim[2],rim[3],bottom[3],bottom[2],bottom[1],bottom[0]],'#694a32','#3e3428',.9);
 poly(g,rim,'#bf9868','#58452f',1);clipPoly(g,rim,()=>{for(let j=-w;j<w;j+=4)line(g,[j,-h-depth],[j,h-depth],'#795e3e',.65)});
 line(g,rim[0],rim[1],'#e3bb80',1);line(g,rim[1],rim[2],'#e3bb80',1);line(g,rim[2],rim[3],'#e3bb80',1);
 if(detail)for(let i=1;i<8;i++){let xx=-w*.65+i*w*.16;rect(g,xx,h-depth,1.3,1.3,'#d8bb86')}
 if(unfinished){for(let i=-2;i<=2;i++)line(g,[i*w*.25,-h-depth],[i*w*.25,h-depth],'#e8c594',2);return}
 if(tier<=2){for(let j=0;j<Math.min(4,tier+1);j++){let xx=-w*.65+j*6;line(g,[xx,-2-depth],[xx+4,9],'#bd996b',1.3);line(g,[xx+4,9],[xx+6,11],'#805d39',2.5)}}
 artCrate(g,-w*.42,-depth,.55+tier*.045);
 for(let m=0;m<(tier>=5?3:tier>=3?2:1);m++){
 let cx=(m-(tier>=5?1:tier>=3?.5:0))*w*.56,cy=-depth,ht=16+tier*4-(m%2)*4,sw=10+tier*2;
 line(g,[cx,cy+1],[cx,cy-ht-4],'#715138',1.9);line(g,[cx-sw*.68,cy-ht+4],[cx+sw*.65,cy-ht+3],'#7a5a3b',1.1);
 if(tier===1)poly(g,[[cx,cy-ht],[cx,cy-4],[cx+sw*.85,cy-6]],'#e4d6ac','#917c5a',.75);
 else {let sail=[[cx-sw*.65,cy-ht+3],[cx+sw*.65,cy-ht+3],[cx+sw*.44,cy-9],[cx-sw*.43,cy-8]];poly(g,sail,tier>=5?'#bdcfca':'#e8dbba','#877a63',.75);if(detail){for(let j=1;j<4;j++)line(g,pt(sail[0],sail[1],j/4),pt(sail[3],sail[2],j/4),j===2?'#b2a68b':'#f5ecd4',.6);if(tier>=4){line(g,[cx,cy-ht+6],[cx,cy-12],'#76949b',1.8);line(g,[cx-5,cy-ht/2-6],[cx+5,cy-ht/2-6],'#76949b',1.8)}}}
 if(detail){line(g,[cx,cy-ht],[w,cy-1],'#78674d',.6);line(g,[cx,cy-ht],[-w,cy],'#78674d',.6)}
 poly(g,[[cx,cy-ht-4],[cx+9,cy-ht-2],[cx,cy-ht+1]],tier>=5?'#bc7256':'#5e979b','#4a554e',.5)
 }
}
function spriteShip(ship,dir=1,detail=true,res=1){
 let tier=SHIPS[ship.type].tier,construct=ship.ready>S.elapsed,ox=48,oy=67;
 let c=artCached('ship/'+tier+'/'+dir+'/'+Number(construct)+'/'+Number(detail)+'/'+res,96*res,90*res,g=>{g.scale(res,res);g.translate(ox,oy);artEllipse(g,1,2,14+tier*3,5+tier*.5,'#143b4c55');g.scale(dir,1);artHull(g,tier,construct,detail)});return{c,ox,oy,res};
}
function spriteVisitorCart(detail,res=1){
 let c=artCached('visitor/'+Number(detail)+'/'+res,84*res,74*res,g=>{
  g.scale(res,res);g.translate(42,57);artShadow(g,0,1,26,8,detail);
  for(let v of [[-14,1],[14,1],[-8,5],[19,5]]){let [x,y]=v;artEllipse(g,x,y,6,7,'#3d392b');artEllipse(g,x,y,4.5,5.5,'#b08a56');artEllipse(g,x,y,2,2,'#5a4b34');for(let i=0;i<4;i++){let a=i*Math.PI/2;line(g,[x,y],[x+4*Math.cos(a),y+5*Math.sin(a)],'#62482f',.9)}}
  artBlock(g,0,-3,23,11,9,'wood',detail,94);artCrate(g,-8,-13,.8);artBarrel(g,7,-11,.8);
  let p=[[-23,-14],[-19,-25],[6,-33],[23,-25],[23,-14],[0,-3]];poly(g,p,'#b8a679','#584f36',1.1);poly(g,[p[1],p[2],p[3],[0,-15]],'#d7c69a');poly(g,[p[3],p[4],p[5],[0,-15]],'#988866');if(detail)for(let i=0;i<5;i++){let q=pt(p[1],p[2],i/5),r=pt(p[0],[0,-15],i/5);line(g,q,r,'#89764e',.75)}
  line(g,[-22,-4],[-32,1],'#755c41',2);line(g,[-19,-2],[-29,5],'#95734e',1.6);rect(g,19,-32,1.5,23,'#86623b');poly(g,[[20,-31],[32,-28],[20,-22]],'#b96f51','#503e31',.7);
 });return{c,ox:42,oy:57,res}
}
