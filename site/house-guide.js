(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const {people,servicePartners}=window.ALBURY_CONTENT.staff;
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'').trim();
const h=s=>String(s).replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const aliases={'ottilie-marchant':'ottilie','kit-peverell':'kit'};
const staffId=id=>'staff-'+(aliases[id]||id);
const select=$('#staff-department'), query=$('#staff-search');
const departments=[...new Set(people.map(p=>p.department))];
departments.forEach(d=>select.add(new Option(d,d)));
const localPortraits=new Map(all('.staff-directory img[data-person]').map(img=>[img.dataset.person,img.getAttribute('src')]));
const viewer=document.createElement('dialog');
viewer.className='portrait-viewer';
viewer.setAttribute('aria-labelledby','portrait-name');
viewer.innerHTML='<button autofocus type="button">Close</button><img alt=""><h3 id="portrait-name"></h3><p></p>';
document.body.append(viewer);
viewer.querySelector('button').onclick=()=>viewer.close();
viewer.onclick=e=>{if(e.target===viewer && (e.clientX<viewer.getBoundingClientRect().left||e.clientX>viewer.getBoundingClientRect().right||e.clientY<viewer.getBoundingClientRect().top||e.clientY>viewer.getBoundingClientRect().bottom))viewer.close()};
$('.staff-directory').addEventListener('click',e=>{
 const button=e.target.closest('.portrait');
 if(!button)return;
 const record=people.find(p=>p.id===button.closest('.staff-card').dataset.staffId);
 const img=viewer.querySelector('img');
 img.src=button.querySelector('img').src;
 img.alt=record.imageAlt||record.name;
 viewer.querySelector('h3').textContent=record.name;
 viewer.querySelector('p').textContent=record.role;
 viewer.showModal()
});
$('.staff-directory').innerHTML=departments.map(d=>`<section class="team"><h3>${h(d)}</h3><div class="directory-list">${people.filter(p=>p.department===d).map(p=>`<div class="staff-card" tabindex="-1" id="${staffId(p.id)}" data-staff-id="${h(p.id)}">${p.image?`<button type="button" class="portrait" aria-label="Enlarge portrait of ${h(p.name)}"><img loading="lazy" alt="${h(p.imageAlt||p.name)}" src="${h(localPortraits.get(p.id)||p.image)}"></button>`:''}<div><h4>${h(p.name)}</h4><b>${h(p.role)}${p.employmentType==='scheduled specialist'?' · Visiting specialist':''}</b><p>${h(p.remit)}</p></div></div>`).join('')}</div></section>`).join('');
$('#external-partner-directory').innerHTML=servicePartners.map(p=>`<section data-partner-id="${h(p.id)}"><h3>${h(p.name)}</h3><b>${h(p.type)}</b><p>${h(p.remit)}</p></section>`).join('');
function filter(){
 let count=0;
 for(const group of all('.team')){
  const d=group.querySelector('h3').textContent;let hits=0;
  for(const card of group.querySelectorAll('.staff-card')){
   card.hidden=!!((select.value&&select.value!==d)||!clean(card.textContent+' '+d).includes(clean(query.value)));
   if(!card.hidden)hits++;
  }
  group.hidden=!hits;count+=hits;
 }
 $('#staff-count').textContent=count?count+' of '+people.length+' people':'No matches. Try another name or department.';
}
select.onchange=query.oninput=filter;filter();
const input=$('#find'),box=$('#results'), index=[];
function add(name,href,terms=''){index.push({name,href,key:clean(name+' '+terms)})}
const terms={privacy:'guest welcome overnight toiletries dressing gown robe slippers towel',operations:'lift steps stairs directions accessibility',work:'deliveries staff mews work',culinary:'kitchen dinner catering allergies food lunch',garden:'garden cedars suite arch',building:'house history design architecture',floors:'room tour level plan',style:'mark palette brand stationery printing logo colour colors',staff:'directory team help'};
for(const tab of all('.guide-tabs a')){
 const slug=tab.hash.slice(1);add(tab.textContent,tab.hash,terms[slug]||'');
 for(const row of all('#guide-'+slug+' .entries section')){
   if(!row.id)row.id=slug+'-'+index.length;
   add(row.querySelector('h3').textContent,'#'+row.id,row.textContent);
 }
}
for(const a of all('.levels h3 a,.style-jump a'))add(a.textContent,a.getAttribute('href'),a.closest('.levels section')?.textContent||'');
for(const a of all('.paths a,.entries a:not([href^="#"])'))add(a.textContent.replace('↗','').trim(),a.getAttribute('href'));
for(const p of people)add(p.name+' · '+p.role,'#'+staffId(p.id),p.department+' '+p.remit);
for(const [i,p] of servicePartners.entries()){
 const row=all('[data-partner-id]')[i];row.id='partner-'+p.id;add(p.name,'#'+row.id,p.type+' '+p.remit)
}
const close=()=>{box.hidden=true;input.value=''};
input.oninput=()=>{
 const s=clean(input.value);box.hidden=!s;if(!s)return;
 const rank=o=>{const label=clean(o.name), parts=label.split(/\W+/);
 if(terms[o.href.slice(1)]?.split(' ').includes(s))return 0;
 return label===s?0:label.startsWith(s)?1:parts.some(v=>v===s||v===s+'s')?2:terms[o.href.slice(1)]?.split(' ').includes(s)?3:o.key.split(/\W+/).includes(s)?4:5};
 const found=index.filter(o=>s.split(/\s+/).every(w=>o.key.includes(w))).sort((a,b)=>rank(a)-rank(b));
 box.innerHTML=found.length?found.slice(0,14).map(o=>`<a href="${h(o.href)}">${h(o.name)}</a>`).join(''):'<p>No match. Try a person’s name or a room.</p>';
};
input.onkeydown=e=>{if(!box.hidden&&['Enter','ArrowDown'].includes(e.key)){e.preventDefault();const a=box.querySelector('a');if(a)e.key==='Enter'?a.click():a.focus()}};
document.addEventListener('focusin',e=>{if(!e.target.closest('.finder'))close()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!box.hidden){close();input.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.finder')||e.target.closest('#results a'))close()});
function route(){
 if(location.hash==='#guide-content'){ $('#guide-content').focus();return; }
 let key=location.hash.replace(/^#\/?(?:guide\/)?/,'').replace(/^guide-/,'');
 try{key=decodeURIComponent(key)}catch{key='overview'}
 key=({'house-style':'style','hospitality':'privacy','welcome':'privacy','your-stay':'privacy','content':'overview'})[key]||key;
 if(key.startsWith('staff-'))key=staffId(key.slice(6));
 const target=document.getElementById(key);
 const section=target?.closest('[data-guide-section]')||document.getElementById('guide-'+key)||$('#guide-overview');
 const chapter=section.dataset.guideSection;
 if(!chapter)return;
 close();
 all('[data-guide-section]').forEach(el=>el.hidden=el!==section);
 all('.guide-tabs a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+chapter?'page':'false'));
 const title=section.querySelector('h1,h2');document.title=title.textContent+' — Albury';
 if(target?.classList.contains('staff-card')){query.value=select.value='';filter()}
 if(target&&section.contains(target)){
  target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start'});
 }else{if(location.hash)title.focus({preventScroll:true});window.scrollTo(0,0)}
}
window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{const link=e.target.closest('a');if(link&&link.getAttribute('href')===location.hash&&location.hash)route()});
route()
})();