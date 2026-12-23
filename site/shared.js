window.AlburyStoryDate = (() => {
  const opening = window.ALBURY_CONTENT?.house?.storyDate ?? '2025-08-11';
  const key = 'albury-story-date';
  const datePages = new Set(['ALBURY_VINYL.html','ALBURY_WELCOME.html', 'ALBURY_CULINARY_MENU.html', 'ALBURY_WEEKLY_MENUS.html',
    'ALBURY_WEATHER.html', 'ALBURY_LONDON_CALENDAR.html', 'ALBURY_GUEST_COLLECTION.html', 'ALBURY_YOUR_STAY.html', 'ALBURY_GIFTS.html', 'ALBURY_KITCHEN_LIBRARY.html', 'ALBURY_PANTRY_ITEMS.html', ...window.ALBURY_CONTENT.pages.pages.filter(p=>["music","studio","cellar","spa","club","cinema","library","garden","entertaining","household","neighbourhood","runs","search"].includes(p.id)).map(p=>p.href)]);
  const subscribers = new Set();
  const valid = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) &&
    new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
  const requested = () => new URLSearchParams(location.search).get('date');
  const saved = () => { try { return localStorage.getItem(key); } catch { return null; } };
  let date = opening;

  function use(value) {
    const changed = date !== value;
    date = value;
    try { localStorage.setItem(key, value); } catch { /* Date links work without browser storage. */ }
    if (changed) subscribers.forEach(callback => callback(value));
  }
  if (valid(requested())) use(requested());
  else {
    const stored = saved();
    if (valid(stored)) date = stored;
  }

  return {
    opening, valid,
    get date() { return date; },
    set(value) {
      if (!valid(value)) return false;
      const url = new URL(location.href);
      url.searchParams.set('date', value);
      try { history.replaceState(history.state, '', url); } catch { /* A file URL can still use the selected date. */ }
      use(value);
      return true;
    },
    subscribe(callback) { subscribers.add(callback); },
    fromHistory() { if (valid(requested())) use(requested()); },
    link(href) {
      if (!href || href.startsWith('#')) return href;
      const target = new URL(href, location.href);
      if (target.origin !== location.origin || !datePages.has(target.pathname.split('/').pop()) ||
          target.searchParams.has('date')) return href;
      target.searchParams.set('date', date);
      return target.href;
    },
    label(value = date) {
      return new Date(value + 'T12:00:00Z').toLocaleDateString('en-GB',
        { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
    },
  };
})();

(()=>{
const content=window.ALBURY_CONTENT;
if(!content)throw new Error('Albury content bundle is missing. Run site/build_content.py.');
const storyDate=window.AlburyStoryDate;
const inArchive=location.pathname.startsWith('/alex-around-albury/');
const page=inArchive?'alex-around-albury/':location.pathname.split('/').pop();
const pages=new Map(content.pages.pages.map(item=>[item.id,item]));
const current=[...pages.values()].find(item=>item.href.split('#')[0]===page);
const navigation={...content.navigation};
navigation.life=[...navigation.life.filter(x=>x.href!=='ALBURY_VINYL.html'),{href:'ALBURY_VINYL.html',label:'The vinyl collection'}];
const activeId=navigation.activePageAliases[current?.id]||current?.id;
const house=navigation.house.map(id=>pages.get(id));
const groups=[['stay','Your stay',navigation.stay],['food','Food & Drink',navigation.food],
  ['life','Life at Albury',navigation.life.filter(item=>item.href!==pages.get('garden').href)],['house','The house',house],['garden','The garden'],['london','London',navigation.london]];
const bar=document.createElement('div');bar.className='albury-bar';
const sectionGroup=([kind,name,items])=>kind==='garden'
  ? `<a href="${pages.get('garden').href}"${activeId==='garden'?' aria-current="page"':''}>${name}</a>`
  : `<details class="albury-house-menu" data-nav-group="${kind}"><summary>${name}</summary><div class="albury-house-links">${items.map(item=>`<a href="${item.href}">${item.label}</a>`).join('')}</div></details>`;
bar.innerHTML=`<a class="albury-wordmark" aria-label="Albury home" href="${navigation.wordmark.href}">${navigation.wordmark.label}</a><button class="albury-menu-toggle" aria-expanded="false" aria-controls="albury-global-links">Menu</button><nav id="albury-global-links" class="albury-links" aria-label="Albury site">${groups.map(sectionGroup).join('')}</nav><a class="albury-find" aria-label="Search Albury" title="Search Albury" href="ALBURY_SEARCH.html"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="M15 15L22 22"/></svg></a>
<details class="albury-house-menu albury-story-date"><summary><span>Date</span> <time></time></summary>
<div class="albury-date-panel"><label>Choose a date<input type="date" required></label><button type="button">Reset date</button></div></details>`;
if(inArchive) for(const link of bar.querySelectorAll('a[href]')) {
  link.href = new URL(link.getAttribute('href'),location.origin + '/').href;
}
document.body.prepend(bar);
const toggle=bar.querySelector('.albury-menu-toggle'), globalLinks=bar.querySelector('nav'), menus=[...bar.querySelectorAll('details')];
toggle.onclick=()=>{const open=toggle.getAttribute('aria-expanded')!=='true';toggle.setAttribute('aria-expanded',String(open));globalLinks.classList.toggle('is-open',open);if(!open)menus.forEach(menu=>menu.open=false)};
menus.forEach(menu=>menu.addEventListener('toggle',()=>{if(menu.open)menus.filter(other=>other!==menu).forEach(other=>other.open=false)}));
function collapseMenu(){
  globalLinks.classList.remove('is-open');
  toggle.setAttribute('aria-expanded','false');
}
document.addEventListener('click',event=>{
  menus.forEach(menu=>{if(!menu.contains(event.target))menu.open=false});
  if(!globalLinks.contains(event.target)&&!toggle.contains(event.target))collapseMenu();
});
const dateMenu=bar.querySelector('.albury-story-date');
const dateInput=dateMenu.querySelector('input');
const dateLabel=dateMenu.querySelector('time');
function dateLink(anchor) {
  if (anchor.hasAttribute('download')) return;
  const original=anchor.dataset.storyDateHref ?? anchor.getAttribute('href');
  const destination=storyDate.link(original);
  if (destination!==original) {
    anchor.dataset.storyDateHref=original;
    anchor.href=destination;
  }
}
function showStoryDate() {
  dateInput.value=storyDate.date;
  dateLabel.dateTime=storyDate.date;
  dateLabel.textContent=storyDate.label();
  bar.querySelectorAll('a[href]').forEach(dateLink);
}
dateInput.addEventListener('change',()=>{ if(!storyDate.set(dateInput.value)) showStoryDate(); });
dateMenu.querySelector('button').addEventListener('click',()=>storyDate.set(storyDate.opening));
storyDate.subscribe(showStoryDate);
showStoryDate();
window.addEventListener('popstate',storyDate.fromHistory);
document.addEventListener('click',event=>{
  const anchor=event.target.closest?.('a[href]');
  if(anchor) dateLink(anchor);
},true);

document.addEventListener('keydown',event=>{if(event.key!=='Escape')return;const open=menus.find(menu=>menu.open);if(open){open.open=false;open.querySelector('summary').focus()}else if(toggle.getAttribute('aria-expanded')==='true'){toggle.click();toggle.focus()}});
// Resolve a single primary section even when a shortcut opens a different page.
function currentDestination(){
  if(page==='ALBURY_VINYL.html')return ['life',navigation.life.find(x=>x.href===page)];
  if(activeId==='garden')return ['garden'];
  const hash=location.hash.replace(/^#\/?(?:guide\/|collections\/)?/,'').replace(/^guide-/,'');
  const {stay,food,london}=navigation;
  for(const kind of ['life','food','london']){
    const direct=navigation[kind].find(i=>i.href===page)
    if(direct&&['music','studio','club','cinema','spa','library','garden','entertaining','cellar','neighbourhood','runs'].includes(activeId))return [kind,direct]
  }
  if(activeId==='your-stay')return ['stay',stay.find(i=>i.href===page+'#'+hash)];
  if(activeId==='house-guide'){
    if(/^staff(?:-|$)/.test(hash))return ['stay',stay.find(i=>i.href.endsWith('#staff'))];
    if(hash==='operations')return ['stay',stay.find(i=>i.href.endsWith('#operations'))];
  }
  if(activeId==='guest-collection'||activeId==='gifts')return ['stay',stay.find(i=>i.href===page)];
  if(activeId==='london-calendar'){
    const month=new URLSearchParams(location.search).get('month');
    return ['london',london.find(i=>i.href===page+(month&&month!=='story'?'?month=all':''))];
  }
  if(activeId==='weather')return ['london',london.find(i=>i.href===page)];
  if(activeId==='weekly-menus')return ['food',food.find(i=>i.href===page)];
  if(activeId==='house-collections'){
    if(/^art(?:\/|$)/.test(hash))return ['house',pages.get('art')];
    if(/^(produce|baking)(?:\/|$)/.test(hash))return ['food',food.find(i=>i.href.endsWith(hash.startsWith('produce')?'#pantry':'#baking'))];
    return ['house'];
  }
  if(activeId==='pantry')return ['food',food.find(i=>i.href.endsWith('#pantry'))];
  if(activeId==='kitchen')return ['food',food.find(i=>i.href===page+'#'+(hash==='today'?'menus':hash))];
  if(page==='THE_CEDARS.html')return ['house',pages.get('cedars')];
  if(navigation.house.includes(activeId))return ['house',pages.get(activeId)];
  return [];
}
function updateCurrent(){
  const [kind,entry]=currentDestination();
  for(const menu of globalLinks.querySelectorAll('[data-nav-group]')){
    const active=menu.dataset.navGroup===kind;
    menu.classList.toggle('is-current',active);
    for(const a of menu.querySelectorAll('a')){
      if(active&&entry&&a.href===storyDate.link(new URL(entry.href,inArchive?location.origin+'/':location.href).href))a.setAttribute('aria-current','page');
      else a.removeAttribute('aria-current');
    }
  }
  if(activeId==='welcome')bar.querySelector('.albury-wordmark').setAttribute('aria-current','page');
}
updateCurrent();window.addEventListener('hashchange',updateCurrent);
window.addEventListener('popstate',updateCurrent);
window.addEventListener('albury:calendar-view',updateCurrent);
bar.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{menus.forEach(menu=>menu.open=false);collapseMenu()}));

if(current?.id==='room-tour'||current?.id==='cedars'){document.body.classList.add('with-site-bar');new ResizeObserver(()=>document.body.style.setProperty('--site-bar-height',bar.offsetHeight+'px')).observe(bar)}
})();
