(async()=>{
'use strict';
const $=id=>document.getElementById(id), story=window.AlburyStoryDate;
const make=(tag,txt,cls)=>{const e=document.createElement(tag); if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
const link=(txt,href,cls)=>{const a=make('a',txt,cls);a.href=href;return a};
const clean=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
try{
 const res=await fetch('site/data/public/vinyl.json?v=1');
 if(!res.ok)throw Error('Catalogue');
 const {rooms,records,days}=await res.json();
 const fields=['q','room','genre','origin','handling','sort','notes','multiple'];
 const byCode=new Map(records.map(r=>[r.code,r]));
 const index=new Map(records.map(r=>[r.code,clean([r.code,r.title,r.description,r.shelving,r.shelf,r.origin,r.access,r.setting].join(' '))]));
 for(const room of rooms)$('room').add(new Option(room.name,room.name));
 for(const field of ['genre','origin'])for(const x of [...new Set(records.map(r=>r[field]))].sort())$(field).add(new Option(x,x));
 const per=20;
 let page=0,results=[];
 function renderDay(){
  $('when').textContent=story.label();
  const slots=days[story.date];
  $('daily').replaceChildren();
  if(!slots){$('daily').append(make('p','The programme runs from 11 August 2025 to 31 December 2026. You can browse the full catalogue below.','blank'));return}
  slots.forEach((code,i)=>{
   const r=byCode.get(code),room=rooms[i],box=make('article');
   const roomLink=link(room.name+' ↘','?room='+encodeURIComponent(room.name)+'#catalogue','kicker');
   box.append(roomLink,link(r.title,'#'+code,'choice'),make('span',r.artist,'artist'));
   if(room.private)roomLink.append(' · Private');
   $('daily').append(box);
  });
 }
 function entry(r){
  const row=make('details'),summary=make('summary');
  row.id=r.code;
  const title=make('span',r.title,'title'),spot=make('span',r.shelving,'spot');
  title.append(make('small',r.artist));spot.append(make('small',r.handling));
  const category=make('span',r.genre,'category');
  if(r.alexNote)title.append(make('span','Alex’s note','badge'));
  summary.append(make('span',r.code,'code'),title,category,spot);
  const info=make('div',null,'info');
  if(r.alexNote){
   const quote=make('blockquote','“'+r.alexNote+'”');quote.append(make('cite','Alex','kicker'));info.append(quote)
  }
  info.append(make('p',[r.genre,r.edition,r.origin,r.source].filter(Boolean).join(' · ')));
  const shelf=make('p');shelf.append(make('b','Filed in '),link(r.shelving,'?room='+encodeURIComponent(r.shelving)+'#catalogue'),' · '+r.shelf);
  info.append(shelf);
  if(r.setting!==r.shelving){const suggestion=make('p');suggestion.append(make('b','Suggested listening room · '),r.setting);info.append(suggestion)}
  const access={'Private apartment':'The apartment is private.','Guest suite':'Available to the guest staying in Hendrix.','Guest house':'For guests staying at The Cedars.','Ask at the bar':'Ask the bar team to put this on.','House':'Return the sleeve to the same shelf.'};
  info.append(make('p',(r.handling==='Ask first'?'Please ask before handling this copy. ':'')+access[r.access]));
  if(r.otherCopies){
   const others=make('p',null,'others');others.append(make('b','Other copies in the house'));
   for(const c of r.otherCopies){
    const alt=byCode.get(c.code);
    others.append(link([c.code,alt.edition,alt.shelving,alt.handling].join(' · ')+' ↗','#'+c.code));
   }info.append(others);
  }
  info.append(link('Link to '+r.code,'#'+r.code));
  row.append(summary,info);return row;
 }
 function restore(){
  const params=new URLSearchParams(location.search);
  if(params.get('room')==='The Listening Room')params.set('room','The Tasting Room');
  for(const k of fields){
   const el=$(k);
   if(el.type==='checkbox')el.checked=params.get(k)==='1';
   else {el.value=params.get(k)||'';if(el.tagName==='SELECT'&&el.selectedIndex===-1)el.selectedIndex=0}
  }
  page=Math.max(0,Number.parseInt(params.get('p'),10)-1||0);
 }
 function save(hash=''){
  const url=new URL(location.href);
  for(const k of fields){
   const el=$(k),v=el.type==='checkbox'?(el.checked?'1':''):el.value;
   if(v&&!(k==='sort'&&v==='code'))url.searchParams.set(k,v);else url.searchParams.delete(k);
  }
  if(page)url.searchParams.set('p',page+1);else url.searchParams.delete('p');
  url.hash=hash;history.replaceState(history.state,'',url);
 }
 function filter(){
  const q=clean($('q').value),terms=q.split(' '),exact=/^lp\d+$/.test(q);
  results=records.filter(r=>(!$('room').value||r.shelving===$('room').value)
   &&['genre','origin','handling'].every(k=>!$(k).value||$(k).value===r[k])
   &&(!$('notes').checked||r.alexNote)&&(!$('multiple').checked||r.otherCopies)
   &&(exact?r.code.toLowerCase()===q:terms.every(t=>index.get(r.code).includes(t))));
  const order=$('sort').value;
  if(order!=='code')results.sort((a,b)=>a[order].localeCompare(b[order],'en-GB',{numeric:true})||a.title.localeCompare(b.title));
 }
 function draw(){
  const room=rooms.find(r=>r.name===$('room').value);
  $('shelving').hidden=!room;
  if(room)$('shelving').replaceChildren(make('b',room.where+' · '+room.holding.toLocaleString('en-GB')+' records · '+room.indexed+' in this guide'),room.description);
  const pages=Math.ceil(results.length/per);
  page=Math.max(0,Math.min(page,pages-1));
  const start=page*per;
  $('list').replaceChildren(...results.slice(start,start+per).map(entry));
  $('total').textContent=results.length?(start+1)+'–'+Math.min(start+per,results.length)+' of '+results.length.toLocaleString('en-GB')+(results.length===1?' copy':' copies'):'No matches. Try clearing a filter.';
  $('pager').hidden=pages<2;$('prev').disabled=!page;$('next').disabled=page+1>=pages;
  $('number').textContent=(page+1)+' / '+pages;
  $('random').disabled=!results.some(r=>r.handling==='Playing copy');
 }
 function clearFields(){
  for(const k of fields){const el=$(k);if(el.type==='checkbox')el.checked=false;else if(el.tagName==='SELECT')el.selectedIndex=0;else el.value=''}
 }
 function update(){page=0;filter();draw();save()}
 function change(delta){page+=delta;draw();save();$('catalogue').scrollIntoView();$('list').querySelector('summary')?.focus({preventScroll:true})}
 function route(){
  const target=location.hash.slice(1),code=target.toUpperCase();
  if(!byCode.has(code)){if(['today','catalogue'].includes(target))$(target).scrollIntoView();return}
  let n=results.findIndex(r=>r.code===code);
  if(n<0){
   clearFields();
   filter();n=results.indexOf(byCode.get(code));
  }
  page=Math.floor(n/per);draw();save(code);
  const row=$(code);row.open=true;row.querySelector('summary').focus({preventScroll:true});row.scrollIntoView({block:'start'});
 }
 $('filters').onsubmit=e=>e.preventDefault();
 $('filters').onreset=event=>{
  event.preventDefault();
  clearFields();
  update();
  $('q').focus();
 };
 $('filters').oninput=$('sort').onchange=update;
 $('prev').onclick=()=>change(-1);$('next').onclick=()=>change(1);
 $('random').onclick=()=>{
  const pool=results.filter(r=>r.handling==='Playing copy');
  if(pool.length){const code=pool[Math.floor(Math.random()*pool.length)].code;if(location.hash==='#'+code)route();else location.hash=code}
 };
 $('guide').hidden=false;$('load').hidden=true;
 story.subscribe(renderDay);renderDay();restore();filter();draw();route();
 window.addEventListener('popstate',()=>{restore();filter();draw();route()});
 window.addEventListener('hashchange',route);
}catch(error){
 $('load').hidden=false;$('load').textContent='The record guide couldn’t load. Please reload the page or use Music at Albury.';console.error(error);
}
})();
