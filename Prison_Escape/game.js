(()=>{'use strict';
const $=id=>document.getElementById(id),stage=$('stage'),scene=$('scene'),arrows=['forward','right','back','left'].map($),maps=[Maze,LowerMaze];let floor=0,col=11,row=10,heading=0,mode='maze',busy=false,stairReturn=null,activeBulletin=null,loadVersion=0,navigationVersion=0;
const delay=ms=>new Promise(r=>setTimeout(r,ms)),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;

function drawMap(){
 const map=maps[floor],size=40,w=(map.grid[0].length-1)/2,h=(map.grid.length-1)/2;
 let parts=['<rect width="'+w*size+'" height="'+h*size+'" fill="#303945"/>','<rect width="120" height="120" fill="#77632c"/>'];
 const mark=(x,y,color,label)=>'<rect x="'+x*size+'" y="'+y*size+'" width="40" height="40" fill="'+color+'"/><text x="'+(x*size+20)+'" y="'+(y*size+24)+'" fill="white" font-size="10" text-anchor="middle">'+label+'</text>';
 parts.push('<text x="60" y="55" fill="#ffe492" font-size="16" text-anchor="middle">樓梯</text>');
 if(floor===1)parts.push(mark(0,7,'#286346','出口'));else parts.push(mark(...Maze.start,'#35566a','起點'));
 for(let r=0;r<=h;r++)for(let c=0;c<w;c++)if(map.grid[r*2][c*2+1])parts.push('<path d="M'+c*size+' '+r*size+'h40" stroke="#ecf0f5" stroke-width="3"/>');
 for(let c=0;c<=w;c++)for(let r=0;r<h;r++)if(map.grid[r*2+1][c*2])parts.push('<path d="M'+c*size+' '+r*size+'v40" stroke="#ecf0f5" stroke-width="3"/>');
 for(const [x,y] of map.cameras)parts.push('<circle cx="'+(x*size+20)+'" cy="'+(y*size+20)+'" r="10" fill="#b32a40"/><text x="'+(x*size+20)+'" y="'+(y*size+24)+'" fill="white" font-size="12" text-anchor="middle">!</text>');
 parts.push('<g id="map-player" transform="translate('+(col*size+20)+' '+(row*size+20)+') rotate('+heading*90+')"><path d="M0 -19L-7 -8H7Z" fill="#6ce5ff" stroke="#10222d" stroke-width="1.5"/><circle r="6" fill="#6ce5ff" stroke="#fff" stroke-width="2"/></g>');
 $('map-svg').innerHTML=parts.join('');$('map-title').textContent=(floor===0?'二樓':'一樓')+'・俯視地圖';$('map-position').textContent='位置：第 '+(row+1)+' 列、第 '+(col+1)+' 格（從左上角起算）｜面向：'+['北 ↑','東 →','南 ↓','西 ←'][heading];
}
function closeMap(){if($('map-view').hidden)return;$('map-view').hidden=true;stage.inert=false;($('floor-restart').hidden?arrows.find(b=>!b.hidden):$('floor-restart'))?.focus();}
function toggleMap(){if(!$('map-view').hidden){closeMap();return;}if(busy||!['maze','stairs','exit','paper'].includes(mode))return;drawMap();$('map-view').hidden=false;stage.inert=true;$('map-close').focus();}
$('map-close').addEventListener('click',closeMap);

function exits(){return[0,1,2,3].map(i=>maps[floor].next(col,row,(heading+i)%4));}

function currentBulletin(){
 if(mode!=='maze')return null;
 const item=SCENES.bulletins.find(b=>b.floor===floor&&b.col===col&&b.row===row);
 if(!item||exits()[1]||exits()[3])return null;
 if(heading===item.heading)return{item,side:'right'};
 if(heading===(item.heading+2)%4)return{item,side:'left'};
 return null;
}
function updateBulletin(){
 const notice=busy?null:currentBulletin();$('bulletin-layer').hidden=!notice;$('bulletin').hidden=!notice;
 if(!notice)return;
 $('bulletin-layer').src=notice.side==='right'?SCENES.bulletinRight:SCENES.bulletinLeft;
 $('bulletin').style.left=notice.side==='right'?'84.5%':'1.5%';
}
$('bulletin').addEventListener('click',async()=>{
 const notice=currentBulletin();if(busy||!notice)return;
 activeBulletin=notice.item;$('bulletin-paper-image').src=activeBulletin.paper;mode='bulletin-paper';ui();$('bulletin-confirm').focus();
});

function closeBulletin(){if(mode!=='bulletin-paper')return;mode='maze';activeBulletin=null;ui();$('bulletin').focus();}
$('bulletin-confirm').addEventListener('click',closeBulletin);
function sceneKey(){return exits().map(n=>n?'1':'0').join('');}
function fit(){if(scene.naturalWidth){let ratio=scene.naturalWidth/scene.naturalHeight;stage.style.width=`min(100vw,${100*ratio}dvh)`;stage.style.height=`min(100dvh,${100/ratio}vw)`;}}
scene.addEventListener('load',fit);
async function render(){const version=++loadVersion;let src=mode==='stairs'?(floor===0?SCENES.stairs:SCENES.stairsUp):(mode==='exit'||mode==='door')?SCENES.exit:mode==='paper'||mode==='reader'||mode==='goal'||mode==='side-goal'?SCENES.paper:SCENES.routes[sceneKey()];scene.src=src;try{await scene.decode();}catch{console.warn('Missing scene image:',src);}if(version!==loadVersion)return;fit();}
function ui(){$('bulletin-reader').hidden=mode!=='bulletin-paper';updateBulletin();if(!$('map-view').hidden){if(['maze','stairs','exit','paper'].includes(mode)){drawMap();$('map-close').focus();}else closeMap();}$('floor-restart').disabled=busy;$('floor-restart').hidden=!['maze','stairs','exit','paper'].includes(mode);const paths=mode==='maze'?exits():[];arrows.forEach((b,i)=>{b.hidden=mode==='maze'?!paths[i]:mode==='stairs'?![0,2].includes(i):true;b.disabled=busy;});$('door').hidden=mode!=='exit';$('table').hidden=mode!=='exit';$('paper-confirm').hidden=mode!=='paper';$('paper-confirm').disabled=busy;}
async function caught(){const version=navigationVersion;mode='captured';busy=false;ui();$('capture').hidden=false;$('capture-message').hidden=true;await delay(SCENES.captureDelay);if(version!==navigationVersion)return;$('capture-message').hidden=false;$('restart').focus();}
async function move(relative){if(!window.GameStartup.started)return;if(!$('restart-dialog').hidden||busy||!['maze','stairs','paper'].includes(mode))return;if(mode==='paper')return;
if(mode==='stairs'){if(relative===0){floor=floor===0?1:0;col=1;row=3;heading=2;mode='maze';}else if(relative===2&&stairReturn){({floor,col,row,heading}=stairReturn);mode='maze';}else return;await render();ui();return;}
let d=(heading+relative)%4,n=maps[floor].next(col,row,d);if(!n)return;busy=true;ui();stage.classList.add('travel');await delay(reduced?0:140);const before={floor,col,row,heading};[col,row]=n;heading=d;if(maps[floor].cameras.some(([x,y])=>x===col&&y===row)){stage.classList.remove('travel');await caught();return;}
if((floor===0&&Maze.exit(col,row))||(floor===1&&LowerMaze.stairs(col,row))){stairReturn=before;mode='stairs';}else if(floor===1&&LowerMaze.exit(col,row)){mode='exit';}await render();stage.classList.remove('travel');busy=false;ui();if(mode==='exit')$('table').focus();}
async function reset(){
 if(busy)return;
 navigationVersion++;busy=true;mode='maze';stairReturn=null;activeBulletin=null;
 if(floor===0){[col,row]=Maze.start;heading=0;}else{col=1;row=3;heading=2;}
 for(const id of ['capture','capture-message','goal','door-notice','restart-dialog','map-view'])$(id).hidden=true;
 stage.inert=false;stage.classList.remove('travel');ui();await render();busy=false;ui();arrows.find(b=>!b.hidden)?.focus();
}
arrows.forEach((b,i)=>b.addEventListener('click',()=>move(i)));$('restart').addEventListener('click',()=>{if(mode==='captured')return reset();});$('table').addEventListener('click',async()=>{if(mode!=='exit')return;mode='paper';await render();ui();$('paper-confirm').focus();});$('paper-confirm').addEventListener('click',async()=>{if(busy)return;if(mode!=='paper')return;mode='goal';$('goal-title').textContent='目標：';$('objective').textContent=SCENES.objective;$('goal').hidden=false;$('goal-confirm').focus();ui();});$('goal-confirm').addEventListener('click',async()=>{if(mode==='goal'){mode='side-goal';$('goal-title').textContent='支線目標';$('objective').textContent=SCENES.sideObjective;$('goal-confirm').focus();ui();return;}if(mode!=='side-goal')return;mode='exit';$('goal').hidden=true;await render();ui();$('table').focus();});
$('door').addEventListener('click',()=>{if(mode!=='exit'||busy)return;mode='door';ui();$('door-notice').hidden=false;$('door-confirm').focus();});
function closeDoorNotice(){if(mode!=='door')return;mode='exit';$('door-notice').hidden=true;ui();$('door').focus();}
$('door-confirm').addEventListener('click',closeDoorNotice);

function closeRestart(){ $('restart-dialog').hidden=true;stage.inert=false;$('floor-restart').focus(); }
$('floor-restart').addEventListener('click',()=>{if(busy)return;$('restart-dialog').hidden=false;stage.inert=true;$('restart-cancel').focus();});
$('restart-cancel').addEventListener('click',closeRestart);
$('restart-confirm').addEventListener('click',async()=>{if($('restart-dialog').hidden)return;await reset();});
const hot=SCENES.tableHotspot;Object.assign($('table').style,{left:hot.x*100+'%',top:hot.y*100+'%',width:hot.width*100+'%',height:hot.height*100+'%'});
const eye=SCENES.tableEye||{x:hot.x+hot.width/2,y:hot.y+hot.height/2};Object.assign($('table-eye').style,{left:(eye.x-hot.x)/hot.width*100+'%',top:(eye.y-hot.y)/hot.height*100+'%'});
async function shortcut(destination){if(!window.GameStartup.started)return;if(busy)return;activeBulletin=null;navigationVersion++;busy=true;for(const id of ['capture','capture-message','goal','door-notice'])$(id).hidden=true;stage.classList.remove('travel');if(destination==='stairs'){stairReturn={floor:0,col:1,row:3,heading:2};floor=0;col=2;row=2;heading=0;mode='stairs';}else{floor=1;col=0;row=7;heading=3;mode='exit';}ui();await render();busy=false;ui();if(mode==='exit')$('table').focus();else $('forward').focus();}
addEventListener('keydown',e=>{if(!window.GameStartup.started)return;if(!$('restart-dialog').hidden){if(e.key==='Escape'){e.preventDefault();closeRestart();}else if(e.key==='Tab'){e.preventDefault();(document.activeElement===$('restart-confirm')?$('restart-cancel'):$('restart-confirm')).focus();}else if(!['Enter',' '].includes(e.key))e.preventDefault();return;}if(e.target.isContentEditable||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;if(e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&e.key.toLowerCase()==='o'){e.preventDefault();if(!e.repeat)toggleMap();return;}if(!$('map-view').hidden){if(e.key==='Escape'){e.preventDefault();closeMap();return;}if(e.key==='Tab'){e.preventDefault();$('map-close').focus();return;}}if(e.shiftKey&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&['s','e'].includes(e.key.toLowerCase())){e.preventDefault();if(!e.repeat)shortcut(e.key.toLowerCase()==='s'?'stairs':'exit');return;}if(mode==='bulletin-paper'){if(e.key==='Escape'){e.preventDefault();closeBulletin();return;}if(e.key==='Tab'){e.preventDefault();$('bulletin-confirm').focus();return;}}if(e.key==='Escape'&&mode==='door'){e.preventDefault();closeDoorNotice();return;}if(e.key==='Tab'&&['captured','goal','side-goal','door'].includes(mode)){e.preventDefault();const b=mode==='captured'?$('restart'):mode==='door'?$('door-confirm'):$('goal-confirm');if(!b.parentElement.hidden)b.focus();return;}if(e.repeat)return;const i={ArrowUp:0,ArrowRight:1,ArrowDown:2,ArrowLeft:3,w:0,d:1,s:2,a:3}[e.key];if(i!==undefined){e.preventDefault();move(i);}});addEventListener('resize',fit);render();ui();
})();
