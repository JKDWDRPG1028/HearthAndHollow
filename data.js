'use strict';
const DEFAULT_WORLD=256, LEGACY_WORLD=1024, VERSION=1, SAVE_KEY='hearth_hollow_save_v1';
let WORLD=DEFAULT_WORLD,CENTER=WORLD/2;
const RES={
wood:['🪵','Wood'],stone:['◆','Stone'],food:['🌾','Food'],coin:['🟡','Silver'],herbs:['🌿','Herbs'],ore:['⛏','Ore'],planks:['▤','Planks'],brick:['▧','Masonry'],iron:['⚙','Iron'],cloth:['▰','Cloth'],crystal:['✧','Aether'],relic:['◈','Relics'],knowledge:['📖','Lore']
};
const CATS=['All','Housing','Gathering','Crafting','Military','Culture','Storage','Stoneworks','Landmarks','Maritime'];
const B={};
const def=(id,name,cat,req,size,cost,desc,opts={})=>B[id]={id,name,cat,req,size,cost,desc,max:20,...opts};
def('hall','Founders’ Hall','Housing',1,2,{wood:120,stone:55},'The heart of the realm. Upgrades unlock territory, advanced construction and a greater population.',{max:100,cap:5,style:'hall'});
def('cottage','Cottage','Housing',1,1,{wood:35,stone:10},'A warm home for new settlers.',{cap:4,style:'house'});
def('fire','Common Hearth','Culture',1,1,{wood:20,stone:12},'A gathering place and morale bonus.',{morale:2,style:'fire'});
def('road','Stone Path','Stoneworks',1,1,{stone:3},'A faster, walkable path between residences and workplaces.',{max:1,style:'road'});
def('lumber','Woodcutter’s Camp','Gathering',1,1,{wood:35,stone:8},'Woodsmen gather timber.',{role:'Woodsman',out:{wood:1.45},style:'lumber'});
def('farm','Farmstead','Gathering',1,2,{wood:45,stone:12},'Farmers grow food for the village.',{role:'Farmer',out:{food:2.2},style:'farm'});
def('quarry','Quarry','Gathering',2,2,{wood:60,stone:15},'Masons extract stone.',{role:'Mason',out:{stone:1.35},style:'quarry'});
def('hunt','Hunter’s Lodge','Gathering',2,1,{wood:65,stone:15},'Hunters bring meat and hides.',{role:'Hunter',out:{food:1.15,cloth:.23},style:'house'});
def('herb','Herbal Garden','Gathering',3,1,{wood:50,stone:25},'Herbalists cultivate healing plants.',{role:'Herbalist',out:{herbs:.9},style:'garden'});
def('fish','Fishery','Gathering',3,1,{wood:80,stone:20},'Fishers catch food at their stocked pond.',{role:'Fisher',out:{food:1.85},style:'pond'});
def('sawmill','Sawmill','Crafting',4,2,{wood:95,stone:40},'Carpenters turn timber into planks.',{role:'Carpenter',input:{wood:.95},out:{planks:.58},style:'mill'});
def('mine','Iron Mine','Gathering',5,2,{wood:100,stone:75},'Miners uncover iron ore.',{role:'Miner',out:{ore:.85},style:'mine'});
def('market','Market','Culture',5,2,{wood:100,stone:50,planks:15},'Merchants earn silver from trade.',{role:'Merchant',out:{coin:.8},style:'market'});
def('barracks','Barracks','Military',5,2,{wood:100,stone:75,planks:12},'Trains Warriors, Guards and Scouts.',{train:['Warrior','Guard','Scout'],style:'barracks'});
def('kiln','Mason’s Workshop','Crafting',6,2,{wood:110,stone:85},'Stone is cut into masonry blocks.',{role:'Stonemason',input:{stone:.95},out:{brick:.52},style:'kiln'});
def('smith','Blacksmith','Crafting',7,2,{wood:90,stone:100,planks:20},'Smiths refine iron for arms and advanced construction.',{role:'Smith',input:{ore:.63,wood:.36},out:{iron:.42},style:'smith'});
def('weaver','Weaver’s Hall','Crafting',8,1,{wood:130,stone:65,planks:25},'Weavers produce cloth from farm supplies.',{role:'Weaver',input:{food:.45},out:{cloth:.68},style:'house'});
def('inn','Travelers’ Inn','Culture',8,2,{wood:160,stone:85,planks:25},'Attracts travelers and strengthens morale.',{cap:5,morale:5,style:'inn'});
def('watch','Watchtower','Military',9,1,{wood:120,stone:110,brick:10},'A defensive landmark and training ground for Archers.',{train:['Archer'],style:'tower'});
def('temple','Wayside Temple','Military',10,2,{stone:180,planks:30,brick:30,coin:60},'Trains Clerics; produces lore through healing and worship.',{train:['Cleric'],role:'Cleric',out:{knowledge:.35},style:'temple'});
def('library','Scribe’s Library','Culture',11,2,{wood:170,stone:160,brick:35,cloth:25},'Scholars study ancient knowledge.',{role:'Scholar',out:{knowledge:.9},style:'temple'});
def('apothecary','Apothecary','Crafting',12,1,{wood:100,stone:100,herbs:45,planks:40},'Alchemists distill rare magical ingredients.',{role:'Alchemist',input:{herbs:.72},out:{crystal:.35},style:'house'});
def('manor','Stone Manor','Housing',13,2,{stone:220,brick:60,planks:55,coin:90},'A substantial stone residence.',{cap:14,style:'manor'});
def('wall','Curtain Wall','Stoneworks',14,1,{stone:65,brick:18},'A formidable stone fortification.',{style:'wall',max:10});
def('mage','Arcane Tower','Military',15,2,{stone:300,brick:80,crystal:25,knowledge:40},'Trains Mages and produces aether.',{train:['Mage'],role:'Mage',out:{crystal:.55},style:'arcane'});
def('gate','Fortified Gate','Stoneworks',16,2,{stone:250,brick:100,iron:25},'A monumental fortified entrance.',{style:'gate'});
def('fort','Stone Citadel','Military',20,3,{stone:600,brick:180,iron:45,coin:150},'Trains Knights and grants a powerful defensive presence.',{train:['Knight'],cap:8,style:'castle'});
def('outpost','Frontier Outpost','Housing',22,2,{wood:220,stone:220,brick:60,iron:20},'A new center of expansion. Claim a distant district within the world.',{cap:8,style:'outpost'});
def('cathedral','Grand Cathedral','Landmarks',26,3,{stone:1100,brick:350,coin:300,knowledge:150,iron:70},'A soaring cathedral and training ground for Paladins.',{cap:10,morale:12,train:['Paladin'],style:'cathedral'});
def('castle','Royal Castle','Landmarks',30,4,{stone:2000,brick:700,iron:120,coin:550,planks:120},'An imposing castle with great towers, a keep and a royal court.',{cap:28,morale:10,style:'castle'});
def('university','Royal Academy','Culture',36,3,{stone:1700,brick:500,knowledge:250,coin:450,crystal:80},'Sages unlock exceptionally powerful research.',{role:'Sage',out:{knowledge:1.8},style:'cathedral'});
def('palace','High King’s Palace','Landmarks',48,4,{stone:3400,brick:1200,iron:350,coin:1800,crystal:140},'A magnificent marble palace for a flourishing kingdom.',{cap:44,morale:20,style:'palace'});
def('sanctum','Astral Sanctum','Landmarks',60,4,{stone:5500,brick:2300,iron:550,crystal:500,relic:35,knowledge:1000},'An astonishing monument to arcane mastery. Trains Archmages.',{train:['Archmage'],morale:25,role:'Archmage',out:{crystal:1.7},style:'sanctum'});
def('bastion','Imperial Bastion','Landmarks',75,4,{stone:8500,brick:3200,iron:800,coin:4500,relic:65},'An immense, richly fortified imperial stronghold.',{train:['Champion'],cap:70,morale:30,style:'castle'});
def('storehouse','Storehouse','Storage',1,1,{wood:55,stone:25},'Each level stores +320 wood/stone and +220 other materials.',{storage:'goods',style:'storehouse'});
def('granary','Granary','Storage',1,1,{wood:45,stone:15},'Each level adds +420 food storage.',{storage:'food',style:'granary'});
def('treasury','Treasury','Storage',5,2,{wood:85,stone:95,planks:20},'Each level adds +200 silver, +140 aether, +170 lore and +25 relic capacity.',{storage:'wealth',style:'treasury'});
def('dock','River Dock','Maritime',2,1,{wood:55,stone:15},'A waterfront dock for river skiffs. Connect a road to the port to commission ships and send crews.',{style:'dock'});
def('bridge','River Bridge','Maritime',2,1,{wood:10,stone:12},'A raised crossing for villagers and wagons. Build contiguous segments from either bank; vessels can pass beneath.',{max:1,style:'bridge'});
def('fishingPier','Fishing Pier','Maritime',3,1,{wood:65,stone:20},'Fishers work from a pier beside natural water.',{role:'Fisher',out:{food:2.05},style:'fishingPier'});
def('shipyard','Shipwright’s Yard','Maritime',5,2,{wood:150,stone:65,planks:25},'A timber shipyard capable of constructing skiffs and longboats.',{style:'shipyard'});
def('harbor','Stone Harbor','Maritime',8,2,{wood:180,stone:180,planks:65,brick:30},'Stone quays and warehouses for merchant cogs and caravels.',{style:'harbor'});
def('navalBase','Royal Naval Arsenal','Maritime',20,3,{wood:450,stone:550,planks:180,brick:150,iron:65},'A fortified naval complex for war galleys and royal carracks.',{style:'navalBase'});
const ROLE={
Laborer:{icon:'♟',desc:'General labor and gathering',base:{wood:.12,stone:.085,food:.16}},
Woodsman:{icon:'🪓',desc:'Timber gathering'},Farmer:{icon:'🌾',desc:'Food production'},Mason:{icon:'⛏',desc:'Stone gathering'},Hunter:{icon:'🏹',desc:'Hunting and ranged combat',combat:12},Herbalist:{icon:'🌿',desc:'Herb gathering'},Fisher:{icon:'🐟',desc:'Fishing'},Carpenter:{icon:'🪚',desc:'Plank production'},Miner:{icon:'⛏',desc:'Ore extraction'},Merchant:{icon:'🟡',desc:'Silver trade'},Stonemason:{icon:'▧',desc:'Masonry'},Smith:{icon:'⚒',desc:'Iron production'},Weaver:{icon:'🧵',desc:'Textile production'},Scholar:{icon:'📖',desc:'Knowledge research'},Alchemist:{icon:'⚗',desc:'Aether refinement'},Sage:{icon:'✦',desc:'Advanced lore'},Warrior:{icon:'⚔',desc:'Frontline fighter',combat:23},Guard:{icon:'🛡',desc:'Defensive fighter',combat:20},Scout:{icon:'◬',desc:'Treasure and exploration',combat:15,loot:.15},Archer:{icon:'🏹',desc:'Long-range fighter',combat:25},Cleric:{icon:'✚',desc:'Healing and support',combat:19,heal:true},Mage:{icon:'✧',desc:'Arcane attacker',combat:34},Knight:{icon:'♞',desc:'Elite melee fighter',combat:43},Paladin:{icon:'☼',desc:'Holy champion and healer',combat:48,heal:true},Archmage:{icon:'✴',desc:'Master of arcane combat',combat:72},Champion:{icon:'♜',desc:'Elite imperial soldier',combat:85}
};
const NAMES=['Aldric','Brynja','Rowan','Isolde','Edda','Leif','Maeve','Cedric','Astrid','Orin','Freya','Runa','Eirik','Mira','Torin','Sigrid','Agnes','Oswin','Elara','Dain','Hilda','Wulfric','Lyra','Ansel','Tove','Alva','Bjorn','Ivar','Nessa','Una','Rolf','Merek','Soren','Saga','Elin','Njal','Aster','Ylva','Kara','Finn'];
const SURNAMES=['Oakhand','Stonebrook','Ashwood','Hearthborn','Fernvale','Ironroot','Briar','Moonfall','Wildmere','Riverstone','Thornfield','Ember','Frostleaf','Goldbranch','Ravenwood','Dawnridge','Wolfden','Mossgrove','Silverwing','Deepwell'];
const TRAITS=[['Industrious','+12% gathering',.12,0,0],['Fearless','+12% combat',0,.12,0],['Curious','+15% experience',0,0,.15],['Steady','+6% gathering & combat',.06,.06,0],['Quick learner','+10% experience',0,0,.1],['Resourceful','+8% gathering, +5% XP',.08,0,.05]];
const QUESTS=[
['Briarwood Patrol','Clear beasts from nearby woods.',1,20,7200,{food:35,wood:40,coin:18},'Beasts'],
['Forgotten Cellar','Search a ruined cellar for lost supplies.',2,38,9000,{coin:45,stone:65,herbs:12},'Bandits'],
['Wolf Den','Protect frontier paths from a wolf pack.',4,72,10800,{food:100,cloth:24,coin:70},'Dire wolves'],
['Barrow of Echoes','Recover grave relics from an ancient tomb.',7,115,14400,{coin:100,stone:150,relic:1,knowledge:10},'Restless dead'],
['Sunken Chapel','Explore the remains of a sacred sanctuary.',10,180,18000,{coin:180,herbs:50,crystal:10,relic:2},'Wraiths'],
['Goblin Hold','Raid a fortified goblin stronghold.',14,300,21600,{iron:25,coin:280,brick:80,relic:3},'Goblins'],
['Frostgate Ruins','Recover enchanted treasure from the north.',20,520,25200,{crystal:30,coin:500,knowledge:75,relic:5},'Frost spirits'],
['The Hollow Keep','Defeat the guardians of an ancient fortress.',28,800,28800,{coin:900,brick:250,iron:90,relic:8},'Hollow knights'],
['Wyrm’s Ascent','Climb a mountain lair and face a great wyrm.',40,1300,32400,{coin:1500,crystal:100,iron:180,relic:15},'Wyrm'],
['Citadel of Night','Recover legendary treasure deep within a lost city.',55,2100,36000,{coin:3000,brick:500,knowledge:300,relic:28},'Night guardians'],
['The Astral Vault','Enter the ancient otherworldly vault.',70,3200,39600,{coin:5500,crystal:350,knowledge:600,relic:50},'Astral sentinels'],
['Crown of the Elder King','A vast legendary expedition for the finest champions.',90,4800,43200,{coin:10000,crystal:700,iron:600,relic:90},'Ancient king'],
['Mistmere Survey','Survey the northern lake and recover cargo from abandoned moorings.',2,34,10800,{coin:65,food:110,wood:65},'River raiders'],
['Eastmere Salvage','Search deep coves on the eastern lake for lost merchant cargo.',5,95,14400,{coin:145,planks:45,cloth:32,relic:1},'Lake marauders'],
['The Broken Estuary','Sail downriver to the coast and recover a wreck’s cargo.',8,210,18000,{coin:280,iron:28,cloth:65,relic:2},'Coastal pirates'],
['Western Isles','Investigate distant coastal ruins and bring back rare treasures.',14,440,25200,{coin:600,crystal:45,brick:120,relic:4},'Sea wraiths'],
['Stormreef Passage','Escort a fleet through contested waters.',20,850,32400,{coin:1200,iron:110,knowledge:120,relic:8},'Corsair fleet'],
['The Drowned Crown','Lead a royal fleet to the ancient submerged treasury.',30,1450,43200,{coin:2200,crystal:120,iron:200,relic:15},'Abyssal guardians']
];
const RESEARCH=[
['forestry','Woodcraft',2,{wood:100,coin:25},'Gathering production +15%','gather',.15],
['agriculture','Crop Rotation',3,{food:160,wood:80},'Food production +20%','food',.2],
['guilds','Guild Charters',6,{coin:120,planks:30},'Crafting production +20%','craft',.2],
['drill','Militia Drills',7,{food:120,coin:100},'Combat power +15%','combat',.15],
['roads','Frontier Survey',10,{stone:180,coin:150,knowledge:20},'Claim radius +20 tiles','territory',20],
['scholar','Apprenticeship',12,{knowledge:60,coin:150},'Villager XP +25%','xp',.25],
['trade','Silk Road',15,{coin:400,cloth:60,knowledge:35},'Silver production +40%','coin',.4],
['masonry','Master Masonry',20,{brick:150,knowledge:90},'Building costs −10%','discount',.1],
['war','Royal Tactics',25,{iron:100,knowledge:180,coin:500},'Combat power +25%','combat',.25],
['plenty','Age of Plenty',32,{food:1200,knowledge:220,coin:800},'All production +20%','production',.2],
['legacy','Ancient Wisdom',45,{relic:12,knowledge:500,crystal:100},'Villager XP +40%','xp',.4],
['imperial','Imperial Architecture',60,{brick:1800,knowledge:800,coin:2800},'Building costs −15%','discount',.15],
['ascension','Arcane Ascension',80,{crystal:500,relic:50,knowledge:1400},'Combat power +35%','combat',.35]
];
const RANKS=[[1,'Founders’ Camp'],[5,'Homestead'],[10,'Hamlet'],[20,'Village'],[30,'Township'],[40,'Fortified Town'],[50,'Free City'],[60,'Royal City'],[75,'Realm'],[90,'Grand Kingdom'],[100,'Elder Empire']];
const ACH=[['first','First Foundations','Construct 5 new functional structures',s=>s.stats.functionalBuilt>=5,{wood:60,stone:40}],['citizens','A People’s Home','Recruit 15 villagers',s=>s.people.length>=15,{food:200,coin:100}],['warband','Adventurers’ Guild','Complete 5 successful quests',s=>s.stats.wins>=5,{coin:200,iron:20}],['stone','Age of Stone','Reach hall level 20',s=>hall().level>=20,{brick:150,stone:300}],['castle','Crowned in Stone','Build a Royal Castle',s=>countBuilding('castle')>0,{coin:800,relic:10}],['metropolis','The Great City','Build 150 functional structures',s=>functionalCount()>=150,{stone:1000,brick:300}],['heroes','Legendary Company','Train a villager to level 50',s=>s.people.some(p=>p.level>=50),{relic:20,crystal:120}],['realm','Beyond the Horizon','Build 10 outposts',s=>countBuilding('outpost')>=10,{coin:1500,planks:300}],['empire','Elder Empire','Reach hall level 100',s=>hall().level>=100,{coin:10000,relic:100}]];

// Charter gates apply only to reaching the stated Hall level, never retroactively.
const CHARTERS=[
 {level:5,title:'Homestead Charter',people:7,build:['quarry','sawmill'],staffed:['quarry','sawmill'],structures:7},
 {level:10,title:'Trade Charter',people:12,build:['market','kiln','smith'],staffed:['market','kiln','smith'],structures:10,research:1,raid:2},
 {level:15,title:'Town Charter',people:18,build:['library','manor','apothecary'],staffed:['library','apothecary'],structures:14,research:3,raid:3},
 {level:20,title:'Stone Charter',people:25,build:['temple','mage'],staffed:['temple','mage'],structures:17,research:4,raid:4},
 {level:30,title:'Frontier Charter',people:40,build:['outpost','cathedral'],structures:22,research:5,raid:6},
 {level:40,title:'Royal Charter',people:60,build:['castle','university'],structures:28,research:6,raid:7},
 {level:50,title:'Crown Charter',people:85,build:['palace'],structures:35,research:8,raid:8},
 {level:60,title:'Grand Realm Charter',people:120,structures:42,research:9,outposts:2,raid:8,veteran:1},
 {level:75,title:'Dominion Charter',people:175,structures:55,research:10,outposts:3,landmarkLevel:3,raid:10},
 {level:90,title:'Kingdom Charter',people:250,structures:70,research:12,outposts:4,landmarkLevel:5,crown:true,raid:10,veteran:2},
 {level:100,title:'Elder Empire Charter',people:350,structures:90,research:12,outposts:5,landmarkLevel:8,raid:11,veteran:3}
];
const QUEST_MODES=[
 {name:'Standard',power:1,time:1,reward:1,xp:1,supply:1},
 {name:'Veteran',power:1.45,time:1.35,reward:1.65,xp:1.18,supply:1.22},
 {name:'Heroic',power:2.05,time:1.7,reward:2.6,xp:1.38,supply:1.55}
];
const TRADE_UNLOCK={wood:1,stone:1,food:1,herbs:1,cloth:2,planks:4,ore:5,brick:6,iron:7,knowledge:10,crystal:12};
const TRADE_RATE={wood:1,stone:1,food:1,herbs:2,ore:2,planks:3,brick:3,iron:5,cloth:3,crystal:8,knowledge:5};
ACH.push(
 ['quarryWork','Hands of Stone','Assign a Mason to a Quarry',s=>s.people.some(p=>p.role==='Mason'&&p.work),{stone:30,coin:15}],
 ['firstQuest','The First Journey','Win your first expedition',s=>s.stats.wins>=1,{coin:20,food:25}],
 ['sawmillWork','The First Planks','Assign a Carpenter to a Sawmill',s=>s.people.some(p=>p.role==='Carpenter'&&p.work),{planks:12}],
 ['marketWork','Open for Trade','Assign a Merchant to a Market',s=>s.people.some(p=>p.role==='Merchant'&&p.work),{coin:45}],
 ['firstResearch','Curious Minds','Complete your first research',s=>s.research.length>=1,{wood:45,coin:15}],
 ['homestead','A Real Homestead','Reach Hall level 5',s=>hall().level>=5,{wood:100,stone:75}],
 ['firstGear','A Well-Equipped Settler','Equip a piece of expedition treasure',s=>s.people.some(p=>Object.keys(p.equipment||{}).length),{coin:30}],
 ['hamlet','Voices in the Hamlet','Reach Hall level 10',s=>hall().level>=10,{planks:50,coin:60}],
 ['master15','The Dedicated','Raise a character to level 15',s=>s.people.some(p=>p.level>=15),{coin:100,food:100}],
 ['mastery25','Master of a Craft','Reach profession mastery 25',s=>s.people.some(p=>Object.values(p.masteries||{}).some(m=>m.level>=25)),{coin:150,knowledge:25}],
 ['industry','Fires of Industry','Employ a Carpenter, Stonemason and Smith',s=>['Carpenter','Stonemason','Smith'].every(r=>s.people.some(p=>p.role===r&&p.work)),{planks:60,brick:60,iron:20}],
 ['arcane','The Awakened','Build an Arcane Tower',s=>countBuilding('mage')>0,{crystal:15,knowledge:25}],
 ['veteran','A Veteran Company','Win a Veteran expedition',s=>Object.entries(s.cleared||{}).some(([k,v])=>k.endsWith(':1')&&v>0),{coin:150,food:100}],
 ['heroic','Against All Odds','Win a Heroic expedition',s=>Object.entries(s.cleared||{}).some(([k,v])=>k.endsWith(':2')&&v>0),{coin:300,relic:2}],
 ['frontier','New Horizons','Construct a Frontier Outpost',s=>countBuilding('outpost')>0,{wood:200,stone:200}],
 ['pop50','Fifty Hearths','Recruit 50 villagers',s=>s.people.length>=50,{food:600,coin:300}],
 ['pop100','A Hundred Souls','Recruit 100 villagers',s=>s.people.length>=100,{food:1200,coin:600}],
 ['quests25','Seasoned Adventurers','Win 25 expeditions',s=>s.stats.wins>=25,{coin:300,relic:3}],
 ['quests100','The Wayfarers','Win 100 expeditions',s=>s.stats.wins>=100,{coin:1200,relic:8}],
 ['research7','Age of Discovery','Complete 7 research projects',s=>s.research.length>=7,{knowledge:150,coin:200}],
 ['researchAll','The Enlightened Realm','Complete every research project',s=>s.research.length>=RESEARCH.length,{knowledge:600,crystal:100}],
 ['palace','The Gilded Court','Build the High King’s Palace',s=>countBuilding('palace')>0,{coin:1200,brick:350}],
 ['pop250','City of Many Peoples','Recruit 250 villagers',s=>s.people.length>=250,{food:3000,coin:1000}],
 ['pop500','Great Metropolis','Recruit 500 villagers',s=>s.people.length>=500,{food:5000,coin:2000}],
 ['hero100','A Living Legend','Raise a character to level 100',s=>s.people.some(p=>p.level>=100),{relic:30,crystal:200}],
 ['mythic','Touched by Myth','Discover Mythic equipment',s=>s.loot.some(i=>i.rarity===5)||s.people.some(p=>Object.values(p.equipment||{}).some(i=>i.rarity===5)),{relic:10,coin:500}],
 ['bastion','Walls of the Empire','Build an Imperial Bastion',s=>countBuilding('bastion')>0,{coin:2000,iron:250}]
);


const TASKS={
 wood:{name:'Gather timber',resource:'wood',rate:.85,roles:['Laborer','Woodsman'],terrain:['forest','pine']},
 stone:{name:'Gather stone',resource:'stone',rate:.72,roles:['Laborer','Mason','Miner'],terrain:['rock']},
 food:{name:'Forage / hunt',resource:'food',rate:.88,roles:['Laborer','Hunter','Farmer'],terrain:['grass','flowers','forest','pine']},
 herbs:{name:'Gather herbs',resource:'herbs',rate:.48,roles:['Laborer','Herbalist','Alchemist'],terrain:['flowers','forest','pine']},
 fish:{name:'Fish from the riverbank',resource:'food',rate:1.12,roles:['Laborer','Fisher'],terrain:['grass','flowers','rock','forest','pine'],bank:true},
 return:{name:'Returning to camp',rate:0,roles:Object.keys(ROLE),terrain:[]},
 patrol:{name:'Guard / patrol',rate:0,roles:Object.keys(ROLE).filter(r=>ROLE[r].combat),terrain:['grass','flowers','rock','forest','pine']}
};

// Stewardship: genuine processing chains and civic construction.
Object.assign(RES,{grain:['🌾','Grain'],flour:['◇','Flour'],bread:['🥖','Bread'],arms:['⚒','Forged kits']});
Object.assign(ROLE,{Miller:{icon:'⚙',desc:'Mills grain into flour'},Baker:{icon:'🥖',desc:'Bakes flour into nourishing bread'},Armorer:{icon:'⚒',desc:'Forges equipment kits'}});
def('wheatfield','Golden Wheatfield','Gathering',2,2,{wood:38,stone:8},'Farmers harvest grain. Grain is packed and carried to storage before mills can use it.',{role:'Farmer',out:{grain:1.6},style:'wheat'});
def('grainmill','Stone Grain Mill','Crafting',3,2,{wood:72,stone:42},'Millers grind delivered grain into flour. Connect roads to make cart journeys faster.',{role:'Miller',input:{grain:1.1},out:{flour:.88},style:'grainmill'});
def('bakery','Hearth Bakery','Crafting',3,1,{wood:58,stone:28},'Bakers turn flour and fuel into bread, which replaces part of village food consumption.',{role:'Baker',input:{flour:.65,wood:.12},out:{bread:1.15},style:'bakery'});
def('armorer','Armorer’s Forge','Crafting',8,2,{wood:130,stone:125,planks:20,iron:8},'Armorers turn delivered iron and timber into forged kits for bespoke weapon and tool commissions.',{role:'Armorer',input:{iron:.32,wood:.22},out:{arms:.25},style:'armorer'});
def('well','Village Well','Culture',2,1,{wood:16,stone:32},'A stone well and a place for neighbors to meet.',{morale:1,style:'well',max:5});
def('orchard','Orchard Garden','Culture',4,2,{wood:40,stone:16},'A quiet orchard for neighbors to visit and relax.',{morale:3,style:'orchard',max:5});
def('plaza','Civic Square','Culture',7,2,{stone:100,brick:15,coin:25},'A decorated public square for fellowship and festivals.',{morale:4,style:'plaza',max:5});
def('lantern','Roadside Lantern','Stoneworks',3,1,{wood:8,stone:4,coin:3},'A welcoming lantern that glows after dusk.',{style:'lantern',max:1});
Object.assign(TRADE_UNLOCK,{grain:2,flour:3,bread:3,arms:8});
Object.assign(TRADE_RATE,{grain:1.3,flour:2.2,bread:2.1,arms:12});
