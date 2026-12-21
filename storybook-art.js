'use strict';
/* The Elderwood art direction: illustrated isometric dioramas, limewashed timber,
   hand-laid slate, botanical canopy silhouettes and amber lanterns. All original
   canvas art, cached as sprites; no large downloads or image streaming. */
const ELDER_PALETTE={cream:'#e4cc9d',timber:'#64432e',dark:'#332f29',stone:'#a7a89a',gold:'#d8b86d',teal:'#477d78'};
Object.assign(ROOF_PALETTES,{
 terracotta:['#b66a46','#874b36','#523d32','#edaa70'],
 slate:['#698b91','#41616d','#294451','#a6c4c4'],
 moss:['#7c966a','#4e715d','#324b3f','#c3cc8d'],
 black:['#626e71','#3c5054','#263e43','#aeb9b1'],
 thatch:['#cfa452','#98733c','#614d31','#f1d38c'],
 indigo:['#777ca8','#4d5783','#303d61','#c3bde6'],
 gold:['#d2a65b','#9c733e','#73532e','#ffe0a0']
});
function shadedPoly(g,p,a,b,stroke=null,width=.65){let min=Math.min(...p.map(v=>v[1])),max=Math.max(...p.map(v=>v[1])),gr=g.createLinearGradient(0,min,0,Math.max(min+1,max));gr.addColorStop(0,a);gr.addColorStop(1,b);poly(g,p,gr,stroke,width)}
function softOval(g,x,y,rx,ry,alpha=.28){
 g.save();g.translate(x,y);g.scale(rx,ry);let grad=g.createRadialGradient(0,0,0,0,0,1);grad.addColorStop(0,'rgba(28,42,28,'+alpha+')');grad.addColorStop(.55,'rgba(28,42,28,'+(alpha*.7)+')');grad.addColorStop(1,'rgba(28,42,28,0)');g.fillStyle=grad;g.beginPath();g.arc(0,0,1,0,Math.PI*2);g.fill();g.restore();
}
artShadow=function(g,x,y,w,h,detail=true){if(!detail){artEllipse(g,x+3,y+2,w,h,'#213d2944');return}softOval(g,x+w*.20,y+h*.27,w*1.18,h*1.22,.38);softOval(g,x,y,w*.7,h*.66,.24)};
const baseMasonry=masonry;
masonry=function(g,x,y,w,h,z,side,col,detail,seed){
 if(!detail){baseMasonry(g,x,y,w,h,z,side,col,false,seed);return}
 let p=faceQuad(x,y,w,h,z,side,0,0,1,1),light=side<0?'#e6d8b3':'#87948a',dark='#4d5b53';shadedPoly(g,p,mixColor(col,light,.38),mixColor(col,dark,.26),'#3a4437');
 let rnd=artRand(seed+side*419),rows=Math.max(2,Math.round(z/5)),cols=Math.max(2,Math.round(w/8));
 clipPoly(g,p,()=>{for(let j=0;j<rows;j++){let v=j/rows,v2=(j+1)/rows;for(let k=-1;k<cols;k++){let u=(k+(j%2)*.5)/cols,u2=u+1/cols;if(u2<=0||u>=1)continue;u=Math.max(0,u);u2=Math.min(1,u2);let q=faceQuad(x,y,w,h,z,side,u+.006,v+.015,u2-.006,v2-.015),color=mixColor(col,rnd()<.62?light:dark,.07+rnd()*.27);shadedPoly(g,q,mixColor(color,'#e5d5b0',.10),mixColor(color,'#46574d',.10));line(g,q[3],q[2],'#e7d9b365',.6);line(g,q[0],q[1],'#43534891',.65);if(rnd()<.13){let a=pt(q[0],q[1],.32),b=pt(q[3],q[2],.48);line(g,a,b,'#71807388',.45)}}}});
 line(g,p[3],p[2],'#e5d8b5',1);line(g,p[0],p[3],'#c5c6a7',.65)
};
roofFace=function(g,p,pal,seed,detail,reverse=false){
 let base=pal[reverse?1:0],light=mixColor(base,pal[3],.26);shadedPoly(g,p,light,mixColor(base,pal[2],.18),pal[2],.9);if(!detail)return;
 let rnd=artRand(seed),[a,b,c,d]=p,n=Math.max(4,Math.round(Math.hypot(a[0]-d[0],a[1]-d[1])/3)),m=Math.max(3,Math.round(Math.hypot(a[0]-b[0],a[1]-b[1])/5.6));
 clipPoly(g,p,()=>{for(let j=0;j<n;j++){let A=pt(a,d,j/n),B=pt(b,c,j/n),A2=pt(a,d,(j+1)/n),B2=pt(b,c,(j+1)/n);for(let i=-1;i<m;i++){let u=(i+(j%2)*.5)/m,u2=u+1/m;if(u2<=0||u>=1)continue;u=Math.max(0,u);u2=Math.min(1,u2);let q=[pt(A,B,u),pt(A,B,u2),pt(A2,B2,u2),pt(A2,B2,u)],color=mixColor(base,rnd()<.65?pal[3]:pal[2],.06+rnd()*.25);shadedPoly(g,q,mixColor(color,pal[3],.10),mixColor(color,pal[2],.13));line(g,q[3],q[2],pal[2]+'a0',.65);line(g,q[0],q[3],pal[2]+'70',.55);line(g,pt(q[0],q[1],.07),pt(q[0],q[1],.87),pal[3]+'45',.5)}}});
 line(g,a,b,pal[3],1.1);line(g,d,c,pal[2],1.6)
};
function timberWall(g,x,y,w,h,z,side,detail,seed){
 let p=faceQuad(x,y,w,h,z,side,0,0,1,1),col=side<0?'#d8b989':'#b8956e',rnd=artRand(seed+side*311);shadedPoly(g,p,mixColor(col,'#f6e3ba',.28),mixColor(col,'#6f654e',.2),'#513f30');
 if(detail)clipPoly(g,p,()=>{for(let i=0;i<w*z*.12;i++){let q=facePoint(x,y,w,h,z,side,rnd(),rnd());rect(g,q[0],q[1],.6+rnd()*1.7,.5+rnd()*.5,rnd()<.5?'#f7e2ba23':'#7e6a4c2c')}});
 let beam=(a,b,size=2.2)=>{line(g,[a[0]+.45,a[1]+.5],[b[0]+.45,b[1]+.5],'#3c3028',size+1);line(g,a,b,'#715039',size);line(g,[a[0]-.4,a[1]-.5],[b[0]-.4,b[1]-.5],'#a47a4c',.65)};
 for(let f of [0,.5,1])beam(facePoint(x,y,w,h,z,side,f,0),facePoint(x,y,w,h,z,side,f,1),w>25?2.8:2.2);
 for(let f of [.05,.52,.97])if(f!==.52||z>23)beam(facePoint(x,y,w,h,z,side,0,f),facePoint(x,y,w,h,z,side,1,f));
 if(detail&&w>17)for(let i=0;i<2;i++)beam(facePoint(x,y,w,h,z,side,i*.5+.04,.6),facePoint(x,y,w,h,z,side,i*.5+.45,.96),1.65)
}
function decoratedWindow(g,x,y,s=1,stone=false){artWindow(g,x,y,s,stone?'arch':'normal');if(!stone){let w=Math.max(3,6*s),h=Math.max(5,9*s);rect(g,x-w/2-2,y-h,1.5,h,'#5b7965');rect(g,x+w/2+1,y-h,1.5,h,'#426453');rect(g,x-w/2-2,y+1,w+4,1.4,'#7e6041')}else{line(g,[x-4*s,y-1],[x+4*s,y-1],'#e4d5b2',1.2)}}
artHouse=function(g,x,y,w,h,z,o){
 let {stone=false,roof='terracotta',detail=true,season='Summer',seed=1,vestibule=false,banner=false,chimney=true,trim=false}=o;
 artBlock(g,x,y,w+1.5,h+1,3,'dark',detail,seed);let yy=y-2;z+=detail?3:0;
 if(stone)artBlock(g,x,yy,w,h,z,'stone',detail,seed);else{for(let side of [-1,1])timberWall(g,x,yy,w,h,z,side,detail,seed);diamond(g,x,yy-z,w,h,'#ad895b','#614b37')}
 let cnt=Math.max(1,Math.floor(w/14));for(let i=0;i<cnt;i++){let q=facePoint(x,yy,w,h,z,-1,(i+.55)/cnt,.15);decoratedWindow(g,q[0],q[1]-1,Math.min(1.1,w/17),stone)}
 let q=facePoint(x,yy,w,h,z,1,.55,.01);artDoor(g,q[0],q[1],Math.max(5,Math.min(11,w*.33)),Math.min(z*.79,17),stone);
 if(w>18){let p=facePoint(x,yy,w,h,z,1,.15,.25);decoratedWindow(g,p[0],p[1],.7,stone)}
 if(z>26)for(let side of [-1,1])for(let i=0;i<cnt;i++){let p=facePoint(x,yy,w,h,z,side,(i+.5)/cnt,.57);decoratedWindow(g,p[0],p[1],.72,stone)}
 if(trim)for(let side of [-1,1]){line(g,facePoint(x,yy,w,h,z,side,0,.77),facePoint(x,yy,w,h,z,side,1,.77),'#d8c7a4',2);line(g,facePoint(x,yy,w,h,z,side,0,.75),facePoint(x,yy,w,h,z,side,1,.75),'#625c47',.55)}
 artRoof(g,x,yy-z,w,h,Math.max(9,w*.57),roof,season,detail,seed);
 if(chimney&&w>12)artChimney(g,x+w*.30,yy-z-h*.47-w*.16,12+Math.floor(w/10),detail);
 if(detail&&w>24&&roof!=='thatch'){// a little roof dormer, not a flat roof decal
  let dx=x-w*.24,dy=yy-z-h*.15-w*.20;poly(g,[[dx-5,dy],[dx-5,dy-8],[dx,dy-12],[dx+5,dy-8],[dx+5,dy]],'#a99573','#594538');poly(g,[[dx-7,dy-8],[dx,dy-14],[dx+7,dy-8]],ROOF_PALETTES[roof][1],ROOF_PALETTES[roof][2]);rect(g,dx-2,dy-6,4,5,'#efd18b')
 }
 if(banner)artBanner(g,x+w*.58,yy-z*.58,'#487c77',Math.min(1.2,w/21));if(detail&&vestibule){artBarrel(g,x+w*.54,y+h*.45,.72);artCrate(g,x+w*.35,y+h*.68,.68)}
};
function foliageBlob(g,x,y,rx,ry,colors,rng,detail){
 let p=[];for(let i=0;i<14;i++){let a=Math.PI*2*i/14,r=.83+rng()*.25;p.push([x+Math.cos(a)*rx*r,y+Math.sin(a)*ry*r])}
 shadedPoly(g,p,colors[2],colors[0],colors[0],.5);
 if(detail){clipPoly(g,p,()=>{for(let i=0;i<Math.ceil(rx*ry*.25);i++){let xx=x+(rng()-.5)*rx*2,yy=y+(rng()-.5)*ry*2,scale=1+rng()*2.6;let c=rng()<.31?colors[3]+'bd':rng()<.48?colors[0]+'9b':colors[1]+'b0';poly(g,[[xx-scale,yy],[xx,yy-scale*.55],[xx+scale,yy],[xx,yy+scale*.4]],c)}})}
}
artTree=function(g,x,y,v,kind,season,detail){
 let rng=artRand(v),pine=kind==='pine',w=pine?10+v%5:13+v%7,h=pine?42+v%19:31+v%15,cols=season==='Winter'?['#405d58','#64847a','#8eaaa1','#dae5d9']:season==='Autumn'&&!pine?['#734e32','#a96b38','#d7a146','#f4c36a']:pine?['#254f47','#346b56','#598c6a','#91b88b']:season==='Spring'?['#355d44','#508152','#81a963','#bdd390']:['#315a43','#4c7f50','#79a05c','#b1c880'];
 artShadow(g,x,y,w+5,w*.42,detail);poly(g,[[x-7,y+2],[x-3,y-7],[x-2,y-25],[x+2,y-25],[x+4,y-7],[x+7,y+1],[x+2,y-1],[x-3,y+3]],'#735138','#493d31');line(g,[x-1,y-2],[x-1,y-23],'#b28b59',1.3);
 if(pine){for(let j=0;j<6;j++){let yy=y-6-j*h*.115,ww=w*(1-j*.13),top=yy-h*.37,p=[[x,top],[x-ww*.51,yy-ww*.23],[x-ww,yy+3],[x-ww*.4,yy+2],[x,yy+7],[x+ww*.55,yy+5],[x+ww,yy+2],[x+ww*.42,yy-ww*.31]];shadedPoly(g,p,cols[2],cols[0],cols[0],.6);if(detail){clipPoly(g,p,()=>{for(let i=0;i<16;i++){let xx=x+(rng()-.5)*ww*1.8,y2=yy-rng()*h*.32;line(g,[xx,y2],[xx+1.8,y2-1],rng()<.4?cols[3]+'98':cols[1],.7)}})}if(season==='Winter')poly(g,[[x,top],[x-ww*.56,yy-1],[x-ww*.2,yy-3],[x,yy],[x+ww*.4,yy-2]],'#e0e9dbb0')}}
 else if(season==='Winter'&&v%3===1){for(let j=0;j<5;j++){let side=j%2?1:-1,yy=y-12-j*4,xx=x+side*(w-j);line(g,[x,yy],[xx,yy-9],'#876749',2);line(g,[xx,yy-9],[xx+side*3,yy-17],'#b59b70',1);line(g,[xx-1,yy-10],[xx+1,yy-15],'#e0e4d4',1)}}
 else{let clusters=[[-.63,-.48,.58],[.63,-.50,.66],[-.56,-.79,.67],[.55,-.80,.63],[0,-.64,.82],[-.22,-1,.58],[.25,-1.0,.56],[.03,-1.13,.49]];for(let i=0;i<clusters.length;i++){let [a,b,r]=clusters[i],c=i<2?[cols[0],cols[0],cols[1],cols[2]]:cols;foliageBlob(g,x+a*w,y+b*h,w*r,w*r*.77,c,rng,detail)}}
};
const oldArtBuilding=artBuilding;
function stoneWell(g,x,y,s,detail,seed){artShadow(g,x,y,15*s,7*s,detail);artBlock(g,x,y,10*s,5*s,8*s,'stone',detail,seed);diamond(g,x,y-8*s,8*s,4*s,'#87958c','#e4dac4');diamond(g,x,y-8*s,5*s,2.6*s,'#416c75','#3d544e');for(let m of [-1,1]){rect(g,x+m*8*s-1,y-25*s,2.4*s,19*s,'#745034');line(g,[x+m*8*s,y-25*s],[x,y-18*s],'#b99159',1)}artRoof(g,x,y-25*s,11*s,5*s,6*s,'terracotta','Summer',detail,seed);line(g,[x,y-21*s],[x,y-10*s],'#bba47b',.8)}
function lanternAt(g,x,y,detail){artShadow(g,x,y,4,2,detail);rect(g,x-1,y-22,2,23,'#5d5545');rect(g,x-2,y-21,4,2,'#bb9b61');poly(g,[[x-4,y-24],[x,y-28],[x+4,y-24]],'#394c47');rect(g,x-3,y-24,6,7,'#f2cc7d');rect(g,x-3,y-24,1,7,'#5b5b47');rect(g,x+2,y-24,1,7,'#5b5b47');rect(g,x-4,y-17,8,2,'#465b50');if(g.hhLights){let t=g.getTransform();g.hhLights.push({x:t.a*x+t.c*(y-21)+t.e,y:t.b*x+t.d*(y-21)+t.f})}}
function courtPaving(g,w,h,seed,detail){diamond(g,0,0,w,h,'#a29e85','#666e5c');if(!detail)return;let rnd=artRand(seed);clipPoly(g,isoQuad(0,0,w,h),()=>{for(let yy=-h;yy<h;yy+=4)for(let xx=-w;xx<w;xx+=7){let x=xx+(Math.floor(yy/4)%2)*3;shadedPoly(g,[[x-3,yy],[x,yy-2],[x+3,yy],[x,yy+2]],mixColor('#b6b29e','#e4d8b6',rnd()*.36),'#888f7c','#747b6b',.35)}})}
function royalComplex(g,b,season,detail,variant){
 let d=B[b.type],s=d.size,t=buildingTier(b),w=TW*s*.86,h=TH*s*.82,seed=hash(b.type.length,variant,t),cat=d.style==='cathedral',pal=d.style==='palace',arc=d.style==='sanctum',style=pal?'marble':'stone',roof=arc?'indigo':pal?'gold':'slate';
 artShadow(g,0,5,w+8,h+5,detail);artBlock(g,0,0,w,h,5,style,detail,seed);courtPaving(g,w*.88,h*.73,seed,detail);
 if(cat||arc){
  artHouse(g,-w*.05,-h*.18,w*.53,h*.50,35+t*6,{stone:true,roof,detail,season,seed,trim:true,chimney:false});
  for(let side of [-1,1]){artTower(g,side*w*.55,-h*.20,w*.17,43+s*4+t*6,arc?'arcane':'cathedral',b.level,{detail,season,seed:seed+side});artHouse(g,side*w*.4,h*.11,w*.26,h*.30,20+t*4,{stone:true,roof,detail,season,seed,chimney:false,trim:true})}
  artTower(g,0,-h*.48,w*.2,58+s*8+t*7,arc?'arcane':'cathedral',b.level,{detail,season,seed:seed+127});
  artBlock(g,0,h*.5,w*.27,h*.20,18+t*3,style,detail,seed);artDoor(g,0,h*.7,Math.min(20,w*.30),18+t*2,true);
  if(detail){diamond(g,0,h*.5-21,6,7,arc?'#cec3e9':'#78b1b4','#ded3b7');diamond(g,0,h*.5-21,3.5,4,arc?'#8b86c3':'#e9c876')}
 }else{
  for(let side of [-1,1])artTower(g,side*w*.58,-h*.35,w*.20,43+s*4+t*6,pal?'palace':'tower',b.level,{detail,season,seed:seed+side});
  artHouse(g,0,-h*.32,w*.52,h*.48,40+t*7,{stone:true,roof,detail,season,seed,trim:true,banner:true,chimney:false});
  artTower(g,0,-h*.52,w*.20,53+s*6+t*7,pal?'palace':'tower',b.level,{detail,season,seed:seed+53});
  for(let side of [-1,1]){artBlock(g,side*w*.35,h*.39,w*.33,h*.23,20+t*3,style,detail,seed+side);for(let i=-2;i<=2;i++)artBlock(g,side*w*.35+i*w*.12,h*.39-20-t*3+Math.abs(i)*1.2,w*.056,2.5,6,style,detail,seed+i);artTower(g,side*w*.64,h*.48,w*.19,34+s*4+t*5,pal?'palace':'tower',b.level,{detail,season,seed:seed+side*9})}
  artBlock(g,0,h*.64,w*.28,h*.16,25+t*3,style,detail,seed+17);artDoor(g,0,h*.80,w*.28,22+t*2,true);for(let side of [-1,1]){artBanner(g,side*w*.24-3,h*.68-21,'#397c76',1.2);if(detail)lanternAt(g,side*w*.2,h*.78)}
 }
 if(detail){for(let side of [-1,1])artFlowerBed(g,side*w*.31,h*.68,w*.12,seed+side,season);if(pal)stoneWell(g,0,h*.83,.5,detail,seed)}
}
artBuilding=function(g,b,season,detail,variant=0){
 let d=B[b.type],st=d.style,w=TW*d.size*.84,h=TH*d.size*.83,seed=hash(b.type.length,variant,buildingTier(b)+11),lv=b.level;
 if(['castle','palace','cathedral','sanctum'].includes(st)||b.type==='hall'&&buildingTier(b)>=4){royalComplex(g,b,season,detail,variant);return}
 if(st==='road'){// detailed stone setts with grass shoulders, no harsh repeated square outlines
  let col=season==='Winter'?'#b4b8ad':'#a7a189';diamond(g,0,0,TW+.6,TH+.3,col);if(detail){let rng=artRand(seed);clipPoly(g,isoQuad(0,0,TW,TH),()=>{for(let y=-14;y<15;y+=3.5)for(let x=-27;x<27;x+=6){let xx=x+(Math.floor(y/3.5)%2)*3;shadedPoly(g,[[xx-3,y],[xx,y-1.7],[xx+3,y],[xx,y+1.7]],mixColor(col,'#e8dfbe',rng()*.37),mixColor(col,'#4c594d',rng()*.24),'#7d8272',.3)}})}return
 }
 if(st==='wheat'){artCrop(g,0,0,w,h,'farm',season,detail,seed);if(detail){artHouse(g,-w*.38,-h*.42,w*.29,h*.27,12,{roof:'thatch',detail,season,seed,chimney:false});for(let i=0;i<4;i++){let xx=w*.25+i*4,yy=h*.47;artEllipse(g,xx,yy,3,2,'#d6b76d');line(g,[xx-2,yy-3],[xx+2,yy-3],'#b3894b',2)}}return}
 if(st==='well'){diamond(g,0,0,w,h,'#929571');stoneWell(g,0,0,1,detail,seed);return}
 if(st==='lantern'){diamond(g,0,0,w*.45,h*.45,'#8f9174');lanternAt(g,0,0,detail);return}
 if(st==='orchard'){diamond(g,0,0,w,h,'#80965d');artFence(g,0,0,w,h,detail);for(let [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]){g.save();g.translate(i*w*.39,j*h*.39);g.scale(.57,.66);artTree(g,0,0,seed+i*100+j*200,'forest',season,detail);if(season!=='Winter')for(let k=0;k<4;k++)artEllipse(g,-8+k*5,-23+(k%2)*7,1.9,1.6,'#d6a059');g.restore()}return}
 if(st==='plaza'){courtPaving(g,w,h,seed,detail);stoneWell(g,0,-h*.1,.85,detail,seed);for(let i of [-1,1]){lanternAt(g,i*w*.65,h*.05,detail);artFlowerBed(g,i*w*.35,h*.55,w*.15,seed,season)}return}
 if(['grainmill','bakery','armorer'].includes(st)){
  artShadow(g,0,0,w,h,detail);courtPaving(g,w,h,seed,detail);
  if(st==='grainmill'){artHouse(g,-w*.18,-h*.15,w*.56,h*.60,22+buildingTier(b)*4,{stone:true,roof:'slate',detail,season,seed,trim:true});let cx=10,cy=-19;artEllipse(g,cx,cy,16,17,'#634a34');for(let i=0;i<12;i++){let a=i*Math.PI/6;line(g,[cx,cy],[cx+Math.cos(a)*16,cy+Math.sin(a)*17],'#b48a50',2.3)}artEllipse(g,cx,cy,3,3,'#ddbc7f');artCrate(g,-w*.48,h*.45,1);artBarrel(g,w*.43,h*.53,.9)}
  else{artHouse(g,-w*.10,-h*.12,w*.75,h*.70,st==='bakery'?20:25,{stone:st==='armorer',roof:st==='bakery'?'terracotta':'black',detail,season,seed,trim:true,vestibule:true});if(st==='bakery'){artBlock(g,w*.55,h*.28,5,3,9,'stone',detail,seed);artDoor(g,w*.55,h*.33,6,8,true);rect(g,w*.55-1,h*.33-4,2,3,'#e99e4f');artEllipse(g,-w*.45,h*.45,3,2,'#e2b567')}else{artChimney(g,w*.55,-h*.1,26,detail);artBlock(g,w*.45,h*.45,6,3,7,'dark',detail,seed);rect(g,w*.45-6,h*.45-8,12,3,'#a4b4ad');artBarrel(g,-w*.55,h*.44,.9);artBanner(g,-w*.45,-17,'#497f78',1)}}
  return
 }
 oldArtBuilding(g,b,season,detail,variant);
};
Object.assign(OUTFIT,{Miller:['#c8bda3','#80785d','satchel'],Baker:['#d4c6ac','#987854','none'],Armorer:['#869b99','#5f5850','hammer']});
function landmarkSprite(site,detail=true,res=1){
 let kind=SITE_BY_ID[site.id].kind,k='landmark/'+kind+'/'+Number(detail)+'/'+res,c=artCached(k,112*res,150*res,g=>{g.scale(res,res);g.translate(56,118);let seed=hash(site.x,site.y,91);artShadow(g,0,0,23,10,detail);
 if(kind==='grove'){diamond(g,0,0,24,12,'#809a68');g.save();g.translate(-3,-3);g.scale(1.1,1.17);artTree(g,0,0,seed,'forest','Summer',detail);g.restore();artEllipse(g,9,3,12,5,'#467d85');artEllipse(g,9,2,9,3,'#8fbba9');for(let i=0;i<6;i++)artFlowerBed(g,-15+i*5,6+(i%2)*3,3,seed+i,'Spring')}
 else if(kind==='stone'){diamond(g,0,0,23,11,'#8f9578');artBlock(g,0,1,10,5,4,'stone',detail,seed);poly(g,[[-5,-4],[-9,-29],[-1,-37],[7,-8],[6,-3]],'#9ba99c','#536359');poly(g,[[-9,-29],[-1,-37],[3,-31],[-5,-24]],'#d5d6bb');line(g,[-4,-26],[0,-16],'#a3e1cf',1.7);diamond(g,-2,-21,2.4,3,'#98cac3');artRock(g,13,3,seed+1,detail)}
 else if(kind==='camp'){courtPaving(g,24,12,seed,detail);for(let i of [-1,1]){let x=i*12;poly(g,[[x-11,2],[x, -20],[x+11,2]],i<0?'#b0714d':'#61948a','#534c3e');poly(g,[[x,-20],[x+11,2],[x+4,5]],'#775f49');poly(g,[[x,2],[x,-12],[x+5,2]],'#303b35');artCrate(g,x+5,5,.7)}artBarrel(g,0,8,.8)}
 else if(kind==='astral'){courtPaving(g,23,11,seed,detail);for(let i=0;i<4;i++)artBlock(g,(i%2?1:-1)*15,(i<2?-1:1)*6,3.5,2,15,'dark',detail,seed+i);artBlock(g,0,0,10,5,6,'stone',detail,seed);poly(g,[[0,-43],[-12,-18],[0,-7],[13,-18]],'#8bbee2','#546b8c',1);poly(g,[[0,-43],[0,-7],[13,-18]],'#7776b2');poly(g,[[0,-43],[-12,-18],[0,-7]],'#bad6e3');diamond(g,0,-23,3,5,'#e7f6ed')}
 else{courtPaving(g,24,12,seed,detail);let z=kind==='keep'?39:kind==='chapel'?33:18;for(let side of [-1,1]){artBlock(g,side*14,-4,7,3,z-(side>0?6:0),'stone',detail,seed+side);for(let i=0;i<2;i++)artRock(g,side*(8+i*6),8,seed+i,detail)}artBlock(g,0,-6,10,5,z*.6,'stone',detail,seed);artDoor(g,0,1,8,16,true);if(kind==='chapel'){artTower(g,0,-6,6,41,'cathedral',1,{detail,season:'Summer',seed});artWindow(g,0,-21,1,'arch',false)}if(kind==='keep'){artBlock(g,0,-10,10,5,37,'stone',detail,seed);artWindow(g,0,-32,1,'arch',false)}for(let i=0;i<4;i++)artFlowerBed(g,-12+i*8,6,4,seed+i,'Summer')}
 });return{c,ox:56,oy:118,res}
}
function cargoSprite(kind,dir=1,detail=true,res=1,driver=null){let k='cargo/'+kind+'/'+dir+'/'+(driver?driver.role+'/'+driver.id%16:kind==='trade'?'merchant':'parked')+'/'+Number(detail)+'/'+res,c=artCached(k,64*res,48*res,g=>{g.scale(res,res);g.translate(32,39);g.scale(dir,1);artShadow(g,0,0,18,6,detail);
 // Two-wheel merchant handcart, pulled by a visible driver.
 let x=-5;artBlock(g,x,-4,11,5,7,'wood',detail,43);for(let n of [-1,1]){artEllipse(g,x+n*7,0,4,5,'#523e31');artEllipse(g,x+n*7,0,2.7,3.5,'#a88753');line(g,[x+n*7-2,-2],[x+n*7+2,2],'#6f593e',.7);line(g,[x+n*7,-4],[x+n*7,4],'#6f593e',.7)}line(g,[x+7,-2],[17,-5],'#896840',1.5);if(kind==='trade'){poly(g,[[-16,-11],[-12,-22],[2,-23],[8,-11]],'#bc9b6e','#5c513d');line(g,[-12,-22],[2,-23],'#f2d6a1',1.4)}else{artCrate(g,x-3,-9,.9);artBarrel(g,x+5,-9,.6)}
 if(driver||kind==='trade'){g.save();g.translate(17,-3);g.scale(.82,.82);artPerson(g,driver||{id:3,role:'Merchant',level:1,gear:0},1,1,detail);g.restore();}
 });return{c,ox:32,oy:39,res}}
const basicSpriteBuilding=spriteBuilding;
function roadNeighbours(b){let mask=0;for(let [i,[dx,dy]] of NEIGHBORS.entries()){let ob=buildingById.get(occupied.get(key(b.x+dx,b.y+dy)));if(ob)mask|=1<<i}return mask}
function roadSprite(b,season,detail,res){
 let mask=roadNeighbours(b),k='connectedRoad/'+mask+'/'+season+'/'+Number(detail)+'/'+res,wide=64,high=44,ox=32,oy=22;
 let c=artCached(k,wide*res,high*res,g=>{g.scale(res,res);g.translate(ox,oy);let tr=(x,y)=>[(x-y)*TW,(x+y)*TH],sq=(a,b,c,d)=>[tr(a,b),tr(c,b),tr(c,d),tr(a,d)],pieces=[sq(-.32,-.32,.32,.32)];
 if(mask&1)pieces.push(sq(.30,-.32,.51,.32));if(mask&2)pieces.push(sq(-.51,-.32,-.30,.32));if(mask&4)pieces.push(sq(-.32,.30,.32,.51));if(mask&8)pieces.push(sq(-.32,-.51,.32,-.30));
 let soil=season==='Winter'?'#b8c0b5':'#a9a48b',edge=season==='Winter'?'#9ea89e':'#8f9078';
 g.save();g.beginPath();for(let p of pieces){g.moveTo(...p[0]);for(let q of p.slice(1))g.lineTo(...q);g.closePath()}g.clip();g.fillStyle=soil;g.fillRect(-28,-15,56,30);
 if(detail){let rng=artRand(mask+111);for(let yy=-15;yy<=15;yy+=3.4)for(let xx=-28;xx<=28;xx+=5.6){let x=xx+(Math.floor(yy/3.4)%2)*2.8;shadedPoly(g,[[x-2.8,yy],[x,yy-1.65],[x+2.8,yy],[x,yy+1.65]],mixColor(soil,'#efe3c1',.12+rng()*.26),mixColor(soil,'#51604e',rng()*.2),edge,.32)}}g.restore();
 });
 return{c,ox,oy,res}
}
spriteBuilding=function(b,season='Summer',detail=true,res=1){if(b.type==='road'&&Number.isInteger(b.x)&&Number.isInteger(b.y))return roadSprite(b,season,detail,res);return basicSpriteBuilding(b,season,detail,res)};
// A consistent hand-drawn resource set for the HUD; compact original canvas icons.
function resourceMedallion(k){
 let c=document.createElement('canvas');c.width=c.height=48;c.className='resourceArt';c.setAttribute?.('aria-hidden','true');let g=c.getContext('2d');g.scale(1.6,1.6);g.translate(15,17);artShadow(g,0,7,11,3,true);
 let ore=(col,bright)=>{poly(g,[[-12,5],[-10,-5],[-3,-11],[5,-9],[11,-3],[13,5],[5,10],[-7,9]],col,'#3b4b42',.7);poly(g,[[-10,-5],[-3,-11],[5,-9],[4,-2],[-7,1]],bright);poly(g,[[4,-2],[5,-9],[11,-3],[13,5],[5,10]],mixColor(col,'#304a43',.25));line(g,[-5,-7],[0,-4],mixColor(bright,'#ffffff',.2),1)};
 if(k==='wood'){for(let n of [-1,1]){g.save();g.rotate(n*.19);artLog(g,-11,n*4,21);g.restore()}}
 else if(k==='stone')ore('#8a9a92','#b5c5b7');
 else if(k==='ore'){ore('#647e7b','#a7b9ae');for(let i=0;i<5;i++)diamond(g,-6+i*3,-3+(i%2)*5,1.8,1.7,'#c9a56c')}
 else if(k==='coin'){artEllipse(g,-2,2,11,11,'#aa793a');artEllipse(g,-2,0,11,11,'#e8c67b');artEllipse(g,-2,0,8.4,8.4,'#bd9551');artEllipse(g,-2,0,7.2,7.2,'#dfb96b');diamond(g,-2,0,4,6,'#f5da96');line(g,[-8,-6],[1,-9],'#fff0b5',1.5)}
 else if(k==='food'||k==='grain'){for(let j=-2;j<=2;j++){let x=j*4;line(g,[x+2,9],[x-3,-10],'#9db36e',1.4);for(let n=0;n<4;n++){let xx=x-3+n*.6,yy=-11+n*3;artEllipse(g,xx-1,yy,2.2,1.2,'#d4b76a');artEllipse(g,xx+1,yy+1,2,1.2,'#edcf86')}}}
 else if(k==='bread'){poly(g,[[-12,3],[-9,-5],[-2,-9],[7,-8],[12,-3],[11,5],[4,9],[-7,8]],'#a76e3d','#704c31',.7);poly(g,[[-10,0],[-6,-5],[3,-7],[10,-3],[8,3],[-1,5]],'#e3bd78');for(let i=0;i<3;i++)line(g,[-5+i*5,-4],[-7+i*5,1],'#f6df9d',1.4)}
 else if(k==='flour'){poly(g,[[-7,9],[-10,3],[-8,-4],[-4,-9],[-6,-13],[5,-13],[4,-9],[9,-3],[10,6],[5,10]],'#caae87','#776a50');poly(g,[[-7,4],[-5,-4],[0,-8],[7,-2],[7,7]],'#eadcc1');rect(g,-5,-10,10,1.5,'#886a45');diamond(g,0,1,3,4,'#a79471')}
 else if(k==='planks'){for(let i=0;i<3;i++)artBlock(g,0,i*3-3,11,4,2,'wood',true,i+19)}
 else if(k==='brick'){for(let i=-1;i<=1;i++)artBlock(g,i*7,4,4,2.5,5,'stone',true,i+29);artBlock(g,0,-2,7,3,5,'stone',true,31)}
 else if(k==='iron'||k==='arms'){for(let i=0;i<2;i++){let x=-3+i*6,y=2+i*3;poly(g,[[x-8,y],[x+6,y-6],[x+10,y-2],[x-3,y+5]],'#b8cac7','#506964');poly(g,[[x-8,y],[x-3,y+5],[x-3,y+8],[x-8,y+3]],'#698582');poly(g,[[x-3,y+5],[x+10,y-2],[x+10,y+1],[x-3,y+8]],'#789a98')}if(k==='arms'){line(g,[-8,7],[7,-10],'#d7e3dc',2);rect(g,-7,3,6,2,'#bca36b')}}
 else if(k==='herbs'){for(let j=-2;j<=2;j++){let x=j*3;line(g,[0,10],[x,-11+Math.abs(j)*3],'#779b69',1.2);for(let n=0;n<3;n++){artEllipse(g,x+(n%2?2:-2),-5+n*4,3,1.6,j%2?'#96b776':'#5d8e64')}}}
 else if(k==='cloth'){poly(g,[[-12,2],[-6,-10],[7,-8],[12,3],[4,10],[-8,8]],'#a3b8af','#566b5d');poly(g,[[-9,-1],[-4,-9],[5,-7],[8,1],[3,6],[-7,5]],'#d2d6b9');for(let j=0;j<4;j++)line(g,[-8+j*4,-1],[-4+j*4,6],'#829c8e',.8)}
 else if(k==='crystal'){poly(g,[[0,-14],[-10,-1],[-6,9],[4,11],[12,-2]],'#879bd5','#53688e');poly(g,[[0,-14],[-10,-1],[0,2],[4,11]],'#c4dbe7');poly(g,[[0,-14],[0,2],[12,-2]],'#aeb3e2')}
 else if(k==='knowledge'){artBlock(g,0,4,11,6,4,'wood',false,1);poly(g,[[-11,-2],[0,-7],[10,-3],[0,3]],'#e6d6af','#b29c70');line(g,[0,-7],[0,3],'#9a8158',1);for(let j=0;j<3;j++){line(g,[-8+j*2,-2-j*.7],[-2+j*.3,0-j*.9],'#8a886e',.6)}}
 else if(k==='relic'){diamond(g,0,0,11,12,'#a58351','#6d5b38');diamond(g,0,-1,8,8,'#d7ba78');diamond(g,0,-1,4,5,'#80b7af','#3d7e79');rect(g,-2,-14,4,3,'#e1c88b')}
 else ore('#9cae9a','#d7ddc8');
 return c
}
