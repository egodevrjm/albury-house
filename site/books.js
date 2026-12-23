(async()=>{
'use strict';
const $=id=>document.getElementById(id), story=window.AlburyStoryDate;
const make=(tag,txt,cls)=>{const e=document.createElement(tag); if(txt)e.textContent=txt;if(cls)e.className=cls;return e};
const link=(txt,href,cls)=>{const a=make('a',txt,cls);a.href=href;return a};
const clean=x=>String(x).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’']/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
try{
 const res=await fetch('site/data/public/books.json?v=1');
 if(!res.ok)throw Error('Catalogue');
 const {rooms,records,days,slots:labels}=await res.json();
 const fields=['q','room','genre','language','origin','handling','sort','notes','multiple','special','run'];
 const byCode=new Map(records.map(r=>[r.code,r]));
 const index=new Map(records.map(r=>[r.code,clean([r.code,r.title,r.description,r.author,r.alternateTitle,r.genre,r.language,r.edition,r.source,r.alexNote,r.shelf,r.origin,r.handling,r.setting].join(' '))]));
 for(const room of rooms)$('room').add(new Option(room.name,room.name));
 for(const field of ['genre','origin','language','handling'])for(const x of [...new Set(records.map(r=>r[field]))].sort())$(field).add(new Option(x,x));
 for(let n=1;n<=5;n++)$('run').add(new Option('Shelf '+n,n));
 const per=20;
 let page=0,results=[];
 function renderDay(){
  $('when').textContent=story.label();
  document.querySelectorAll('main a[href^="?"]').forEach(a=>{
   const url=new URL(a.href);url.searchParams.set('date',story.date);
   a.setAttribute('href',url.search+url.hash);
  });
  const slots=days[story.date];
  $('daily').replaceChildren();
  if(!slots){$('daily').append(make('p','The programme runs from 11 August 2025 to 31 December 2026. You can browse the full catalogue below.','blank'));return}
  slots.forEach((code,i)=>{
   const r=byCode.get(code),box=make('article');
   box.append(make('span',labels[i],'kicker'),link(r.title,'#'+code,'choice'),make('span',r.author,'artist'),make('small',r.setting+' · '+r.handling));
   $('daily').append(box);
  });
 }
 function entry(r){
  const row=make('details'),summary=make('summary');
  row.id=r.code;
  const title=make('span',r.title,'title'),spot=make('span',r.setting,'spot');
  title.append(make('small',r.author));spot.append(make('small',r.handling));
  const category=make('span',r.genre+' · '+r.language,'category');
  if(r.alexNote)title.append(make('span','Alex’s note','badge'));
  summary.append(make('span',r.code,'code'),title,category,spot);
  const info=make('div',null,'info');
  if(r.alexNote){
   const quote=make('blockquote','“'+r.alexNote+'”');quote.append(make('cite','Alex','kicker'));info.append(quote)
  }
  if(r.alternateTitle)info.append(make('p',r.alternateTitle));
  info.append(make('p',[r.genre,r.language,r.edition,r.origin].join(' · ')));
  if(r.code.startsWith('RD'))info.append(make('p',r.description));
  if(r.section==='Special collection')info.append(make('p',r.source));
  const shelf=make('p');shelf.append(make('b','Find it in '),link(r.setting,story.link('?room='+encodeURIComponent(r.setting)+'#catalogue')),' · '+r.shelf);
  info.append(shelf);
  const access={'Private collection':'Kept in Alex’s private library.','Private reference':'For use in the private study.','Ask Alex':'The top floor is private. Ask Alex to lend you his copy.','Read in place':'Please leave this copy in the room.','Borrow':'Ask the household to bring you this copy. Please respect occupied suites.','Under glass':'For display only. You can borrow the reading copy below.'};
  info.append(make('p',access[r.handling]));
  if(r.path){
   const img=make('img');img.alt=r.visible_details;img.loading='lazy';img.src=r.path;
   const a=link('',r.tour||r.path);a.append(img);info.append(a);
  }
  if(r.otherCopies){
   const others=make('p',null,'others');others.append(make('b','Other copies in the house'));
   for(const code of r.otherCopies){
    const alt=byCode.get(code);
    others.append(link([code,alt.title,alt.language,alt.setting,alt.handling].join(' · ')+' ↗','#'+code));
   }info.append(others);
  }
  info.append(link('Link to '+r.code,'#'+r.code));
  row.append(summary,info);return row;
 }
 function restore(){
  const params=new URLSearchParams(location.search);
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
  const q=clean($('q').value),terms=q.split(' '),exact=/^[a-z]{2}\d+$/.test(q);
  $('runbox').hidden=$('room').value!=='Vestibule';
  if($('runbox').hidden)$('run').value='';
  results=records.filter(r=>(!$('room').value||r.setting===$('room').value)
   &&(!$('run').value||r.shelf.startsWith('Shelf '+$('run').value+' '))
   &&(!$('special').checked||r.section==='Special collection')
   &&['genre','language','origin','handling'].every(k=>!$(k).value||$(k).value===r[k])
   &&(!$('notes').checked||r.alexNote)&&(!$('multiple').checked||r.otherCopies)
   &&(exact?r.code.toLowerCase()===q:terms.every(t=>index.get(r.code).includes(t))));
  const order=$('sort').value;
  if(order!=='code')results.sort((a,b)=>a[order].localeCompare(b[order],'en-GB',{numeric:true})||a.title.localeCompare(b.title));
 }
 function draw(){
  const room=rooms.find(r=>r.name===$('room').value);
  $('shelving').hidden=!room;
  if(room)$('shelving').replaceChildren(make('b',room.where+' · '+room.holding.toLocaleString('en-GB')+' books · '+room.indexed+' in this guide'),room.description,link('See the room ↗',room.tour));
  const pages=Math.ceil(results.length/per);
  page=Math.max(0,Math.min(page,pages-1));
  const start=page*per;
  $('list').replaceChildren(...results.slice(start,start+per).map(entry));
  $('total').textContent=results.length?(start+1)+'–'+Math.min(start+per,results.length)+' of '+results.length.toLocaleString('en-GB')+(results.length===1?' copy':' copies'):'No matches. Try clearing a filter.';
  $('pager').hidden=pages<2;$('prev').disabled=!page;$('next').disabled=page+1>=pages;
  $('number').textContent=(page+1)+' / '+pages;
  $('random').textContent=$('room').value==='Vestibule'?'Ask Alex for a book':'Pick a book to borrow';
  $('random').disabled=!results.some(r=>(r.handling==='Borrow'||(r.handling==='Ask Alex'&&$('room').value==='Vestibule')));
 }
 function clearFields(){
  for(const k of fields){const el=$(k);if(el.type==='checkbox')el.checked=false;else if(el.tagName==='SELECT')el.selectedIndex=0;else el.value=''}
 }
 function update(){page=0;filter();draw();save()}
 function change(delta){page+=delta;draw();save();$('catalogue').scrollIntoView();$('list').querySelector('summary')?.focus({preventScroll:true})}
 function route(){
  const target=location.hash.slice(1),code=target.toUpperCase();
  if(!byCode.has(code)){if(['today','catalogue','rooms'].includes(target))$(target).scrollIntoView();return}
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
  const pool=results.filter(r=>(r.handling==='Borrow'||(r.handling==='Ask Alex'&&$('room').value==='Vestibule')));
  if(pool.length){const code=pool[Math.floor(Math.random()*pool.length)].code;if(location.hash==='#'+code)route();else location.hash=code}
 };
 $('guide').hidden=false;$('load').hidden=true;
 story.subscribe(renderDay);renderDay();restore();filter();draw();route();
 window.addEventListener('popstate',()=>{restore();filter();draw();route()});
 window.addEventListener('hashchange',route);
}catch(error){
 $('load').hidden=false;$('load').textContent='The library couldn’t load. Please reload the page.';console.error(error);
}
})();
