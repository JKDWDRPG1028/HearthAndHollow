'use strict';
let questView='active',activeSiteId='briar',activeMode=0,activeParty=new Set(),activePartySearch='',tacticsVisible=false,tacSelected=null,tacMode='move',tacMessage='',activePartyInitialized=false,tacFxRunning=false;
function resetAdventureUI(){activeSiteId='briar';activeMode=0;activeParty.clear();activePartyInitialized=false;activePartySearch='';questView='active';tacticsVisible=false;tacSelected=null;tacMode='move';const s=$('tacticsScreen');if(s)s.hidden=true}
function suggestedActiveParty(){activePartyInitialized=true;
 let ps=S.people.filter(p=>!p.quest&&p.hp>=45).sort((a,b)=>{let score=p=>adventureStats(p).atk*2+adventureStats(p).hp*.2+(!p.work&&!p.order?14:0)+(activeClass(p.role)==='Healer'?12:0)+(ROLE[p.role].combat?5:0);return score(b)-score(a)});
 let site=siteById(activeSiteId);let n=Math.min(4,site?.rank===1?3:4,ps.length);while(n>=2&&!afford(activeCost(site,ps.slice(0,n).map(p=>p.id),activeMode)))n--;activeParty=new Set(ps.slice(0,Math.max(0,n)).map(p=>p.id))
}
function chapterCard(){
 let c=chapterStatus();if(!c)return '<div class="card chronicleCard"><h3>Chronicle completed</h3><p class="desc">Your realm’s founding saga is complete. Continue exploring Veteran adventures and building the kingdom.</p></div>';
 return '<div class="card chronicleCard"><div class="row between"><small class="eyebrow">REALM CHRONICLE</small><small>Chapter '+(S.campaign.chapter+1)+' / '+CHAPTERS.length+'</small></div><h3>'+c.name+'</h3><p class="desc">'+c.text+'</p><div class="row between"><small>'+c.target+'</small><b class="gold">'+c.current+'/'+c.need+'</b></div>'+progress(c.current,c.need)+ (c.ready?rewardList(c.reward)+btn('Claim chapter reward','claimChapter','','wide primary'):btn(c.action==='activeBoard'?'Explore now':'View objective',c.action,c.arg||'','wide '+(c.action==='activeBoard'?'primary':'')))+'</div>'
}
function villageEventCard(){
 let e=S.campaign.event;if(!e)return'';let d=REALM_EVENTS[e.idx];return '<div class="card villageEvent"><div class="row between"><small class="eyebrow">VILLAGE NEWS</small><span class="badge gold">Decision</span></div><h3>'+d.title+'</h3><p class="desc">'+d.text+'</p>'+d.options.map((o,i)=>{let err=eventOptionError(o);return '<div class="eventChoice"><b>'+o.label+'</b>'+costs(o.cost)+(Object.keys(o.reward).length?rewardList(o.reward):'')+(o.recruit?'<small>Recruit one experienced villager</small>':o.xp?'<small>Resident experience +'+o.xp+'</small>':o.heal?'<small>Resident recovery +'+o.heal+'%</small>':'')+btn('Choose','eventDecision',i,'wide',!!err)+(err?'<small class="red">'+err+'</small>':'')+'</div>'}).join('')+btn('Decline politely','eventDecision',-1,'wide small')+'</div>'
}
function careerCard(p){
 let c=p.career||{wins:0,kills:0,runs:0,points:0,talents:{},history:[]},d=adventureStats(p),title=c.wins>=25?'Realm Champion':c.wins>=12?'Veteran Pathfinder':c.wins>=5?'Seasoned Adventurer':c.wins>=1?'Trailblazer':'Unproven';
 return '<div class="card heroCareer"><div class="row between"><h3>'+title+'</h3><span class="badge gold">'+d.class+'</span></div><p class="desc">'+BIO_ORIGINS[hash(p.id,23,81)%BIO_ORIGINS.length]+'</p><div class="statgrid">'+stat('Adventure victories',c.wins)+stat('Foes defeated',c.kills)+stat('Max HP',d.hp)+stat('Attack damage',d.atk)+stat('Movement',d.move+' tiles')+stat('Focus',d.focus)+'</div><p class="desc"><b>'+ACTIVE_CLASSES[d.class].skill+'</b> · '+ACTIVE_CLASSES[d.class].description+'</p>'+(!p.quest&&p.hp<100?'<div class="log"><small>Field medicine restores 30% health</small>'+costs(treatmentCost())+btn('Treat injuries','treatHero',p.id,'wide small',!afford(treatmentCost()))+'</div>':'')+'<details id="heroTalent'+p.id+'" '+(c.points?'open':'')+'><summary>Adventure talents · '+c.points+' point'+(c.points===1?'':'s')+' available</summary>'+Object.entries(TALENTS).map(([k,t])=>'<div class="log"><div class="row between"><b>'+t.name+'</b><span class="badge">'+(c.talents[k]||0)+'/3</span></div><small>'+t.desc+(t.requires?' · requires '+TALENTS[t.requires].name+' rank 2':'')+'</small>'+btn('Learn rank '+((c.talents[k]||0)+1),'learnTalent',p.id+':'+k,'wide small',!c.points||!!p.quest||(c.talents[k]||0)>=3||!!(t.requires&&(c.talents[t.requires]||0)<2))+'</div>').join('')+'</details>'+(c.history.length?'<details id="heroHistory'+p.id+'"><summary>Adventure history</summary>'+c.history.map(h=>'<div class="log"><b>'+siteById(h.site).name+'</b><br><small>Day '+h.day+' · '+h.outcome+' · '+h.kills+' foes defeated</small></div>').join('')+'</details>':'')+'</div>'
}
function activeHistoryCard(){
 return '<details id="activeHistory" class="card"><summary>Adventure chronicle · '+S.activeHistory.length+' recent journeys</summary>'+(S.activeHistory.length?S.activeHistory.slice(0,15).map(h=>'<div class="log"><div class="row between"><b>'+siteById(h.site).name+'</b><span class="badge '+(h.outcome==='victory'?'green':'red')+'">'+h.outcome+'</span></div><small>'+h.people.length+' villagers · '+h.kills+' foes · '+h.turns+' rounds · '+h.xp+' XP</small>'+rewardList(h.gains)+(h.item?'<small class="gold">'+esc(h.item)+'</small>':'')+'</div>').join(''):'<p class="desc">Your first journey has yet to be written.</p>')+'</details>'
}
function guildCard(){let g=S.guild,c=g.contract,rep='<div class="guildRep">'+Object.entries(GUILD_DEFS).map(([k,d])=>'<small>'+d.name+' <b>'+g.rep[k]+'</b></small>').join('')+'</div>';let detail='';
 if(c){let p=guildProgress(c),d=GUILD_DEFS[c.key];detail='<h4>'+d.title+'</h4><p class="desc">'+d.desc+'</p>'+progress(p,c.need)+'<small>Progress '+p+'/'+c.need+'</small>'+costs(c.cost)+rewardList(c.reward)+btn('Claim contract reward','guildClaim','','primary wide',p<c.need)+btn('Abandon contract','guildCancel','','small wide')}
 else if(S.elapsed<g.next)detail='<p class="desc">New contracts arrive in <span data-timer="'+g.next+'">'+timeText(g.next-S.elapsed)+'</span>.</p>';
 else detail='<p class="desc">Choose one patron. Complete the contract to gain standing and supplies; higher standing offers harder contracts.</p>'+Object.entries(GUILD_DEFS).map(([k,d])=>{let o=guildOffer(k);return '<div class="log"><div class="row between"><b>'+d.title+'</b><span class="badge">Rank '+o.tier+'</span></div><small>'+d.desc+(k==='merchants'?'':' · Target '+o.need)+'</small>'+costs(o.cost)+rewardList(o.reward)+btn('Accept','guildAccept',k,'wide small')+'</div>'}).join('');
 return '<details class="card guildCard" id="guildDetails" '+(c?'open':'')+'><summary>Fellowship contracts'+(c?' · Active':'')+'</summary>'+rep+detail+'</details>'}
function activeBoard(){
 let site=siteById(activeSiteId)||ADVENTURE_SITES[0];activeSiteId=site.id;if(!activeClear(site.id))activeMode=0;
 if(S.adventure){let a=S.adventure,s=activeSite();return '<div class="card questHero"><small class="eyebrow">EXPEDITION IN PROGRESS</small><h2>'+s.name+'</h2><p class="desc">Floor '+a.floor+'/'+s.floors+' · round '+a.room.round+' · '+activeAlive(a).length+' of '+a.room.units.length+' adventurers standing. Your tactical progress is saved.</p>'+btn('Resume adventure','resumeAdventure','','primary wide')+'</div>'+guildCard()+activeHistoryCard()+treasurePanel()}
 let available=S.people.filter(p=>!p.quest&&p.hp>=45),availSet=new Set(available.map(p=>p.id));activeParty=new Set([...activeParty].filter(id=>availSet.has(id)).slice(0,4));if(!activePartyInitialized&&available.length>=2)suggestedActiveParty();
 let chosen=[...activeParty].map(id=>peopleById.get(id)),cost=activeCost(site,[...activeParty],activeMode),gate=activeGate(site),unlocked=activeUnlocked(site,activeMode),q=activePartySearch.toLowerCase().trim(),list=available.filter(p=>!q||(p.name+' '+p.role).toLowerCase().includes(q)).sort((a,b)=>Number(activeParty.has(b.id))-Number(activeParty.has(a.id))||Number(!b.work&&!b.order)-Number(!a.work&&!a.order)||a.id-b.id);
 let html='<div class="card questHero theme-'+site.theme+'"><small class="eyebrow">PLAYABLE ADVENTURE</small><h2>'+site.name+'</h2><p class="desc">'+site.desc+'</p><div class="actions"><span class="badge">'+site.floors+' floor'+(site.floors===1?'':'s')+'</span><span class="badge">2–4 heroes</span><span class="badge '+(unlocked?'green':'red')+'">'+(unlocked?'Open':gate)+'</span></div>'+btn('Locate entrance','locateActiveSite',site.id,'small wide')+'</div>';
 html+='<div class="card"><label class="muted">Destination</label><select class="wide" id="activeSiteSelect">'+ADVENTURE_SITES.map(s=>'<option value="'+s.id+'" '+(site.id===s.id?'selected':'')+'>'+s.name+' · '+(activeUnlocked(s)?activeClear(s.id)?'Cleared':'Open':activeGate(s))+'</option>').join('')+'</select><label class="muted">Challenge</label><select class="wide" id="activeModeSelect"><option value="0" '+(!activeMode?'selected':'')+'>Normal</option><option value="1" '+(activeMode?'selected':'')+' '+(!activeClear(site.id)?'disabled':'')+'>Veteran · stronger foes, greater loot</option></select><div class="row between section"><h4>Your company · '+chosen.length+'/4</h4>'+btn('Suggest','suggestActive','','small')+'</div><p class="desc">Villagers away on adventures stop working. Select a blend of skills; even Laborers can fight and heal. No waiting: take your turns whenever you like.</p><input id="activePartySearch" type="search" class="wide" placeholder="Find a healthy villager" value="'+esc(activePartySearch)+'"><div class="activeRoster">'+list.slice(0,40).map(p=>{let st=adventureStats(p);return '<label class="row partyRow"><input type="checkbox" data-active-party="'+p.id+'" '+(activeParty.has(p.id)?'checked':'')+'><span class="grow"><b>'+esc(p.name)+'</b><br><small>'+p.role+' · '+st.class+' · '+Math.floor(p.hp)+'% health</small></span><span class="badge">'+st.atk+' ATK</span></label>'}).join('')+(!list.length?'<p class="desc">No matching available villagers. Let injured residents recover at home.</p>':'')+'</div><div class="statgrid">'+stat('Total attack',chosen.reduce((n,p)=>n+adventureStats(p).atk,0))+stat('Total max HP',chosen.reduce((n,p)=>n+adventureStats(p).hp,0))+'</div><small>Provision cost</small>'+costs(cost)+'<small>Objective reward '+(activeClear(site.id,activeMode)?'· repeat rewards reduced':'· first clear includes treasure')+'</small>'+rewardList(Object.fromEntries(Object.entries(site.reward).map(([k,v])=>[k,Math.round(v*(activeClear(site.id,activeMode)?.48:1)*(activeMode?1.35:1))])))+btn(unlocked?'Enter adventure':'Locked · '+gate,'startAdventure','','primary wide',!unlocked||chosen.length<2||!afford(cost))+'</div>';
 html+=guildCard()+activeHistoryCard()+treasurePanel();return html
}
function adventureTab(){return '<div class="adventureTabs">'+btn('Tactical combat','questView','active',questView==='active'?'active':'')+btn('Scout the land','questView','scout',questView==='scout'?'active':'')+btn('Raids & voyages','questView','idle',questView==='idle'?'active':'')+'</div>'+(questView==='active'?activeBoard():questView==='scout'?scoutingBoard():idleAdventureTab())}
function tacBtn(label,action,klass='',disabled=false,id=''){return '<button data-tact="'+action+'" data-id="'+esc(id)+'" class="'+klass+'" '+(disabled?'disabled':'')+'>'+label+'</button>'}
function showTactics(){if(!S.adventure)return;tacticsVisible=true;tacSelected=activeAlive()[0]?.id;tacMode='move';tacMessage='';$('tacticsScreen').hidden=false;renderTactics();requestAnimationFrame(()=>renderTacticCanvas())}
function closeTactics(){tacticsVisible=false;$('tacticsScreen').hidden=true;tacMessage='';lastFrame=-Infinity;questView='active';showTab('adventure')}
function renderTacticCanvas(){if(tacticsVisible&&S.adventure)drawTacticalMap($('tacticalMap'),S.adventure,tacSelected,tacMode)}
function tacSelectedUnit(){let a=S.adventure,u=activeUnits(a).find(v=>v.id===tacSelected);if(!u||u.hp<=0){u=activeAlive(a)[0];tacSelected=u?.id}return u}
function tacticObjective(a){let chief=a.room.enemies.find(e=>e.chief);return chief?.hp>0?'Explore and defeat the '+MONSTERS[chief.type].name:!a.room.cache.opened?'Recover the golden objective cache':a.floor<activeSite().floors?'Reach the marked stairway to descend':'Reach the marked exit to return victorious'}
function renderTactics(){
 if(!tacticsVisible||!S.adventure)return;let a=S.adventure,r=a.room,site=activeSite(),u=tacSelectedUnit(),p=peopleById.get(u.id),cl=ACTIVE_CLASSES[u.class];
 $('tacTitle').textContent=site.name;$('tacMeta').textContent='Floor '+a.floor+'/'+site.floors+' · Round '+r.round+' · '+(a.mode?'Veteran':'Normal');$('tacObjective').textContent=tacticObjective(a);
 let active=r.units.map((v,i)=>{let pp=peopleById.get(v.id);return tacBtn('<span class="unitNumber">'+(i+1)+'</span><span class="unitInfo"><b>'+esc(pp.name.split(' ')[0])+'</b><small>'+v.class+' · '+v.hp+'/'+v.maxHp+' HP</small><span class="unitHP"><i style="width:'+Math.round(v.hp/v.maxHp*100)+'%"></i></span></span><span class="apPips">'+('●'.repeat(v.ap))+'<span>'+('○'.repeat(2-v.ap))+'</span></span>','selectUnit','unitCard '+(v.id===u.id?'chosen':'')+(v.hp<=0?' down':''),v.hp<=0,v.id)}).join('');
 let no=u.ap<1,adjacent=k=>aDist(u,r[k])<=1,context=[];
 if(adjacent('cache')&&!r.cache.opened)context.push(tacBtn('Recover objective','interact','primary',no||r.enemies.some(e=>e.chief&&e.hp>0),'cache'));
 if(adjacent('side')&&!r.side.opened)context.push(tacBtn('Search chest','interact','',no,'side'));
 if(adjacent('shrine')&&!r.shrine.used){context.push(tacBtn('Shrine: heal party','interact','',no,'shrine:heal'),tacBtn('Shrine: restore focus','interact','',no,'shrine:focus'))}
 if(adjacent('exit'))context.push(tacBtn(a.floor===site.floors?'Extract victorious':'Descend to next floor','interact','primary',!r.cache.opened||r.enemies.some(e=>e.chief&&e.hp>0),'exit'));
 let instructions=tacMode==='skill'?cl.description+' Tap a target.' :tacMode==='attack'?'Tap an outlined enemy in range.':'Tap a highlighted tile to move, an enemy to attack, or an ally to select. Each action costs 1 AP. The next ready hero is selected automatically.';
 if(tacMode==='skill'&&['Sentinel','Vanguard'].includes(u.class))instructions=cl.description;
 $('tacParty').innerHTML=active;
 $('tacControls').innerHTML='<div class="tacUnitHeading"><div><h3>'+esc(p.name)+'</h3><small>'+p.role+' · '+u.class+'</small></div><div class="tacStats"><b>'+u.ap+'/2 AP</b><span>'+u.focus+'/'+u.maxFocus+' focus</span></div></div><div class="tacControlGrid">'+tacBtn('Move','mode',''+(tacMode==='move'?'active':''),no,'move')+tacBtn('Attack · '+u.atk,'mode',''+(tacMode==='attack'?'active':''),no,'attack')+tacBtn(cl.skill,'skill',tacMode==='skill'?'active':'',no||!u.focus)+tacBtn('End round →','endRound','primary')+'</div><p class="tacHelp">'+instructions+'</p>'+(context.length?'<div class="contextActions">'+context.join('')+'</div>':'')+'<div class="tacNotice" role="status">'+esc(tacMessage)+'</div>';
 $('tacLog').innerHTML='<div class="row between"><b>Battle journal</b><small>'+a.kills+' defeated</small></div>'+r.enemies.filter(e=>e.hp>0&&e.charge&&activeVisible(a,e.x,e.y)).map(e=>'<div class="warningText">⚠ '+MONSTERS[e.type].name+' is charging! Avoid the orange tiles.</div>').join('')+a.messages.slice(0,6).map(m=>'<div class="battleLog">'+esc(m)+'</div>').join('');
 $('tacBag').innerHTML='<small>Recovered (secured on victory)</small>'+rewardList(a.bag);
 renderTacticCanvas();
}
function animateTacticFX(){if(tacFxRunning||!tacticsVisible)return;tacFxRunning=true;let start=Date.now(),frame=()=>{if(!tacticsVisible||!S.adventure||Date.now()-start>700){tacFxRunning=false;return}renderTacticCanvas();requestAnimationFrame(frame)};requestAnimationFrame(frame)}
function afterTac(error){tacMessage=error||'';if(!error){saveOK=save();if(S.adventure){let u=tacSelectedUnit();if(u?.ap===0){let next=activeAlive().find(v=>v.ap>0);if(next){tacSelected=next.id;tacMode='move'}}}if(!S.adventure){let h=S.activeHistory[0];closeTactics();adventureReport(h);return}}
 renderTactics();if(!error)animateTacticFX();
}
function adventureReport(h){if(!h)return;let result=h.outcome==='victory',site=siteById(h.site);modal('<div class="adventureReport"><small class="eyebrow">'+(result?'ADVENTURE COMPLETED':'PARTY RETURNED')+'</small><h2>'+site.name+'</h2><p class="desc">'+(result?'The company has secured its objective and returned to the settlement.':h.outcome==='retreat'?'Your party retreated safely, leaving its recovered supplies behind.':'Your party was rescued. Injured villagers recover in town; no one was permanently lost.')+'</p><div class="statgrid">'+stat('Outcome',result?'Victory':h.outcome)+stat('Foes defeated',h.kills)+stat('Rounds',h.turns)+stat('XP per villager',h.xp)+'</div>'+(result?'<h3>Recovered loot</h3>'+rewardList(h.gains)+(h.item?'<p class="gold">'+esc(h.item)+'</p>':'')+(h.first?'<p class="green">First clear: each adventurer earned a talent point.</p>':''):'')+btn('Return to the realm','closeAdventureReport','','primary wide')+(result?btn('View villagers & talents','reportPeople','','wide'):'')+'</div>')}
function onTacTap(e){if(!tacticsVisible||!S.adventure)return;let cv=$('tacticalMap'),geom=cv._tacGeometry;if(!geom)return;let r=cv.getBoundingClientRect(),x=Math.floor((e.clientX-r.left-geom.ox)/geom.s),y=Math.floor((e.clientY-r.top-geom.oy)/geom.s);if(!aValid(x,y))return;let a=S.adventure,u=tacSelectedUnit(),ally=a.room.units.find(v=>v.hp>0&&v.x===x&&v.y===y),enemy=a.room.enemies.find(v=>v.hp>0&&v.x===x&&v.y===y&&activeVisible(a,x,y));
 if(tacMode==='skill'){if(u.class==='Sentinel'||u.class==='Vanguard'){afterTac(activeAttack(u.id,u.x,u.y,true));return}afterTac(activeAttack(u.id,x,y,true));if(!tacMessage)tacMode='move';if(S.adventure)renderTactics();return}
 if(ally){tacSelected=ally.id;tacMode='move';tacMessage='';renderTactics();return}
 if(enemy){afterTac(activeAttack(u.id,x,y));return}
 let k=['cache','side','shrine','exit'].find(k=>a.room[k].x===x&&a.room[k].y===y&&a.room.revealed[aKey(x,y)]&&aDist(u,a.room[k])<=1);
 if(k&&k!=='shrine'){afterTac(activeInteract(u.id,k));return}
 if(tacMode==='attack'){afterTac('Choose a visible enemy or switch to Move.');return}
 afterTac(activeMove(u.id,x,y))
}
function handleTacticsClick(e){let b=e.target.closest('button[data-tact]');if(!b||b.disabled||!tacticsVisible||!S.adventure)return;let a=b.dataset.tact,id=b.dataset.id,u=tacSelectedUnit();switch(a){
 case'realm':closeTactics();return;
 case'retreat':if(confirm('Withdraw from this adventure? Unsecured loot and XP will be lost. Your villagers will return.')){finishAdventure('retreat');afterTac('')}return;
 case'selectUnit':tacSelected=Number(id);tacMode='move';tacMessage='';renderTactics();return;
 case'mode':tacMode=id;tacMessage='';renderTactics();return;
 case'skill':if(['Sentinel','Vanguard'].includes(u.class))afterTac(activeAttack(u.id,u.x,u.y,true));else{tacMode=tacMode==='skill'?'move':'skill';tacMessage='';renderTactics()}return;
 case'endRound':tacMode='move';afterTac(activeEndRound());return;
 case'interact':{let [k,choice]=id.split(':');tacMode='move';afterTac(activeInteract(u.id,k,choice));return}
}}
function handleActiveAction(a,id){
 switch(a){
 case'activeBoard':if(siteById(id)){activeSiteId=id;activeMode=0;}questView='active';showTab('adventure');return true;
 case'questView':scoutPick=false;$('placement').hidden=true;questView=id;selected=null;panel.scrollTop=0;refresh(true);return true;
 case'suggestActive':suggestedActiveParty();refresh(true);return true;
 case'startAdventure':{let msg=activeStart(activeSiteId,[...activeParty],activeMode);if(result(msg,'Adventure began'))showTactics();return true}
 case'resumeAdventure':showTactics();return true;
 case'treatHero':result(treatVillager(peopleById.get(Number(id))),'Treatment completed');return true;
 case'locateActiveSite':{let site=siteById(id);if(site){let p=adventureLocation(site);focus(p.x,p.y,1.32)}return true}
 case'learnTalent':{let [pid,k]=id.split(':');result(learnTalent(peopleById.get(+pid),k),'Talent learned');return true}
 case'guildAccept':result(guildAccept(id),'Contract accepted');return true;
 case'guildClaim':result(guildClaim(),'Contract completed');return true;
 case'guildCancel':if(confirm('Abandon the current contract?'))result(guildCancel(),'Contract abandoned');return true;
 case'claimChapter':result(claimChapter(),'Chapter completed');return true;
 case'eventDecision':result(resolveEvent(Number(id)),'Village decision recorded');return true;
 case'closeAdventureReport':closeModal();return true;
 case'reportPeople':closeModal();showTab('people');return true;
 }return false
}
function initAdventureUI(){
 $('tacticalMap').addEventListener('click',onTacTap);$('tacticsScreen').addEventListener('click',handleTacticsClick);
 panel.addEventListener('change',e=>{let el=e.target;if(el.id==='activeSiteSelect'){activeSiteId=el.value;activeMode=0;refresh(true)}else if(el.id==='activeModeSelect'){activeMode=Number(el.value);refresh(true)}else if(el.dataset.activeParty){let id=Number(el.dataset.activeParty);if(el.checked){if(activeParty.size>=4){el.checked=false;notifyMsg('Choose at most four adventurers.');return}activeParty.add(id)}else activeParty.delete(id);refresh(true)}});
 panel.addEventListener('input',e=>{let el=e.target;if(el.id==='activePartySearch'){let caret=el.selectionStart;activePartySearch=el.value;refresh(true);let next=$('activePartySearch');next?.focus();try{next?.setSelectionRange(caret,caret)}catch(_){}}});
 window.addEventListener('resize',()=>{if(tacticsVisible)renderTacticCanvas()});if(typeof ResizeObserver==='function'){let ro=new ResizeObserver(()=>renderTacticCanvas());ro.observe($('tacticalMap'))}
 document.addEventListener('keydown',e=>{if(!tacticsVisible||!S.adventure||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
  if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();closeTactics();return}
  if(['1','2','3','4'].includes(e.key)){let u=activeUnits()[Number(e.key)-1];if(u?.hp){tacSelected=u.id;tacMode='move';renderTactics()}}
  if(e.key.toLowerCase()==='e'){e.preventDefault();afterTac(activeEndRound())}
 },true)
}
