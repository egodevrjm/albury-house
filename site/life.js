(()=>{
'use strict';
const $=id=>document.getElementById(id);
const clean=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f’']/g,'').toLowerCase().trim();
const fetchData=async name=>{
  const response=await fetch('site/data/public/'+name+'.json?v=books1');
  if(!response.ok)throw Error(name);
  return response.json();
};
function anchor(title,href){const a=document.createElement('a');a.textContent=title;a.href=window.AlburyStoryDate?.link(href)||href;return a}
const search=$('find'),filter=$('filter');
if(search && !$("films")){
  const output=$('results'),more=$('more'),count=$('count');
  const shelves=Array.from(document.querySelectorAll('section.shelf'),s=>[s,Array.from(s.querySelectorAll('article'),a=>[a,clean(a.textContent)])]);
  let index,limit=30;
  function draw(){
    const query=clean(search.value);
    const exactCode=/^[a-z]{1,4}\d{2,4}$/.test(query);
    const terms=query.split(/\s+/);
    const match=s=>terms.every(t=>s.includes(t));
    let n=0;
    if(output){
      if(!index)return;
      const hits=index.filter(([title,text,url,group,key])=>(!filter.value||filter.value===group)&&(exactCode?clean(text.split(" · ")[0])===query:match(key))).sort((a,b)=>Number(clean(b[0]).includes(query))-Number(clean(a[0]).includes(query)));
      n=hits.length;output.replaceChildren();
      for(const [title,text,url,group] of hits.slice(0,limit)){
        const target=new URL(url,location.href);
        if(group==='Dishes')target.searchParams.set('dish',title);
        if(group==='London events')target.searchParams.set('q',title);
        const a=anchor('',target.href),label=document.createElement('span'),h=document.createElement('h3'),p=document.createElement('p');
        label.className='kicker';label.textContent=group;h.textContent=title+' ↗';p.textContent=text.length>155?text.slice(0,153)+'…':text;
        a.append(label,h,p);output.append(a);
      }
      more.hidden=limit>=n;
    }else{
      for(const [s,articles] of shelves){
        let before=n;
        for(const [a,key] of articles){
          a.hidden=!!(filter.value&&filter.value!==s.dataset.shelf)||(exactCode?clean(a.id)!==query:!match(clean(s.dataset.shelf)+' '+key));
          if(!a.hidden)n++;
        }
        s.hidden=before===n;
      }
    }
    count.textContent=n?n+(n===1?' entry':' entries'):'Nothing found. Try another word.';
  }
  const update=()=>{
    if(output){
      const url=new URL(location.href);
      for(const [param,value] of [['q',search.value],['in',filter.value]]){
        if(value)url.searchParams.set(param,value);else url.searchParams.delete(param);
      }
      try{history.replaceState(history.state,'',url)}catch{}
    }
    limit=30;draw()
  };
  search.oninput=filter.onchange=update;
  $('clear').onclick=()=>{search.value=filter.value='';update();search.focus()};
  if(output){
    more.onclick=()=>{limit+=30;draw()};
    search.value=new URLSearchParams(location.search).get('q')||'';
    filter.value=new URLSearchParams(location.search).get('in')||'';
    window.AlburyStoryDate.subscribe(draw);
    count.textContent='Loading…';
    fetchData('find').then(rows=>{index=rows.map(r=>[...r,clean(r.join(' '))]);draw()}).catch(()=>{count.textContent='Search unavailable. Please reload.'});
  }else{
    draw();
  }
}
if($('viewer')){
    const dlg=$('viewer'),photo=dlg.querySelector('img');
    document.querySelectorAll('.enlarge').forEach(button=>button.onclick=()=>{
      const img=button.querySelector('img');
      photo.src=img.src;photo.alt=img.alt;
      dlg.querySelector('p').textContent=[img.alt,button.closest('article')?.querySelector('.story-use')?.textContent].filter(Boolean).join(' ');
      dlg.showModal();
    });
    dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
}
if($('films')){
  const language=$('language'), perPage=18, controls=[search,filter,language];
  const films=Array.from($('films').querySelectorAll('article'),node=>({
    node, key:clean(node.textContent), tags:node.dataset.tags.split('|'), languages:node.dataset.languages.split('|')
  }));
  let matches=films, page=0;
  function drawFilms(){
    const first=page*perPage, last=Math.min(matches.length,first+perPage);
    const shown=new Set(matches.slice(first,last));
    for(const film of films)film.node.hidden=!shown.has(film);
    $('count').textContent=matches.length?(first+1)+'–'+last+' of '+matches.length+(matches.length===1?' film':' films'):'No films found. Try another title or clear the filters.';
    $('shuffle').disabled=!matches.length;
    $('picks').setAttribute('aria-pressed',String(filter.value==='Alex’s Picks'));
    $('pages').hidden=matches.length<=perPage;
    $('page-number').textContent=(page+1)+' / '+Math.ceil(matches.length/perPage);
    $('previous').disabled=!page;
    $('next').disabled=last>=matches.length;
  }
  function updateFilms(){
    const query=clean(search.value), terms=query.split(/\s+/);
    matches=films.filter(f=>(!filter.value||f.tags.includes(filter.value))&&(!language.value||f.languages.includes(language.value))&&
      (/^fl\d{2,3}$/.test(query)?clean(f.node.id)===query:terms.every(t=>f.key.includes(t))));
    page=0;
    if(/^#FL\d+$/i.test(location.hash))history.replaceState(history.state,'',location.pathname+location.search);
    drawFilms();
  }
  function showFilm(){
    const chosen=films.find(f=>f.node.id===location.hash.slice(1).toUpperCase());
    if(!chosen)return;
    if(!matches.includes(chosen)){controls.forEach(c=>c.value='');matches=films}
    page=Math.floor(matches.indexOf(chosen)/perPage);
    drawFilms();
    chosen.node.focus({preventScroll:true});chosen.node.scrollIntoView({block:'center'});
  }
  function turn(n){
    page+=n;drawFilms();
    history.replaceState(history.state,'',location.pathname+location.search);
    $('programme').scrollIntoView();matches[page*perPage].node.focus({preventScroll:true});
  }
  search.oninput=filter.onchange=language.onchange=updateFilms;
  $('previous').onclick=()=>turn(-1);
  $('next').onclick=()=>turn(1);
  $('clear').onclick=()=>{controls.forEach(c=>c.value='');updateFilms();search.focus()};
  $('picks').onclick=()=>{filter.value=filter.value==='Alex’s Picks'?'':'Alex’s Picks';updateFilms()};
  $('shuffle').onclick=()=>{
    if(!matches.length)return;
    location.hash=matches[Math.floor(Math.random()*matches.length)].node.id;showFilm();
  };
  window.addEventListener('hashchange',showFilm);
  window.addEventListener('load',showFilm);
  drawFilms();showFilm();
}

const area=document.querySelector('[data-day]');
function recordToday(area,story) {
  const link=anchor('Nine rooms, nine records ↗','ALBURY_VINYL.html#today');
  link.className='garden-line'; area.append(link);
  const date=story.date;
  fetchData('vinyl').then(v=>{
    const day=v.days[date]; if(!day||date!==story.date)return;
    const i=[0,1,3,4,6,8][Object.keys(v.days).indexOf(date)%6];
    const r=v.records.find(r=>r.code===day[i]);
    link.textContent='On the turntable · '+r.shelving+' · '+r.artist+' — '+r.title+' ↗';
    link.href=story.link(r.page);
  }).catch(()=>{ /* Keep the catalogue link if the daily feed is unavailable. */ });
}
if(!area)return;
const section=area.dataset.day,story=window.AlburyStoryDate;
Promise.all([fetchData('house-days'),fetchData('life'),section==='welcome'?fetchData('dining-calendar'):null,section==='welcome'?fetchData('books').catch(()=>null):null]).then(([days,life,calendar,library])=>{
  const items=new Map(life.flatMap(g=>g.rooms.map(x=>[x.code,x])));
  for(const r of library?.records??[])items.set(r.code,r);
  function render(){
    const date=story.date,day=days[date];
    area.replaceChildren();
    if(calendar){
      $('dateline').textContent=new Date(date+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'});
      const menu=calendar.days.find(d=>d.date===date);
      $('lunch').textContent=menu?'Lunch is '+menu.lunch.description[0].toLowerCase()+menu.lunch.description.slice(1)+'. For dinner, '+menu.dinner.description[0].toLowerCase()+menu.dinner.description.slice(1)+'.':'Choose a date from 11 August 2025 to 31 December 2026 for the daily menu.';
    }
    if(!day){area.textContent='No house notes for this date.';return}
    const get=k=>items.get(day[k]);
    if(section==='household'){
      const t=day.cover;
      area.textContent='Usual cover · '+story.label()+' — Kitchen, '+t.kitchen+' · Service, '+t.service+' · Rooms, '+t.rooms+' · Overnight, '+t.overnight+'. Confirm changes with Kit.';
      return
    }
    if(calendar){
      for(const [k,title] of [['pairing','With dinner'],['music','House playlist'],['film','A film to try'],['idea','An idea for today']]){
        const item=get(k);if(!item)continue;
        const a=anchor('',item.page),label=document.createElement('span'),h=document.createElement('h2');
        label.className='kicker';label.textContent=title;h.textContent=item.title+' ↗';a.append(label,h);area.append(a);
      }
      recordToday(area,story);
      const books=anchor('Three books for today ↗','ALBURY_LIBRARY.html#today');
      books.className='garden-line';area.append(books);
      const shortRead=items.get(library?.days[date]?.[0]);
      if(shortRead)books.textContent='A short read · '+shortRead.title+' by '+shortRead.author+' · All three books for today ↗';
      const a=anchor('In the garden · '+get('garden').description+' ↗',get('garden').page);a.className='garden-line';area.append(a);
    }else{
      let fields=({cellar:['pairing','zero'],garden:['garden'],music:['music'],club:['music'],studio:['music'],cinema:['film'],entertaining:['pairing','zero'],spa:['zero']})[section];
      area.append(story.label()+' · '+(section==='garden'?'In the garden':'A suggestion')+'  ');
      for(const key of fields){
        const item=get(key),a=anchor(item.title+' ↘',item.page);
        a.onclick=()=>{if($('films'))return;search.value=filter.value='';search.dispatchEvent(new Event('input'))};
        area.append(a,'  ');
      }
      if(section==='music'){area.append(document.createElement('br'));recordToday(area,story)}
      if(section==='garden')area.append(get('garden').description);
    }
  }
  story.subscribe(render);render()
}).catch(()=>{area.textContent='Daily notes are unavailable. Please use the guides below.'});
})();