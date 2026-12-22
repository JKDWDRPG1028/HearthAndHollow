'use strict';
// Shared atlas crops keep the four enemy armies and settlements inexpensive to draw.
const factionOriginalMonster=monsterSprite,factionOriginalRaid=spriteRaidSite,factionOriginalTerrain=terrainTile;
monsterSprite=function(type,face=1){
 let region=elderRegion('faction-enemies',FACTION_ENEMY_ART[type]);if(!region)return factionOriginalMonster(type,face);
 let k='faction/'+type+'/'+face;if(tacticalMonsterCache.has(k))return tacticalMonsterCache.get(k);
 let {c,g}=artSurface(98,98),m=MONSTERS[type],large=m.faction==='jotun'||m.faction==='dragon',[w,h]=elderSize(region,large?94:82,large?86:72);
 g.translate(49,83);g.scale(face,1);artEllipse(g,0,0,w*.4,5,'#11181170');elderDraw(g,region,-w/2,2-h,w,h);tacticalMonsterCache.set(k,c);return c
};
function factionSiteSprite(f,chapter,season,detail,res=1){
 let index=FACTIONS[f].art*2+Number(chapter>=2),region=elderRegion('faction-sites',index),w0=chapter>=2?88:72,h0=chapter>=2?86:68;
 if(!region)return elderPropSprite(chapter>=2?8:9,'faction-fallback-'+f,res,w0,h0,season)||factionOriginalRaid(0,season,detail,res);
 let ox=Math.ceil(w0/2+10),oy=Math.ceil(h0+8),c=artCached('faction/site/'+f+'/'+chapter+'/'+res,ox*2*res,(oy+13)*res,g=>{g.scale(res,res);g.translate(ox,oy);let[w,h]=elderSize(region,w0,h0);artShadow(g,0,0,w*.4,6,detail);elderDraw(g,region,-w/2,5-h,w,h)});
 return{c,ox,oy,res}
}
spriteRaidSite=function(idx,season,detail,res=1){let r=FACTION_RAIDS[idx];return r?factionSiteSprite(r.faction,r.chapter,season,detail,res):factionOriginalRaid(idx,season,detail,res)};
terrainTile=function(g,x,y,wx,wy,t,season,detail){factionOriginalTerrain(g,x,y,wx,wy,t,season,detail);let f=factionAt(wx,wy);if(f&&t!=='water'&&t!=='void'){let tint={pirate:'#b89a5320',viking:'#82734b20',jotun:'#accee522',dragon:'#723d302b'};diamond(g,x,y,TW,TH,tint[f])}};
