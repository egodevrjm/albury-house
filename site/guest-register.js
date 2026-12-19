(()=>{
 const q=s=>document.querySelector(s),cards=[...document.querySelectorAll('.piece')];
 const filter=q('#find-piece'),place=q('#choose-place'),use=q('#choose-use'),dlg=q('#piece-detail'),body=q('#piece-body');
 const [prev,close,next]=dlg.querySelectorAll('button');
 let visible=cards,active=null,origin=null;
 const normal=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 const words=cards.map(c=>normal([c.querySelector('h3').textContent,c.querySelector('span').textContent,c.querySelector('.piece-use').textContent,c.querySelector('.piece-notes p:last-of-type').textContent,c.dataset.place,c.dataset.search,c.id].join(' ')));
 function apply(){
   const terms=normal(filter.value).split(' ').map(w=>w.replace(/(robe|gown|towel|case|mug|hamper|candle|notebook|bottle|comb|cup|coaster|gift|pouch|mask|plate|pen|glass|flannel)s$/,'$1'));
   visible=cards.filter((c,i)=>{
     c.hidden=!!((place.value && c.dataset.place!==place.value)||(use.value&&c.dataset.use!==use.value)||(/^[gf]\d{2}$/.test(normal(filter.value))?c.id.toLowerCase()!==normal(filter.value):!terms.every(t=>words[i].includes(t))));
     return !c.hidden;
   });
   q('#piece-count').textContent=visible.length+(visible.length===1?' entry':' entries');
   q('#no-pieces').hidden=!!visible.length;
 }
 function reset(){place.value=use.value=filter.value='';apply()}
 filter.oninput=apply;place.onchange=use.onchange=apply;q('#reset-pieces').onclick=()=>{reset();filter.focus()};
 q('.register-filters').hidden=false;apply();
 if(!dlg.showModal)return;
 document.documentElement.classList.add('guest-ready');
 function render(){
   const item=cards.find(c=>'#'+c.id===location.hash);
   if(!item||item.dataset.place==='Gifts'){if(dlg.open)dlg.close();active=null;return}
   if(item.hidden)reset();
   active=item;
   const img=item.querySelector('img').cloneNode(true);img.loading='eager';
   const copy=document.createElement('div');
   for(const selector of ['span','h3','.piece-use','.piece-notes'])copy.append(item.querySelector(selector).cloneNode(true));
   copy.querySelector('h3').id='detail-heading';
   body.replaceChildren(img,copy);dlg.scrollTop=0;
   prev.disabled=next.disabled=visible.filter(c=>c.dataset.place!=='Gifts').length<2;
   if(!dlg.open)dlg.showModal();
 }
 function jump(hash){history.replaceState(history.state,'',hash);render()}
 function step(n){
   const set=visible.filter(c=>c.dataset.place!=='Gifts');if(!active||!set.length)return;
   jump('#'+set[(set.indexOf(active)+n+set.length)%set.length].id);
 }
 function dismiss(){const anchor=origin||active?.querySelector('a');jump('#register');if(anchor)anchor.focus({preventScroll:!!origin});origin=null}
 prev.onclick=()=>step(-1);next.onclick=()=>step(1);close.onclick=dismiss;
 dlg.oncancel=e=>{e.preventDefault();dismiss()};
 dlg.onclick=e=>{if(e.target===dlg)dismiss()};
 dlg.onkeydown=e=>{if(e.key==='ArrowLeft')step(-1);if(e.key==='ArrowRight')step(1)};
 for(const card of cards){
   const link=card.querySelector('a');if(card.dataset.place==='Gifts')continue;
   link.onclick=e=>{if(e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return;e.preventDefault();origin=link;history.pushState(null,'',link.hash);render()};
 }
 window.addEventListener('hashchange',render);render();
})();