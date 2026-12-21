'use strict';
// Original deterministic waterways. Connected river corridors, tributaries, lakes and sea.
// Coordinates scale with the compact world; precomputed only once per world size.
const PORTS={dock:{tier:1,berths:1},shipyard:{tier:2,berths:2},harbor:{tier:4,berths:3},navalBase:{tier:6,berths:5}};
const SHIPS={
 skiff:{name:'River Skiff',tier:1,hall:2,crew:4,draft:1,time:1200,power:8,cost:{wood:65,coin:35}},
 longboat:{name:'Oak Longboat',tier:2,hall:5,crew:8,draft:1,time:2700,power:22,cost:{wood:140,planks:35,coin:65}},
 cog:{name:'Merchant Cog',tier:3,hall:8,crew:12,draft:2,time:5400,power:44,cost:{wood:220,planks:95,cloth:30,coin:120}},
 caravel:{name:'Riverwind Caravel',tier:4,hall:14,crew:16,draft:2,time:9000,power:75,cost:{wood:340,planks:180,cloth:85,iron:20,coin:240}},
 galley:{name:'War Galley',tier:5,hall:20,crew:20,draft:2,time:14400,power:120,cost:{wood:550,planks:260,cloth:120,iron:65,coin:450}},
 carrack:{name:'Royal Carrack',tier:6,hall:30,crew:30,draft:2,time:21600,power:210,cost:{wood:850,planks:420,cloth:200,iron:140,coin:650}}
};
const NAVAL={
 12:{target:[86,79],tier:1,crew:2},13:{target:[190,118],tier:2,crew:4},
 14:{target:[145,228],tier:3,crew:6},15:{target:[50,242],tier:4,crew:8},
 16:{target:[226,243],tier:5,crew:12},17:{target:[121,249],tier:6,crew:18}
};
const waterCache=new Map(),waterRoutes=new Map(),NAV_DIR=[[1,0],[-1,0],[0,1],[0,-1]];
function makeWaterMap(size){
 if(waterCache.has(size))return waterCache.get(size);
 let a=new Uint8Array(size*size),scale=size/256;
 const put=(x,y,k)=>{if(x>=0&&y>=0&&x<size&&y<size)a[x+y*size]=Math.max(a[x+y*size],k)};
 const oval=(cx,cy,rx,ry,k)=>{cx*=scale;cy*=scale;rx*=scale;ry*=scale;for(let y=Math.floor(cy-ry);y<=cy+ry;y++)for(let x=Math.floor(cx-rx);x<=cx+rx;x++)if(((x-cx)/rx)**2+((y-cy)/ry)**2<1+.045*Math.sin(x*.6+y*.37))put(x,y,k)};
 const channel=(points,width,k)=>{for(let i=1;i<points.length;i++){let [ax,ay]=points[i-1],[bx,by]=points[i],steps=Math.ceil(Math.hypot(bx-ax,by-ay)*scale*3);for(let j=0;j<=steps;j++){let t=j/steps,cx=(ax+(bx-ax)*t)*scale,cy=(ay+(by-ay)*t)*scale,r=width*scale;for(let y=Math.floor(cy-r);y<=cy+r;y++)for(let x=Math.floor(cx-r);x<=cx+r;x++)if(Math.hypot(x-cx,y-cy)<=r)put(x,y,k)}}};
 for(let x=0;x<size;x++){let coast=(218+5*Math.sin(x/scale*.065)+3*Math.cos(x/scale*.12))*scale;for(let y=Math.ceil(coast);y<size;y++)put(x,y,4)}
 oval(86,79,18,12,3);oval(190,118,21,16,3);
 channel([[86,79],[106,87],[117,101],[139,112],[142,128],[146,151],[145,164],[137,183],[145,203],[145,232]],3,2);
 channel([[190,118],[177,135],[166,145],[145,164]],2.6,2);
 channel([[17,92],[44,94],[61,80],[86,79]],1.25,1);
 channel([[75,6],[62,27],[75,49],[86,79]],1.3,1);
 channel([[235,29],[219,64],[213,93],[190,118]],1.3,1);
 channel([[20,154],[47,153],[73,169],[103,162],[122,179],[137,183]],1.3,1);
 channel([[248,165],[224,157],[202,140],[190,118]],1.3,1);
 waterCache.set(size,a);return a;
}
function waterKind(x,y){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=WORLD||y>=WORLD)return 0;return S?.mapStyle==='waters'?makeWaterMap(WORLD)[x+y*WORLD]:terrain(x,y)==='water'?2:0}
function waterDepth(x,y){let k=waterKind(x,y);return k===1?1:k>1?2:0}
function isPathBuilding(b){return !!b&&['road','bridge'].includes(b.type)}
function edgeTiles(b){let a=[],n=B[b.type].size;for(let i=0;i<n;i++)a.push([b.x+i,b.y-1],[b.x+i,b.y+n],[b.x-1,b.y+i],[b.x+n,b.y+i]);return a.filter(([x,y])=>x>=0&&y>=0&&x<WORLD&&y<WORLD)}
function waterBerths(b){return edgeTiles(b).filter(([x,y])=>waterKind(x,y)>0&&!occupied.has(key(x,y)))}
function portRoadAccess(b){return edgeTiles(b).some(([x,y])=>isPathBuilding(buildingById.get(occupied.get(key(x,y)))))}
function isWaterfront(type){return !!PORTS[type]||type==='fishingPier'}
function berthLimit(b){return Math.min(waterBerths(b).length,PORTS[b.type].berths+Math.floor((b.level-1)/5))}
function portShips(b){return (S.ships||[]).filter(s=>s.port===b.id)}
function freeBerth(b,draft){let used=new Set((S.ships||[]).map(s=>s.berth.join(',')));return waterBerths(b).find(([x,y])=>waterDepth(x,y)>=draft&&!used.has(x+','+y))}
function bridgeAxis(x,y){for(let [dx,dy] of NAV_DIR){let b=buildingById.get(occupied.get(key(x+dx,y+dy)));if(b?.type==='bridge'&&Number.isInteger(b.axis))return b.axis}let ax=Number(!waterKind(x-1,y))+Number(!waterKind(x+1,y)),ay=Number(!waterKind(x,y-1))+Number(!waterKind(x,y+1));return ax>=ay?0:1}
function navalPlacement(type,x,y){
 if(isWaterfront(type)&&!edgeTiles({type,x,y}).some(([a,b])=>waterKind(a,b)>0))return'Build this structure on land adjoining water';
 if(type==='bridge'){if(![1,2].includes(waterKind(x,y)))return'Bridges can cross streams and rivers only';if((S.ships||[]).some(s=>s.berth[0]===x&&s.berth[1]===y))return'A ship berth occupies this water tile';if(!NAV_DIR.some(([a,b])=>{let tx=x+a,ty=y+b;return tx>=0&&ty>=0&&tx<WORLD&&ty<WORLD&&(!waterKind(tx,ty)||buildingById.get(occupied.get(key(tx,ty)))?.type==='bridge')}))return'Build a bridge from a bank or an existing bridge segment'}
 return'';
}
function findWaterfront(type='dock'){let best=null,dist=Infinity,h=hall();for(let y=0;y<WORLD;y++)for(let x=0;x<WORLD;x++){let d=Math.abs(x-h.x)+Math.abs(y-h.y);if(d>=dist||!claimed(x,y)||waterKind(x,y)||!NAV_DIR.some(([a,b])=>waterKind(x+a,y+b)))continue;if(!canPlace(type,x,y,true)){best={x,y};dist=d}}return best}
function shipBuildError(b,type){let d=SHIPS[type];if(!b||!PORTS[b.type]||!d)return'Choose a valid ship and port';if(hall().level<d.hall)return'Requires Hall '+d.hall;if(PORTS[b.type].tier<d.tier)return'Requires a larger port';if(!portRoadAccess(b))return'Build a road alongside this port';if(portShips(b).length>=berthLimit(b))return'All berths occupied';if(!freeBerth(b,d.draft))return'No unoccupied berth of suitable depth';if(!afford(d.cost))return'Not enough resources';return''}
function buildShip(id,type){let b=buildingById.get(id),error=shipBuildError(b,type);if(error)return error;let d=SHIPS[type],berth=freeBerth(b,d.draft);if(!pay(d.cost))return'Not enough resources';S.ships.push({id:S.nextShip++,type,port:id,berth,ready:S.elapsed+d.time,quest:null});log(d.name+' laid down.');dirty=true;return''}
function shipById(id){return S.ships?.find(s=>s.id===Number(id))}
function shipStatus(s){return s.quest?'On expedition':s.ready>S.elapsed?'Under construction':'Docked'}
function scrapShip(id){let s=shipById(id);if(!s||s.quest)return'Ships at sea cannot be dismantled';reward({wood:Math.floor(SHIPS[s.type].cost.wood*.2)});S.ships=S.ships.filter(v=>v.id!==id);dirty=true;return''}
function navalLocation(idx){let t=NAVAL[idx].target;return{x:Math.round(t[0]*WORLD/256),y:Math.round(t[1]*WORLD/256)}}
function findWaterPath(start,end,draft){let id=[WORLD,S.mapStyle,...start,...end,draft].join(':');if(waterRoutes.has(id))return waterRoutes.get(id);let result=null;
 if(waterDepth(...start)>=draft&&waterDepth(...end)>=draft){let a=key(...start),b=key(...end),parent=new Int32Array(WORLD*WORLD);parent.fill(-1);parent[a]=a;let queue=new Int32Array(WORLD*WORLD),tail=1;queue[0]=a;for(let i=0;i<tail;i++){let k=queue[i];if(k===b){result=[];while(k!==a){result.push([k%WORLD,Math.floor(k/WORLD)]);k=parent[k]}result.push(start.slice());result.reverse();break}let x=k%WORLD,y=Math.floor(k/WORLD);for(let [dx,dy] of NAV_DIR){let tx=x+dx,ty=y+dy,k2=key(tx,ty);if(waterDepth(tx,ty)<draft||parent[k2]!==-1)continue;parent[k2]=k;queue[tail++]=k2}}}
 if(waterRoutes.size>=96)waterRoutes.delete(waterRoutes.keys().next().value);waterRoutes.set(id,result);return result}
function navalRoute(ship,idx){if(!ship||!NAVAL[idx]||S.mapStyle!=='waters')return null;let t=navalLocation(idx);return findWaterPath(ship.berth,[t.x,t.y],SHIPS[ship.type].draft)}
function navalError(idx,ship){let n=NAVAL[idx];if(!n)return'';if(S.mapStyle!=='waters')return'Naval destinations require a new waterways realm';if(!ship)return'Choose a commissioned ship';if(ship.quest||ship.ready>S.elapsed)return'Ship is not ready';if(SHIPS[ship.type].tier<n.tier)return'This voyage requires a larger vessel';if(!portRoadAccess(buildingById.get(ship.port)))return'Connect the home port to a road';if(!navalRoute(ship,idx))return'No navigable water route for this ship';return''}
function partyLimit(idx,ship){return NAVAL[idx]?(ship?SHIPS[ship.type].crew:0):raidLimit()}
function shipPosition(s){let q=S.quests.find(q=>q.id===s.quest);if(!q?.path?.length)return{x:s.berth[0],y:s.berth[1],dir:1,moving:false};let t=clamp((S.elapsed-q.start)/(q.end-q.start),0,1),f=t<.35?t/.35:t>.65?(1-t)/.35:1,k=f*(q.path.length-1),a=q.path[Math.floor(k)],b=q.path[Math.min(q.path.length-1,Math.floor(k)+1)],r=k%1;return{x:a[0]+(b[0]-a[0])*r,y:a[1]+(b[1]-a[1])*r,dir:((b[0]-a[0])-(b[1]-a[1])>=0?1:-1)*(t>.65?-1:1),moving:t<.35||t>.65}}
function validateNaval(s,size){
 if(s.mapStyle!==undefined&&!['waters','legacy'].includes(s.mapStyle))return false;
 if(s.ships===undefined)return !s.quests.some(q=>NAVAL[q.idx]||q.ship);
 if(!Array.isArray(s.ships)||s.ships.length>5000||!Number.isInteger(s.nextShip)||s.nextShip<1)return false;
 let ids=new Set(),berths=new Set(),ports=new Map(s.buildings.map(b=>[b.id,b])),validPoint=v=>Array.isArray(v)&&v.length===2&&v.every(n=>Number.isInteger(n)&&n>=0&&n<size),map=s.mapStyle==='waters'?makeWaterMap(size):null;
 for(let v of s.ships){let d=SHIPS[v?.type],b=ports.get(v?.port);if(!d||!b||!PORTS[b.type]||PORTS[b.type].tier<d.tier||!Number.isInteger(v.id)||v.id<1||v.id>=s.nextShip||ids.has(v.id)||!validPoint(v.berth)||berths.has(v.berth.join(','))||!Number.isFinite(v.ready)||v.ready<0)return false;let [x,y]=v.berth,n=B[b.type].size;if(!((x>=b.x&&x<b.x+n&&(y===b.y-1||y===b.y+n))||(y>=b.y&&y<b.y+n&&(x===b.x-1||x===b.x+n))))return false;if(map&&(!map[x+y*size]||(d.draft===2&&map[x+y*size]===1)))return false;if(v.quest!=null&&!s.quests.some(q=>q.id===v.quest&&q.ship===v.id))return false;ids.add(v.id);berths.add(v.berth.join(','))}
 for(let q of s.quests){if(!NAVAL[q.idx]){if(q.ship!=null)return false;continue}let v=s.ships.find(v=>v.id===q.ship&&v.quest===q.id);if(!v||!map||q.ids.length>SHIPS[v.type].crew||q.ids.length<NAVAL[q.idx].crew||SHIPS[v.type].tier<NAVAL[q.idx].tier||!Array.isArray(q.path)||q.path.length<1||q.path.length>size*size||!q.path.every((p,i)=>validPoint(p)&&map[p[0]+p[1]*size]>=SHIPS[v.type].draft&&(!i||Math.abs(p[0]-q.path[i-1][0])+Math.abs(p[1]-q.path[i-1][1])===1)))return false;if(q.path[0].join(',')!==v.berth.join(',')||q.path.at(-1).join(',')!==NAVAL[q.idx].target.map(x=>Math.round(x*size/256)).join(','))return false}
 return true;
}
