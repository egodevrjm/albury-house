(() => {
 const field=document.querySelector('#london-time'),esc=AlburyCSV.esc;
 const params=new URLSearchParams(location.search);
 let saved;
 try{saved=sessionStorage.getItem('albury-london-time')}catch{}
 const initial=params.get('time')||saved||'14:00';
 field.value=initial;
 if(!field.value)field.value='14:00';
 const requests=new Map();
 function load(date,view='day',range={}){
  const query=new URLSearchParams({date,time:field.value,view,...range}).toString();
  if(!requests.has(query)){
   if(requests.size>=12)requests.delete(requests.keys().next().value);
   const promise=fetch('/api/diary?'+query,{signal:AbortSignal.timeout(12000)}).then(async r=>{
    const result=await r.json();
    if(!r.ok||result.date!==date)throw Error('London diary unavailable');
    return result;
   }).catch(()=>{requests.delete(query);return null});
   requests.set(query,promise);
  }
  return requests.get(query);
 }
 field.addEventListener('change',()=>{
  if(!field.value){field.value='14:00'}
  const u=new URL(location.href);u.searchParams.set('time',field.value);
  history.replaceState(history.state,'',u);
  try{sessionStorage.setItem('albury-london-time',field.value)}catch{}
  window.dispatchEvent(new Event('albury:time'));
 });
 const dateLabel=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'});
 function weather(day,brief){
  const {weather:w,date,time}=day;
  const items=w.bulletins.map(b=>{
   const src=b.sources.find(s=>/^https?:\/\//.test(s.url));
   return '<article><h3>'+esc(b.title)+'</h3><p>'+esc(b.summary)+'</p><a href="'+esc(src.url)+'" target="_blank" rel="noopener noreferrer">'+esc(src.publisher)+' ↗</a></article>';
  }).join('');
  const next=Array.from({length:6},(_,i)=>new Date(Date.parse(date)+(i+1)*86400000).toISOString().slice(0,10)).filter(d=>d<='2026-12-31');
  return '<div class="london-bulletins"><small>Historical World Events · '+esc(time)+' London time</small><h2>London, '+dateLabel(date)+'</h2>'+items+
   (brief?'<p><a href="ALBURY_WEATHER.html?date='+date+'&amp;time='+time+'">Weather and sources →</a></p>':
    '<p>These bulletins cover London and the wider region. Conditions on the terrace may differ.</p><nav aria-label="Following days">'+next.map(d=>'<a href="ALBURY_WEATHER.html?date='+d+'&amp;time='+time+'">'+dateLabel(d)+'</a>').join('')+'</nav>')+'</div>';
 }
 function welcome(day){
  const {date,time,events}=day;
  const ranked=events.items.filter(e=>!e.fallback).sort((a,b)=>{
   const rank=e=>e.start_date===date?(e.time?(e.time>=time?0:2):1):3;
   return rank(a)-rank(b)||String(a.time||'').localeCompare(String(b.time||''));
  });
  const selected=ranked.slice(0,3);
  if(!selected.length)return '';
  return '<h2>In &amp; around London</h2><p>'+dateLabel(date)+' · '+esc(time)+' · Historical World Events</p><div class="welcome-event-list">'+selected.map(e=>
   '<article class="welcome-event"><span class="event-kicker">'+esc(e.category)+(e.time?' · '+esc(e.time):'')+'</span><h3>'+esc(e.title)+'</h3><p>'+esc(e.location)+'</p><p>'+esc(e.description)+'</p><a href="'+esc(e.source_url)+'" target="_blank" rel="noopener noreferrer">'+esc(e.publisher)+' ↗</a></article>').join('')+'</div><p><a href="ALBURY_LONDON_CALENDAR.html?month=story&amp;date='+date+'&amp;time='+time+'">All listings for '+dateLabel(date)+' →</a></p>';
 }
 window.AlburyDiary={load,weather,welcome};
})();
