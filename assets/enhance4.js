/* enhance4: ネタバレ制御・フィルタ・環境・絵本・隠し要素。装飾と操作補助のみ。本文・事実・リンク先は変更しない。 */
(function(){"use strict";
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
var mobile=matchMedia("(max-width:700px)").matches;
var path=location.pathname;
var isIndex=/(\/|\/index(\.html)?)$/.test(path);
var isList=/characters(\.html)?$/.test(path);
var detailMatch=path.match(/characters\/([a-z-]+)(\.html)?$/);
var slug=detailMatch?detailMatch[1]:null;
var base=slug?"../":"";
/* GitHub Pages版: 登場章の目安・敵味方分類（f/ch）は公開情報に無いため除去（2026-12-22）。
   name/img/motif は公開ページ既出の情報のみ。分類フィルタはデータ無しで無害に空転する。 */
var DATA={
 saku:{name:"久世 朔",img:"images/saku.jpg",motif:"◷"},
 mio:{name:"御園生 澪",img:"images/mio.jpg",motif:"≋"},
 soichi:{name:"小暮 惣一",img:"images/soichi.jpg",motif:"♨"},
 mayu:{name:"鳥飼 繭",img:"images/mayu.jpg",motif:"☰"},
 shoko:{name:"逢沢 硝子",img:"images/shoko.jpg",motif:"⌁"},
 haruka:{name:"茅野 遥",img:"images/haruka.jpg",motif:"▦"},
 kyoichi:{name:"壬生 響一",img:"images/kyoichi.jpg",motif:"♠"},
 gen:{name:"狗飼 弦",img:"images/ren.jpg",motif:"☷"},
 iwao:{name:"楢崎 巌",img:"images/iwao.jpg",motif:"✦"},
 kiriko:{name:"九重 霧子",img:"images/kiriko.jpg",motif:"◎"},
 shizuma:{name:"笠原 静馬",img:"images/shizuma.jpg",motif:"❦"},
 akari:{name:"久世 灯",img:"images/akari_face.jpg",motif:"⚡"},
 hakuro:{name:"白蝋",img:"images/hakuro.jpg",motif:"◐"},
 "first-officer":{name:"一等航海士の影",img:"images/first_officer.png",motif:"⛓"},
 shadow:{name:"なまえのない かげ",img:"images/shadow.png",motif:"◑"},
 tesla:{name:"TESLA防衛システム",img:"images/tesla.png",motif:"◎"},
 observer:{name:"？",img:"images/000.jpg",motif:""}
};
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;}
function store(k,v){try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v);}catch(e){return null;}}

/* 画像遅延 */
document.querySelectorAll("img").forEach(function(img,i){if(i>1&&!img.loading)img.loading="lazy";img.decoding="async";});

/* 印刷案内折り畳み */
var note=document.querySelector(".screen-note");
if(note){note.classList.add("lc4-folded");note.setAttribute("role","button");note.tabIndex=0;
 var tog=function(){note.classList.toggle("lc4-folded");};
 note.addEventListener("click",tog);note.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();tog();}});}

/* 設定ランタン＋音声（初期無音・操作起点のみ） */
var mode=localStorage.getItem("lc4-mode")||"standard";
var settings=el("div","lc4-settings");
settings.innerHTML='<button type="button" aria-label="演出設定">🏮</button><div class="lc4-panel" role="group" aria-label="演出設定"></div>';
document.body.appendChild(settings);
var panel=settings.querySelector(".lc4-panel");
settings.querySelector("button").addEventListener("click",function(){settings.classList.toggle("open");});
var audioCtx=null,audioGain=null,rainGain=null,soundOn=false;
function applyMode(){document.body.classList.toggle("lc4-light",mode==="light");
 document.body.classList.toggle("lc4-still",mode==="still"||reduced);
 panel.querySelectorAll("[data-mode]").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.mode===mode?"true":"false");});}
[["standard","標準"],["high","高演出"],["light","軽量"],["still","静止"]].forEach(function(m){
 var b=el("button",null,m[1]);b.type="button";b.dataset.mode=m[0];
 b.addEventListener("click",function(){mode=m[0];localStorage.setItem("lc4-mode",mode);applyMode();});
 panel.appendChild(b);});
var soundBtn=el("button",null,"環境音 OFF");soundBtn.type="button";soundBtn.setAttribute("aria-pressed","false");
panel.appendChild(soundBtn);
function makeNoise(freq,gainVal){var len=audioCtx.sampleRate*2,buf=audioCtx.createBuffer(1,len,audioCtx.sampleRate),d=buf.getChannelData(0);
 for(var i=0;i<len;i++)d[i]=Math.random()*2-1;
 var src=audioCtx.createBufferSource();src.buffer=buf;src.loop=true;
 var f=audioCtx.createBiquadFilter();f.type="lowpass";f.frequency.value=freq;
 var g=audioCtx.createGain();g.gain.value=gainVal;src.connect(f);f.connect(g);g.connect(audioGain);src.start();return g;}
soundBtn.addEventListener("click",function(){
 if(!audioCtx){audioCtx=new(window.AudioContext||window.webkitAudioContext)();
  audioGain=audioCtx.createGain();audioGain.gain.value=0;audioGain.connect(audioCtx.destination);
  makeNoise(420,.5);rainGain=makeNoise(2600,.12);}
 soundOn=!soundOn;if(audioCtx.state==="suspended")audioCtx.resume();
 audioGain.gain.linearRampToValueAtTime(soundOn?.05:0,audioCtx.currentTime+.8);
 soundBtn.textContent="環境音 "+(soundOn?"ON":"OFF");soundBtn.setAttribute("aria-pressed",soundOn?"true":"false");});
applyMode();

/* ネタバレ二段構え */
var stage=store("lc4-stage")||"public"; /* public=プロローグ〜第1章 / all=全開示 */
function wrapSpoiler(nodes,label){
 if(!nodes.length)return null;
 var wrap=el("div","lc4-spoiler");
 var btn=el("button","lc4-spoiler-btn","⚠ "+label+"（クリックで開示）");btn.type="button";
 var body=el("div","lc4-spoiler-body");
 nodes[0].parentNode.insertBefore(wrap,nodes[0]);
 nodes.forEach(function(n){body.appendChild(n);});
 wrap.appendChild(btn);wrap.appendChild(body);
 function sync(){var open=stage==="all"||wrap.dataset.open==="1";
  wrap.classList.toggle("open",open);
  btn.textContent=open?"開示中（クリックで隠す）":"⚠ "+label+"（クリックで開示）";
  body.setAttribute("aria-hidden",open?"false":"true");}
 btn.addEventListener("click",function(ev){ev.stopPropagation();wrap.dataset.open=wrap.dataset.open==="1"?"0":"1";sync();});
 wrap._sync=sync;sync();return wrap;}
var spoilers=[];
/* 見出しごと静的にぼかした節（.lc4-spoiler-static）を開示ボタンで包む。
   JS無効・描画前でもぼかしが効き、食堂節・見出しも素通しにならない。 */
document.querySelectorAll(".lc4-spoiler-static").forEach(function(sec){
 var w=wrapSpoiler([sec],isIndex?"第2章以降のネタバレを含みます":"正体・結末等に触れる記述を含みます");
 if(w)spoilers.push(w);});
if(spoilers.length){
 var bar=el("div","lc4-stagebar");
 bar.innerHTML='<span>開示範囲：</span>';
 [["public","プロローグ〜第1章"],["all","全開示"]].forEach(function(s){
  var b=el("button",null,s[1]);b.type="button";b.dataset.stage=s[0];
  b.setAttribute("aria-pressed",stage===s[0]?"true":"false");
  b.addEventListener("click",function(){stage=s[0];store("lc4-stage",stage);
   bar.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x.dataset.stage===stage?"true":"false");});
   spoilers.forEach(function(w){w._sync();});
   document.querySelectorAll("details.spoiler").forEach(function(d){d.open=(stage==="all");});});
  bar.appendChild(b);});
 var anchor=document.querySelector("h1");
 anchor.parentNode.insertBefore(bar,anchor.nextSibling);
 if(stage==="all")document.querySelectorAll("details.spoiler").forEach(function(d){d.open=true;});
}

/* 人物一覧: データ駆動フィルタ・並び替え・閲覧印・復帰保持・固有ホバー・展開 */
if(isList){
 var cards=[].slice.call(document.querySelectorAll(".card"));
 cards.forEach(function(card){
  var a=card.querySelector("a"),m=a&&a.getAttribute("href").match(/([a-z-]+)\.html/);
  if(!m)return;var s=m[1];card.dataset.slug=s;card.id=s;
  var d=DATA[s];if(d){if(d.f)card.dataset.faction=d.f;if(d.ch!==undefined)card.dataset.chapter=d.ch;}
  var motif=el("span","lc4-motif",d?d.motif:"");motif.setAttribute("aria-hidden","true");card.appendChild(motif);
  if(store("lc4-viewed-"+s)){card.appendChild(el("span","lc4-viewed","閲覧済み"));}
  var exp=el("div","lc4-expand");
  exp.innerHTML=((d&&d.f&&d.ch!==undefined)?('<span class="lc4-classify">登場章の目安：第'+d.ch+"章ごろ ／ "+(d.f==="enemy"?"敵":"搭乗者")+"<br></span>"):"")+
   '<a href="characters/'+s+'.html">詳細ページへ →</a>';
  card.appendChild(exp);
  a.addEventListener("click",function(e){
   if(e.metaKey||e.ctrlKey)return;
   if(!card.classList.contains("lc4-open")&&!mobile){
    /* 初回クリックは展開、詳細は展開内リンクから */
   }
   store("lc4-last",s);store("lc4-scroll",String(scrollY));});
 });
 var filter=el("div","lc4-filter");
 var curF="all"; /* 前回の分類フィルタを初期表示へ持ち込まない */
 var gateBtn=el("button","lc4-gate-btn","⚠ ネタバレを含む分類・登場章を表示");gateBtn.type="button";
 gateBtn.setAttribute("aria-pressed","false");
 gateBtn.addEventListener("click",function(){
  var open=document.body.classList.toggle("lc4-classify-open");
  gateBtn.setAttribute("aria-pressed",open?"true":"false");
  gateBtn.textContent=open?"分類・登場章を隠す":"⚠ ネタバレを含む分類・登場章を表示";
  if(!open){curF="all";store("lc4-filter","all");
   filter.querySelectorAll("[data-f]").forEach(function(x){x.setAttribute("aria-pressed",x.dataset.f==="all"?"true":"false");});
   applyFilter();}});
 filter.appendChild(gateBtn);
 [["all","全員"],["ally","搭乗者"],["enemy","敵"],["ch1","第1章まで"]].forEach(function(f){
  var b=el("button",f[0]==="all"?null:"lc4-classify-btn",f[1]);b.type="button";b.dataset.f=f[0];
  b.setAttribute("aria-pressed",curF===f[0]?"true":"false");
  b.addEventListener("click",function(){curF=f[0];store("lc4-filter",curF);applyFilter();
   filter.querySelectorAll("button").forEach(function(x){x.setAttribute("aria-pressed",x.dataset.f===curF?"true":"false");});});
  filter.appendChild(b);});
 var sortBtn=el("button","lc4-classify-btn","登場章順に並び替え");sortBtn.type="button";
 function applySort(){
  document.querySelectorAll(".grid").forEach(function(g){
   [].slice.call(g.children).sort(function(x,y){return(+x.dataset.chapter||0)-(+y.dataset.chapter||0);})
    .forEach(function(c){g.appendChild(c);});});
  sortBtn.setAttribute("aria-pressed","true");}
 sortBtn.setAttribute("aria-pressed","false");
 sortBtn.addEventListener("click",function(){applySort();});
 filter.appendChild(sortBtn);
 var firstGrid=document.querySelector(".grid");
 firstGrid.parentNode.insertBefore(filter,firstGrid);
 function applyFilter(){cards.forEach(function(c){
   var hasData=c.dataset.faction!==undefined||c.dataset.chapter!==undefined;
   var show=curF==="all"||!hasData||(curF==="ch1"?(+c.dataset.chapter<=1):c.dataset.faction===curF);
   c.classList.toggle("lc4-hidden",!show);});}
 applyFilter();
 /* ハッシュ・ディープリンクと復帰 */
 function focusCard(s){var c=document.getElementById(s);if(!c)return;
  c.classList.add("lc4-open","lc4-last");c.scrollIntoView({block:"center"});
  var a=c.querySelector("a");if(a)a.focus({preventScroll:true});}
 if(location.hash)focusCard(location.hash.slice(1));
 else{var last=store("lc4-last"),sc=store("lc4-scroll");
  if(last&&sc){scrollTo(0,+sc);var c=document.getElementById(last);if(c)c.classList.add("lc4-last");}}
 var viewedCount=Object.keys(DATA).filter(function(s){return store("lc4-viewed-"+s);}).length;
 if(viewedCount>=12)document.body.classList.add("lc4-12viewed");
 var enemyViewed=Object.keys(DATA).filter(function(s){return DATA[s].f==="enemy"&&store("lc4-viewed-"+s);}).length;
 if(enemyViewed>=5)document.body.classList.add("lc4-enemy5");
}
if(slug){store("lc4-viewed-"+slug,"1");store("lc4-last",slug);}

/* 関連人物を肖像画付きリンクに（既存関連のみ） */
document.querySelectorAll(".related a").forEach(function(a){
 var m=a.getAttribute("href").match(/([a-z-]+)\.html/);
 if(m&&DATA[m[1]]){var img=document.createElement("img");
  img.src=base+DATA[m[1]].img;img.alt="";img.loading="lazy";a.insertBefore(img,a.firstChild);}});

/* スプライトプレビュー */
document.querySelectorAll(".mini-sprites figure").forEach(function(fig){
 fig.addEventListener("click",function(){fig.classList.toggle("lc4-zoom");});});
if(slug&&DATA[slug]){
 var miniHead=[].slice.call(document.querySelectorAll("h2")).filter(function(h){return h.textContent.indexOf("ミニキャラ")>=0;})[0];
 var walkImg=document.querySelector('.mini-sprites img[src*="_walk"]');
 if(miniHead&&walkImg){
  var prev=el("div","lc4-sprite-preview");
  prev.style.backgroundImage="url("+walkImg.getAttribute("src")+")";
  var frame=0,dir=0,playing=true;
  var ctrls=el("div","lc4-filter");
  [["方向切替",function(){dir=(dir+1)%4;}],["再生／停止",function(){playing=!playing;}],
   ["ポーズ",function(){dir=0;frame=0;draw();}]].forEach(function(c){
   var b=el("button",null,c[0]);b.type="button";b.addEventListener("click",c[1]);ctrls.appendChild(b);});
  miniHead.parentNode.insertBefore(prev,miniHead.nextSibling);
  prev.parentNode.insertBefore(ctrls,prev.nextSibling);
  function draw(){prev.style.backgroundPosition=(-frame*96)+"px "+(-dir*96)+"px";}
  draw();
  if(!reduced)setInterval(function(){if(playing&&!document.hidden){frame=(frame+1)%4;draw();}},220);
 }
}

/* 持ち物調べ（拡大・裏返し。新情報なし） */
[].slice.call(document.querySelectorAll("h2")).forEach(function(h){
 if(/持ち物/.test(h.textContent)){var n=h.nextElementSibling;
  while(n&&n.tagName!=="H2"&&!n.classList.contains("lc4-spoiler")){
   if(!n.querySelector(".lc4-spoiler")){n.classList.add("lc4-item");
   n.addEventListener("click",function(ev){if(ev.target.closest("button,a,.lc4-spoiler"))return;this.classList.toggle("flipped");});}
   n=n.nextElementSibling;}}});

/* セクション別環境＋停電転換＋席＋完読 */
if(isIndex){
 var envMap=[["作品について","calm"],["2018年秋","rain"],["食堂","galley"],["カジノ","casino"],
  ["地下研究","lab"],["分断","split"],["最終対決","dawn"],["絵本","book"]];
 var io=new IntersectionObserver(function(entries){
  entries.forEach(function(en){if(!en.isIntersecting)return;
   var t=en.target.textContent;
   envMap.forEach(function(m){if(t.indexOf(m[0])>=0){
     document.body.className=document.body.className.replace(/lc4-env-\w+/g,"").trim();
     document.body.classList.add("lc4-env-"+m[1]);
     if(rainGain)rainGain.gain.value=(m[1]==="lab"||m[1]==="dawn")?0:.12;
     if(m[1]==="split"&&!reduced){document.body.classList.add("lc4-still");
       setTimeout(function(){if(mode!=="still")document.body.classList.remove("lc4-still");},500);}
    }});});},{rootMargin:"-35% 0px -55% 0px"});
 document.querySelectorAll("h2").forEach(function(h){io.observe(h);});
 /* 停電・影絵転換（初回のみ、スクロールは止めない） */
 var kv=document.querySelector('img[src$="images/key-visual.jpg"]');
 if(kv&&!store("lc4-blackout")){
  var wrap=el("div","lc4-blackout");kv.parentNode.insertBefore(wrap,kv);wrap.appendChild(kv);
  wrap.appendChild(el("div","lc4-lamp"));
  var bio=new IntersectionObserver(function(en){
   if(en[0].isIntersecting){store("lc4-blackout","1");
    [1,2,3].forEach(function(s,i){setTimeout(function(){wrap.classList.add("stage"+s);},700*(i+1));});
    bio.disconnect();}},{threshold:.4});
  bio.observe(wrap);}
 /* 13/14番目の席 */
 var galley=[].slice.call(document.querySelectorAll("h2")).filter(function(h){return h.textContent.indexOf("食堂")>=0;})[0];
 if(galley){var seats=el("div","lc4-seats");seats.setAttribute("aria-hidden","true");
  for(var i=1;i<=14;i++){var s=el("span","lc4-seat"+(i===13?" s13":i===14?" s14":""),String(i));seats.appendChild(s);}
  galley.parentNode.insertBefore(seats,galley.nextSibling);}
 /* あらすじ完読で海静まる */
 var lastH=[].slice.call(document.querySelectorAll("h2")).pop();
 if(lastH)new IntersectionObserver(function(en){
  if(en[0].isIntersecting)document.body.classList.add("lc4-calm-sea");}).observe(lastH);
}

/* 絵本ビューア */
var bookImgs=[].slice.call(document.querySelectorAll('img[src*="images/book"]'));
if(bookImgs.length){
 var view=el("div","lc4-bookview");view.setAttribute("role","dialog");view.setAttribute("aria-label","絵本ビューア");
 view.innerHTML='<div class="lc4-stage"></div><div class="lc4-controls">'+
  '<button data-a="prev">← 前へ</button><button data-a="next">次へ →</button>'+
  '<button data-a="compare">1枚目と4枚目を重ねる</button><button data-a="close">閉じる</button></div>';
 document.body.appendChild(view);
 var stageEl=view.querySelector(".lc4-stage"),idx=0,lastFocus=null,readSet={};
 function showBook(){stageEl.innerHTML="";
  var img=document.createElement("img");img.className="lc4-page";
  img.src=bookImgs[idx].src;img.alt=bookImgs[idx].alt;stageEl.appendChild(img);
  readSet[idx]=1;
  if(Object.keys(readSet).length>=bookImgs.length&&!document.querySelector(".lc4-paper"))
   document.body.appendChild(el("div","lc4-paper","絵本の紙片")); }
 function openBook(i){idx=i;lastFocus=document.activeElement;view.classList.add("open");showBook();}
 function closeBook(){view.classList.remove("open");if(lastFocus)lastFocus.focus();}
 bookImgs.forEach(function(img,i){img.classList.add("lc4-bookimg");img.tabIndex=0;
  img.addEventListener("click",function(){openBook(i);});
  img.addEventListener("keydown",function(e){if(e.key==="Enter")openBook(i);});});
 view.addEventListener("click",function(e){
  var a=e.target.dataset&&e.target.dataset.a;if(!a)return;
  if(a==="close")closeBook();
  if(a==="prev"){idx=(idx-1+bookImgs.length)%bookImgs.length;showBook();}
  if(a==="next"){idx=(idx+1)%bookImgs.length;showBook();}
  if(a==="compare"){stageEl.innerHTML='<div class="lc4-compare"><img src="'+bookImgs[3].src+'" alt="">'+
   '<img class="top" src="'+bookImgs[0].src+'" alt=""></div>'+
   '<input type="range" min="0" max="100" value="50" aria-label="重ね具合" style="width:100%">';
   var range=stageEl.querySelector("input"),top=stageEl.querySelector(".top");
   range.addEventListener("input",function(){top.style.clipPath="inset(0 "+(100-range.value)+"% 0 0)";});}});
 var touchX=null;
 view.addEventListener("touchstart",function(e){touchX=e.touches[0].clientX;},{passive:true});
 view.addEventListener("touchend",function(e){if(touchX===null)return;
  var dx=e.changedTouches[0].clientX-touchX;
  if(Math.abs(dx)>40){idx=(idx+(dx<0?1:-1)+bookImgs.length)%bookImgs.length;showBook();}
  touchX=null;},{passive:true});
 document.addEventListener("keydown",function(e){if(e.key==="Escape")closeBook();});
}

/* 四隅の影・灯円・舷窓 */
var lamp=el("div","lc4-lampcircle");document.body.appendChild(lamp);
var corners=[];
if(!reduced&&mode!=="still"){
 var nCorner=mobile?2:4;
 var pos=[["-40px","-40px"],["auto","-40px"],["-40px","auto"],["auto","auto"]];
 for(var ci=0;ci<nCorner;ci++){var c=el("div","lc4-corner");
  c.style.left=pos[ci][0]==="auto"?"":pos[ci][0];c.style.right=pos[ci][0]==="auto"?"-40px":"";
  c.style.top=pos[ci][1]==="auto"?"":pos[ci][1];c.style.bottom=pos[ci][1]==="auto"?"-40px":"";
  c.dataset.mode=ci%3;document.body.appendChild(c);corners.push(c);}
 var idleTimer=null;
 document.addEventListener("pointermove",function(e){
  lamp.style.left=e.clientX+"px";lamp.style.top=e.clientY+"px";lamp.classList.add("on");
  corners.forEach(function(c,i){
   var r=c.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
   var dx=cx-e.clientX,dy=cy-e.clientY,dist=Math.hypot(dx,dy);
   if(dist<320){var push=(320-dist)/320*(c.dataset.mode==="0"?90:c.dataset.mode==="1"?55:70);
    var ang=Math.atan2(dy,dx)+(c.dataset.mode==="2"?.7:0);
    c.style.transform="translate("+Math.cos(ang)*push+"px,"+Math.sin(ang)*push+"px) scale(.82)";}
   else c.style.transform="";});
  clearTimeout(idleTimer);
  idleTimer=setTimeout(function(){corners.forEach(function(c){c.style.transform="scale(1.15)";});},3500);
 },{passive:true});
 document.addEventListener("pointerdown",function(e){
  lamp.style.left=e.clientX+"px";lamp.style.top=e.clientY+"px";lamp.classList.add("on");
  setTimeout(function(){lamp.classList.remove("on");},1500);},{passive:true});
}
var portholes=[];
if(!mobile&&!reduced){
 ["left","right"].forEach(function(side){
  var col=el("div","lc4-portholes "+side);
  for(var i=0;i<4;i++){var p=el("div","lc4-porthole");
   p.appendChild(el("span","lc4-pshadow"));col.appendChild(p);portholes.push(p);}
  document.body.appendChild(col);});
 var tapCount=0;
 portholes.forEach(function(p){p.addEventListener("click",function(){
   tapCount++;p.classList.toggle("dark");
   if(tapCount>=5){portholes.forEach(function(x){x.classList.add("cross");});tapCount=0;
    setTimeout(function(){portholes.forEach(function(x){x.classList.remove("cross");});},2600);}});});
 setInterval(function(){if(document.hidden||mode==="light"||mode==="still")return;
  var p=portholes[Math.floor(Math.random()*portholes.length)];
  if(Math.random()<.4)p.classList.add("cross");
  else p.classList.toggle("dark");
  setTimeout(function(){p.classList.remove("cross");},2600);},9000);
}

/* ミニキャラ（専用足場・最大2・灯円についてくる・放置で座る/眠る） */
if(!reduced&&mode!=="still"){
 var lane=el("div","lc4-lane");document.body.appendChild(lane);
 var HAS_WALK={gen:1,haruka:1,iwao:1,kiriko:1,kyoichi:1,mayu:1,mio:1,saku:1,shizuma:1,shoko:1,soichi:1};
 var miniSlugs=(slug&&DATA[slug]?[slug]:["saku","mio"]).filter(function(s){return HAS_WALK[s];});
 if(!miniSlugs.length)lane.style.display="none";
 if(mobile)miniSlugs=miniSlugs.slice(0,1);
 var minis=miniSlugs.map(function(s,i){
  var m=el("div","lc4-mini");m.title=DATA[s].name;
  m.style.backgroundImage="url("+base+"images/mini_"+s+"_walk.png)";
  m.style.left=(60+i*90)+"px";lane.appendChild(m);
  return{el:m,x:60+i*90,dir:1,frame:0,state:"walk",idle:0};});
 var lampX=null;
 document.addEventListener("pointermove",function(e){lampX=e.clientX;},{passive:true});
 minis.forEach(function(m){m.el.addEventListener("click",function(){
   m.dir*=-1;m.el.classList.remove("sleep","sit");m.state="walk";m.idle=0;});});
 var lastMove=Date.now();
 document.addEventListener("pointermove",function(){lastMove=Date.now();},{passive:true});
 setInterval(function(){
  if(document.hidden||mode==="still")return;
  var idleSec=(Date.now()-lastMove)/1000;
  minis.forEach(function(m,i){
   if(idleSec>45){m.el.classList.add("sleep");m.el.classList.remove("sit");return;}
   if(idleSec>20){m.el.classList.add("sit");return;}
   m.el.classList.remove("sleep","sit");
   if(lampX!==null&&i===0){ /* 一人目だけ灯円へ。二人目は縁で止まる */
     if(Math.abs(lampX-m.x)>70)m.dir=lampX>m.x?1:-1;}
   if(Math.random()<.008)m.dir*=-1;
   if(Math.random()<.01){m.el.classList.add("startle");
     setTimeout(function(){m.el.classList.remove("startle");},500);}
   m.x+=m.dir*2.2;
   if(m.x<10){m.x=10;m.dir=1;}if(m.x>innerWidth-60){m.x=innerWidth-60;m.dir=-1;}
   m.frame=(m.frame+1)%4;
   m.el.style.left=m.x+"px";
   m.el.style.backgroundPosition=(-m.frame*44)+"px "+(m.dir>0?-88:-44)+"px";
  });},140);
 /* 最下部で退場 */
 addEventListener("scroll",function(){
  var nearBottom=scrollY+innerHeight>document.body.scrollHeight-80;
  lane.style.opacity=nearBottom?".25":"1";},{passive:true});
}

/* 白蝋詳細から戻ると影が残る */
if(slug==="hakuro")store("lc4-hakuro","1");
if(isList&&store("lc4-hakuro")&&corners.length){
 corners[0].style.opacity=".9";corners[0].style.transform="scale(1.3)";}

/* 隠し時計（タイトル5回タップ→さらにタップで裏蓋） */
var h1=document.querySelector("h1"),tapN=0;
var clock=el("div","lc4-clock","4:19");document.body.appendChild(clock);
if(h1){h1.style.userSelect="none";h1.addEventListener("click",function(){
 tapN++;if(tapN>=5){clock.classList.add("show");tapN=0;
  setTimeout(function(){clock.classList.remove("show","back");},6000);}});}
clock.addEventListener("click",function(){clock.classList.toggle("back");
 clock.textContent=clock.classList.contains("back")?"⚡":"4:19";});

/* 4:19訪問の異変 */
var now=new Date();
if(now.getHours()===4&&now.getMinutes()===19){
 document.body.classList.add("lc4-419");clock.classList.add("show");
 setTimeout(function(){document.body.classList.remove("lc4-419");
  clock.classList.remove("show");},5000);}
})();
/* libre指摘対応: 稲光頻度・3Dチルト強化（モバイル無効） */
(function(){"use strict";
var reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
if(!reduced){
 var flash=document.createElement("div");flash.className="lc4-flash";document.body.appendChild(flash);
 function strike(){if(document.hidden)return;
  flash.classList.remove("go");void flash.offsetWidth;flash.classList.add("go");}
 setTimeout(strike,6000);
 (function loop(){setTimeout(function(){strike();loop();},18000+Math.random()*12000);})();
}
if(matchMedia("(hover:hover) and (pointer:fine)").matches&&!reduced){
 document.querySelectorAll(".card").forEach(function(card){
  card.addEventListener("pointermove",function(e){
   if(card.dataset.lc4Freeze==="1")return;
   var r=card.getBoundingClientRect();
   var px=(e.clientX-r.left)/r.width-.5, py=(e.clientY-r.top)/r.height-.5;
   card.style.transform="perspective(720px) rotateX("+(-py*6).toFixed(2)+"deg) rotateY("+(px*7).toFixed(2)+"deg) translateY(-2px)";
   card.style.boxShadow="0 10px 22px rgba(0,0,0,.35)";});
  card.addEventListener("pointerdown",function(){card.dataset.lc4Freeze="1";});
  card.addEventListener("pointerup",function(){delete card.dataset.lc4Freeze;});
  card.addEventListener("pointerleave",function(){delete card.dataset.lc4Freeze;card.style.transform="";card.style.boxShadow="";});});
}
})();
