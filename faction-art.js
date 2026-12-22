'use strict';
// Shared atlas crops keep the four enemy armies and settlements inexpensive to draw.
const factionOriginalMonster=monsterSprite,factionOriginalRaid=spriteRaidSite,factionOriginalTerrain=terrainTile;
// These artists' silhouettes cross the nominal 256-pixel atlas grid. Each
// sprite gets an individually fitted region rather than a fixed cell. Remove
// disconnected neighboring fragments once, then use the normal sprite cache.
const factionCropBoxes=[[5,0,225,254],[280,0,193,254],[526,0,232,253],[754,0,270,254],[2,252,222,252],[254,255,216,252],[490,251,260,255],[759,250,265,253],[4,504,219,257],[235,499,240,265],[490,485,251,274],[737,493,287,267],[0,792,225,221],[222,758,238,255],[419,757,301,256],[716,749,308,264]];
let factionCleanAtlas=null,factionCropCache=new Map();
function factionCleanRegion(index){
 let atlas=ELDER.atlases['faction-enemies'],box=factionCropBoxes[index];if(!atlas||!box)return null;
 if(factionCleanAtlas!==atlas){factionCleanAtlas=atlas;factionCropCache.clear()}
 if(factionCropCache.has(index))return factionCropCache.get(index);
 let [x,y,w,h]=box,{c,g}=artSurface(w,h);
 // Separate the dragonkin spear from the adjacent wyvern wing with an
 // individually traced edge; keep the complete wing rather than crop its tip.
 g.save();if(index===13||index===14){g.beginPath();let points=index===13?[[0,0],[w,0],[w,35],[203,75],[192,118],[175,164],[196,h],[0,h]]:[[42,0],[w,0],[w,h],[0,h],[0,160],[13,110],[18,72]];for(let [i,p] of points.entries())i?g.lineTo(...p):g.moveTo(...p);g.closePath();g.clip()}
 g.drawImage(atlas,x,y,w,h,0,0,w,h);g.restore();
 let im=g.getImageData(0,0,w,h),data=im.data,n=w*h,seen=new Uint8Array(n),largest=[],q=[];
 // Highly saturated matte specks at cutout edges are not painted sprite detail.
 for(let i=0;i<n;i++){let k=i*4,r=data[k],b=data[k+2],gr=data[k+1];if(data[k+3]<10||(r>225&&gr<30&&b<40)||(b>235&&gr>220&&r<30))data[k+3]=0}
 for(let i=0;i<n;i++){if(seen[i]||data[i*4+3]<38)continue;seen[i]=1;q=[i];for(let j=0;j<q.length;j++){let k=q[j],xx=k%w,yy=(k/w)|0;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){let nx=xx+ox,ny=yy+oy,nn=ny*w+nx;if(nx<0||ny<0||nx>=w||ny>=h||seen[nn]||data[nn*4+3]<38)continue;seen[nn]=1;q.push(nn)}}if(q.length>largest.length)largest=q}
 if(largest.length){let keep=new Uint8Array(n);for(let k of largest)keep[k]=1;for(let k of largest){let xx=k%w,yy=(k/w)|0;for(let oy=-1;oy<=1;oy++)for(let ox=-1;ox<=1;ox++){let nx=xx+ox,ny=yy+oy;if(nx>=0&&ny>=0&&nx<w&&ny<h&&data[(ny*w+nx)*4+3]<38)keep[ny*w+nx]=1}}for(let i=0;i<n;i++)if(!keep[i])data[i*4+3]=0;g.putImageData(im,0,0)}
 let result={a:c,r:[0,0,w,h]};factionCropCache.set(index,result);return result
}
monsterSprite=function(type,face=1){
 let region=factionCleanRegion(FACTION_ENEMY_ART[type]);if(!region)return factionOriginalMonster(type,face);
 let k='faction/'+type+'/'+face;if(tacticalMonsterCache.has(k))return tacticalMonsterCache.get(k);
 let {c,g}=artSurface(98,98),m=MONSTERS[type],large=m.faction==='jotun'||m.faction==='dragon',[w,h]=elderSize(region,large?94:82,large?73:68);
 g.translate(49,74);g.scale(face,1);artEllipse(g,0,0,w*.4,5,'#11181170');elderDraw(g,region,-w/2,2-h,w,h);tacticalMonsterCache.set(k,c);return c
};
function factionSiteSprite(f,chapter,season,detail,res=1){
 let index=FACTIONS[f].art*2+Number(chapter>=2),region=elderRegion('faction-sites',index),w0=chapter>=2?88:72,h0=chapter>=2?86:68;
 if(!region)return elderPropSprite(chapter>=2?8:9,'faction-fallback-'+f,res,w0,h0,season)||factionOriginalRaid(0,season,detail,res);
 let ox=Math.ceil(w0/2+10),oy=Math.ceil(h0+8),c=artCached('faction/site/'+f+'/'+chapter+'/'+res,ox*2*res,(oy+13)*res,g=>{g.scale(res,res);g.translate(ox,oy);let[w,h]=elderSize(region,w0,h0);artShadow(g,0,0,w*.4,6,detail);elderDraw(g,region,-w/2,5-h,w,h)});
 return{c,ox,oy,res}
}
spriteRaidSite=function(idx,season,detail,res=1){let r=FACTION_RAIDS[idx];return r?factionSiteSprite(r.faction,r.chapter,season,detail,res):factionOriginalRaid(idx,season,detail,res)};
terrainTile=function(g,x,y,wx,wy,t,season,detail){factionOriginalTerrain(g,x,y,wx,wy,t,season,detail);let f=factionAt(wx,wy);if(f&&t!=='water'&&t!=='void'){let tint={pirate:'#b89a5320',viking:'#82734b20',jotun:'#accee522',dragon:'#723d302b'};diamond(g,x,y,TW,TH,tint[f])}};
