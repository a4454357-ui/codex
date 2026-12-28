const {rooms,stories}=window.LIBRARY_DATA;
const app=document.getElementById("app");
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const mobile=matchMedia("(max-width:760px)");
const back=(hash,label)=>'<a class="back" href="'+hash+'">← '+label+'</a>';
const head=(en,title,desc)=>'<section class="page-head"><div><div class="eyebrow">'+en+'</div><h1>'+title+'</h1><p>'+desc+'</p></div></section>';
function home(){
 const doors=rooms.map((r,i)=>'<a class="scene-link door-entry" style="left:'+([165,455,745,1035][i]/12)+'%" href="#room/'+i+'">'+r.name+'</a>').join("");
 return '<section class="intro"><div class="eyebrow">Starlit Memory Library</div><h1>星辰記憶圖書館</h1><p>上層收藏我們寫過的故事，下層留存各自的模樣與話語。</p></section>'+
 '<section class="scene-frame" aria-label="圖書館雙層場景"><img class="scene-art" src="library-scene.svg" alt="星光照映的雙層圖書館，上層有書架與月夜拱窗，下層有四個角色房門。"><a class="scene-link shelf-entry" href="#books">✧　故事書庫　→</a>'+doors+'</section>'+
 '<div class="scene-caption"><strong>館內導覽</strong><span class="rule"></span><span>選擇書庫或房間，開始探索</span></div>'+
 '<div class="mobile-entries"><a class="btn" href="#books">✧ 故事書庫 →</a>'+rooms.map((r,i)=>'<a class="btn" href="#room/'+i+'">'+r.name+'</a>').join("")+'</div>';
}
function books(page){
 const total=Math.max(1,Math.ceil(stories.length/8));page=Math.max(1,Math.min(total,page||1));
 const cards=stories.slice((page-1)*8,page*8).map((s,j)=>{
  const i=(page-1)*8+j;
  return '<a class="book-card" href="#read/'+i+'/0"><div class="cover-wrap"><div class="cover" style="--cover:'+s.cover+';--accent:'+s.accent+'"><span class="cover-art">'+s.symbol+'</span><span class="cover-title">'+esc(s.title)+'</span></div></div><div class="card-text"><h3>'+esc(s.title)+'</h3><p>作者　'+esc(s.author)+'</p></div></a>';
 }).join("");
 return back("#home","返回圖書館")+head("Story Archive","故事書庫","館藏原文，依序翻閱。")+'<div class="book-grid">'+cards+'</div>'+
 '<div class="pager">'+(page>1?'<a class="btn" href="#books/'+(page-1)+'">← 上一頁</a>':'<button class="btn" disabled>← 上一頁</button>')+'<span>'+page+' / '+total+'</span>'+(page<total?'<a class="btn" href="#books/'+(page+1)+'">下一頁 →</a>':'<button class="btn" disabled>下一頁 →</button>')+'</div>';
}
function paginate(source){
 const pages=[];let blocks=[],size=0;
 const push=()=>{if(blocks.length){pages.push(blocks);blocks=[];size=0}};
 for(const raw of source.split(/\r?\n/)){
  if(!raw.trim())continue;
  let chars=Array.from(raw),first=true;
  while(chars.length){
   let n=Math.min(240,chars.length);
   if(chars.length>240){
    for(let j=239;j>=140;j--)if(/[。！？；]/.test(chars[j])){n=j+1;break}
   }
   const line=chars.splice(0,n).join("");
   if(size+n>260)push();
   blocks.push({line,continuation:!first});size+=n+12;first=false;
  }
 }
 push();return pages;
}
function formatLine(block){
 let s=block.line;
 const heading=s.match(/^(#{1,6})\s+(.*)$/);
 if(heading)return '<h3 class="paper-heading">'+esc(heading[2])+'</h3>';
 s=esc(s).replace(/\*\*(.+?)\*\*/g,"<strong>$1</strong>");
 return '<p class="'+(block.continuation?"continuation":"")+'">'+s+'</p>';
}
function reader(i,spread){
 const s=stories[i];if(!s)return missing();
 const pages=paginate(s.source),step=mobile.matches?1:2,total=Math.ceil(pages.length/step);
 spread=Math.max(0,Math.min(total-1,spread||0));
 const paper=(p,n)=>'<div class="paper">'+(p||[]).map(formatLine).join("")+'<span class="page-number">'+(p?n+1:"✧")+'</span></div>';
 let content=paper(pages[spread*step],spread*step);
 if(step===2)content+=paper(pages[spread*step+1],spread*step+1);
 return '<div class="reader">'+back("#books/"+(Math.floor(i/8)+1),"返回書庫")+'<div class="reader-heading"><div class="eyebrow">Reading Room</div><h1>'+esc(s.title)+'</h1><p>作者　'+esc(s.author)+'</p></div><div class="spread">'+content+'</div><div class="pager">'+
 (spread>0?'<a class="btn" href="#read/'+i+'/'+(spread-1)+'">← 前一頁</a>':'<button class="btn" disabled>← 前一頁</button>')+'<span>'+(spread+1)+' / '+total+'</span>'+
 (spread<total-1?'<a class="btn" href="#read/'+i+'/'+(spread+1)+'">後一頁 →</a>':'<button class="btn" disabled>後一頁 →</button>')+'</div></div>';
}
function art(r){return '<div class="room-art character-art"><img src="'+esc(r.image)+'" alt="'+esc(r.name)+'的角色形象"></div>'}
function roomList(){
 return back("#home","返回圖書館")+head("Character Rooms","角色房間","走進四位成員各自的小天地。")+'<div class="room-grid">'+rooms.map((r,i)=>
 '<a class="room-card" href="#room/'+i+'">'+art(r)+'<div class="card-text"><h3>'+esc(r.name)+'</h3><p>'+esc(r.origin)+' →</p></div></a>').join("")+'</div>';
}
function notesFor(i){try{return JSON.parse(localStorage.getItem("starlit-notes-"+i)||"[]")}catch{return []}}
function room(i){
 const r=rooms[i];if(!r)return missing();
 const notes=notesFor(i);
 return back("#rooms","返回角色房間")+head("Private Room",esc(r.name),esc(r.origin)+" · 角色房間")+
 '<div class="room-layout"><div>'+art(r)+'</div><div><section class="panel"><h2>角色設定集</h2><div class="source-text">'+esc(r.source)+'</div></section>'+
 '<section class="panel"><h2>個人便條紙</h2><div class="notes">'+notes.map(n=>'<article class="note"><time>'+esc(n.date)+'</time><p>'+esc(n.text)+'</p></article>').join("")+'</div>'+
 '<form id="note-form"><label for="note-text">新增便條</label><textarea id="note-text" required maxlength="1000" placeholder="寫下想留下的話……"></textarea><div class="form-row"><span class="hint">便條只儲存在此瀏覽器</span><button class="btn" type="submit">貼上便條</button></div><p id="note-status" class="hint" role="status"></p></form></section></div></div>';
}
function missing(){return head("","找不到這個頁面","")+back("#home","返回圖書館")}
function render(){
 const [route="home",id,sub]=location.hash.slice(1).split("/");
 const num=x=>/^\d+$/.test(x||"")?Number(x):0;
 let html;
 if(!route||route==="home")html=home();
 else if(route==="books")html=books(num(id));
 else if(route==="read")html=reader(num(id),num(sub));
 else if(route==="rooms")html=roomList();
 else if(route==="room")html=room(num(id));
 else html=missing();
 app.innerHTML=html;
 const active=route==="read"?"books":route==="room"?"rooms":route||"home";
 document.querySelectorAll("[data-nav]").forEach(a=>a.dataset.nav===active?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
 if(route==="room"&&rooms[num(id)]){
  document.getElementById("note-form").addEventListener("submit",e=>{
   e.preventDefault();const value=document.getElementById("note-text").value.trim();if(!value)return;
   const notes=notesFor(num(id));notes.unshift({date:new Date().toLocaleDateString("zh-TW"),text:value});
   try{localStorage.setItem("starlit-notes-"+num(id),JSON.stringify(notes));render()}
   catch{document.getElementById("note-status").textContent="瀏覽器無法儲存便條。"}
  });
 }
}
addEventListener("hashchange",()=>{render();scrollTo(0,0)});
mobile.addEventListener("change",render);
render();
