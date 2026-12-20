(()=>{
'use strict';
const $=id=>document.getElementById(id);
const clean=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f’']/g,'').toLowerCase().trim();
const fetchData=async name=>{
  const response=await fetch('site/data/public/'+name+'.json?v=life-1');
  if(!response.ok)throw Error(name);
  return response.json();
};
function anchor(title,href){const a=document.createElement('a');a.textContent=title;a.href=window.AlburyStoryDate?.link(href)||href;return a}
const search=$('find'),filter=$('filter');
if(search){
  const output=$('results'),more=$('more'),count=$('count');
  const shelves=Array.from(document.querySelectorAll('section.shelf'),s=>[s,Array.from(s.querySelectorAll('article'),a=>[a,clean(a.textContent)])]);
  let index,limit=30;
  function draw(){
    const query=clean(search.value);
    const exactCode=/^[a-z]{1,4}\d{2,3}$/.test(query);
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
    const dlg=$('viewer'),photo=dlg.querySelector('img');
    document.querySelectorAll('.enlarge').forEach(button=>button.onclick=()=>{
      const img=button.querySelector('img');
      photo.src=img.src;photo.alt=img.alt;
      dlg.querySelector('p').textContent=img.alt;
      dlg.showModal();
    });
    dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
  }
}
const area=document.querySelector('[data-day]');
if(!area)return;
const section=area.dataset.day,story=window.AlburyStoryDate;
Promise.all([fetchData('house-days'),fetchData('life'),section==='welcome'?fetchData('dining-calendar'):null]).then(([days,life,calendar])=>{
  const items=new Map(life.flatMap(g=>g.rooms.map(x=>[x.code,x])));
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
      for(const [k,title] of [['pairing','With dinner'],['music','On the turntable'],['film','A film to try'],['idea','An idea for today']]){
        const item=get(k),a=anchor('',item.page),label=document.createElement('span'),h=document.createElement('h2');
        label.className='kicker';label.textContent=title;h.textContent=item.title+' ↗';a.append(label,h);area.append(a);
      }
      const a=anchor('In the garden · '+get('garden').description+' ↗',get('garden').page);a.className='garden-line';area.append(a);
    }else{
      let fields=({cellar:['pairing','zero'],garden:['garden'],music:['music'],club:['music'],studio:['music'],cinema:['film'],entertaining:['pairing','zero'],spa:['zero']})[section];
      area.append(story.label()+' · '+(section==='garden'?'In the garden':'A suggestion')+'  ');
      for(const key of fields){
        const item=get(key),a=anchor(item.title+' ↘',item.page);
        a.onclick=()=>{search.value=filter.value='';search.dispatchEvent(new Event('input'))};
        area.append(a,'  ');
      }
      if(section==='garden')area.append(get('garden').description);
    }
  }
  story.subscribe(render);render()
}).catch(()=>{area.textContent='Daily notes are unavailable. Please use the guides below.'});
})();