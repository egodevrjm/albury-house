(() => {
 const target=document.querySelector('#welcome-events');if(!target)return;
 const esc=AlburyCSV.esc;
 const label=d=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'});
 const valid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||'')&&Number.isFinite(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d;
 const story=window.AlburyStoryDate;
 const requested=new URLSearchParams(location.search).get('date');
 AlburyCSV.load('site/data/london-events.csv',window.ALBURY_EVENTS_CSV).then(({text,source})=>{
 const rows=AlburyCSV.parse(text);
 if(rows.some(e=>!e.title||!valid(e.start_date)||!valid(e.end_date)||e.end_date<e.start_date))throw Error('Invalid event data.');
 let turn=0;
 async function render(date=story?.date ?? (valid(requested)?requested:'2025-08-11')){
 const token=++turn;
 if(window.AlburyDiary){
   target.innerHTML='<p>Checking the London diary…</p>';
   const day=await window.AlburyDiary.load(date);
   if(turn!==token)return;
   const html=day?.events&&window.AlburyDiary.welcome(day);
   if(html){target.innerHTML=html;return}
 }
 const ongoing=rows.filter(e=>e.start_date<=date&&e.end_date>=date&&!(e.excluded||'').split('|').includes(date)).sort((a,b)=>a.end_date.localeCompare(b.end_date)||a.title.localeCompare(b.title)).slice(0,1);
 const upcoming=rows.filter(e=>e.start_date>date).sort((a,b)=>a.start_date.localeCompare(b.start_date)||a.title.localeCompare(b.title)).slice(0,3-ongoing.length);
 const events=[...ongoing,...upcoming];
 const content=events.length?'<div class="welcome-event-list">'+events.map(e=>`<article class="welcome-event"><span class="event-kicker">${esc(e.category)}${e.start_date<date?' · Under way':''}</span><h3>${esc(e.title)}</h3><time datetime="${e.start_date}">${label(e.start_date)}${e.start_date!==e.end_date?'–'+label(e.end_date):''}</time><p>${esc(e.location)}</p><p>${esc(e.description)}</p><a href="ALBURY_LONDON_CALENDAR.html?month=${e.start_date.slice(0,7)}&amp;q=${encodeURIComponent(e.title)}">Details &amp; dates →</a></article>`).join('')+'</div>':'<p>No upcoming events remain in this calendar. <a href="ALBURY_LONDON_CALENDAR.html?month=all">Browse the full year →</a></p>';
 target.innerHTML=`<h2>In &amp; around London</h2><p>Albury fallback · Coming up from ${label(date)} ${date.slice(0,4)}. <a href="ALBURY_LONDON_CALENDAR.html?month=all">View the full calendar →</a></p>${content}<p class="events-footnote">Check dates and availability with the organiser before making plans.</p>`;
 }
 render();
 story?.subscribe(render);
 window.addEventListener?.('albury:time',()=>render());
 }).catch(()=>{target.innerHTML='<h2>In &amp; around London</h2><p><a href="ALBURY_LONDON_CALENDAR.html?month=all">Open the London calendar →</a></p>';});
})();
