(()=>{'use strict';
const $=id=>document.getElementById(id);
const cache=[];window.GameStartup={started:false,images:cache};
const pages=[
 {title:'點箭頭，探索走廊',text:'用手指點紅色箭頭，就能前進、左轉或右轉。向下的箭頭可以往回走。',art:'<img class="tutorial-screenshot" src="assets/tutorial/movement.webp" alt="前後左右四個箭頭的遊戲畫面">'},
 {title:'留意牆上的告示',text:'牆上偶爾會有告示，注意查看。點一下眼睛圖示，就能閱讀內容。',art:'<div class="tutorial-notice"><img src="assets/scenes/1010.webp" alt=""><img src="assets/scenes/right bulletin.webp" alt=""><svg class="tutorial-eye" viewBox="0 0 24 24"><path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg></div>'},
 {title:'避開監視器',text:'若踩進監視器格子，就會被發現。按「從本樓層重新開始」，即可回到該樓層初始點重新探查。',art:'<img class="tutorial-camera" src="assets/icons/camera-map.png" alt="">'}
];
let page=0;
function showPage(){const item=pages[page];$('tutorial-step').textContent=(page+1)+' / '+pages.length;$('tutorial-copy').textContent=item.text;$('tutorial-art').innerHTML=item.art;$('tutorial-art').classList.toggle('movement-example',page===0);$('tutorial-prev').hidden=page===0;$('tutorial-next').textContent=page===pages.length-1?'開始探查':'下一頁';$('tutorial-next').focus();}
$('tutorial-prev').addEventListener('click',()=>{if(page>0){page--;showPage();}});
$('tutorial-next').addEventListener('click',()=>{if(page<pages.length-1){page++;showPage();return;}window.GameStartup.started=true;$('tutorial').hidden=true;$('stage').inert=false;document.querySelector('.arrow:not([hidden])')?.focus();});
addEventListener('keydown',e=>{if(window.GameStartup.started)return;if(e.key==='Tab'){e.preventDefault();const previous=$('tutorial-prev'),next=$('tutorial-next');(previous.hidden||document.activeElement===previous?next:previous).focus();}});
showPage();
// Use normal image requests so preloading also works when index.html is opened directly.
const initialKey=[0,1,2,3].map(d=>Maze.next(...Maze.start,d)?'1':'0').join('');
const urls=[...new Set([SCENES.routes[initialKey],'assets/tutorial/movement.webp',...['up','left','right','down'].map(d=>'assets/arrows/arrow-'+d+'.png'),SCENES.bulletinRight,'assets/icons/camera-map.png',...Object.values(SCENES.routes),SCENES.stairs,SCENES.stairsUp,SCENES.exit,SCENES.paper,SCENES.bulletinLeft,...SCENES.bulletins.map(b=>b.paper)])];
let cursor=0,loaded=0,finished=0;const failures=[];window.GameStartup.total=urls.length;
function preload(src){return new Promise(resolve=>{const img=new Image();cache.push(img);let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;resolve(ok);};const timer=setTimeout(()=>finish(false),15000);img.onload=()=>finish(true);img.onerror=()=>finish(false);img.src=src;});}
async function worker(){while(cursor<urls.length){const src=urls[cursor++];if(await preload(src))loaded++;else failures.push(src);finished++;window.GameStartup.loaded=loaded;}}
Promise.all(Array.from({length:4},worker)).then(async()=>{for(const src of failures){if(await preload(src)){loaded++;window.GameStartup.loaded=loaded;}}});
})();
