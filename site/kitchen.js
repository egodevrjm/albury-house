(()=>{'use strict';const content=document.querySelector('#kitchen-content');const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const culinary=window.ALBURY_CONTENT?.culinary,staff=window.ALBURY_CONTENT?.staff;if(!culinary||!staff)throw new Error('Albury content is unavailable. Run site/build_content.py.');const peopleById=Object.fromEntries(staff.people.map(person=>[person.id,person]));const rows=items=>'<div class="menu-list">'+items.map(([title,body])=>`<article class="menu-row"><h3>${title}</h3><p>${body}</p></article>`).join('')+'</div>';const mealCards=meals=>'<div class="three">'+meals.map(([title,dishes,row])=>`<article class="panel meal"><h3>${esc(title)}</h3>${AlburyMenus.photo(row,title.toLowerCase())}<dl>${dishes.map(([label,dish])=>`<dt>${esc(label)}</dt><dd>${esc(dish)}</dd>`).join('')}</dl>${AlburyMenus.photo(row.pudding,"pudding",false)}</article>`).join('')+'</div>';
const imageLink=(href,image,alt,title,copy,tone='green')=>`<a class="house-feature ${tone}" href="${href}"><img src="${esc(image)}" alt="${esc(alt)}" loading="lazy" width="1536" height="1024"><div><h3>${title} <span aria-hidden="true">→</span></h3><p>${copy}</p></div></a>`;
const related=()=>`<section class="dining-related"><p class="house-eyebrow">Make yourself at home</p><h2>Something else in mind?</h2><p><a href="ALBURY_GUEST_COLLECTION.html#breakfast">Breakfast in Wodehouse</a> · <a href="ALBURY_GUEST_COLLECTION.html#garden">Cordials on the terrace</a></p><div class="house-feature-grid">${imageLink('#available',culinary.media['warm-toastie'].image,'Mushroom and Comté toastie','Between meals','A warm plate, a sweet bite or something for later.','ochre')}${imageLink('#drinks',culinary.cordialServes[0].alcoholFreeImage,'Ginger and lemongrass house serve','From the bar','House cordials, cocktails and a well-chosen glass.','green')}${imageLink('ALBURY_YOUR_STAY.html','images/albury/guest-collection/desk.webp','A note from Alex in Hendrix','Guests & gifts','A thoughtful welcome, or something for the journey.','blue')}</div></section>`;
const dayControls = () => `<div class="table-date-controls">
        <button type="button" data-menu-shift="-1" aria-label="Previous day" ${AlburyMenus.canShift(-1)?'':'disabled'}>←</button>
        <label>Choose a date <input type="date" id="menu-date" value="${AlburyMenus.date}" ${AlburyMenus.dateLimits()} required></label>
        <button type="button" data-menu-shift="1" aria-label="Next day" ${AlburyMenus.canShift(1)?'':'disabled'}>→</button>
      </div>`;

function today(){
  const dated=AlburyMenus.forDate(AlburyMenus.date,AlburyMenus.specialId);
  const date=AlburyMenus.date;
  const weekday=AlburyMenus.days[dated.day];
  const special=AlburyMenus.specials.find(item=>item.id===AlburyMenus.specialId);
  return `<section aria-labelledby="today-title">
    <div class="table-date-heading">
      <div><h2 id="today-title">${weekday} at the table</h2>
      <p>${AlburyMenus.label()}${dated.lead?' · '+esc(dated.lead)+' leads the kitchen':''}</p></div>
      ${dayControls()}
    </div>
    <div class="table-options">
      <a href="ALBURY_WEEKLY_MENUS.html?date=${date}${special?'&amp;special_menu_id='+encodeURIComponent(special.id):''}">See the whole week →</a>
      <details class="occasion-picker" ${special?'open':''}><summary>Choose an occasion menu</summary>
      ${AlburyMenus.specialPicker()}${special?`<p>${esc(special.notes)}</p>`:''}</details>
      <button type="button" id="menu-reset">Reset date</button>
    </div>
    <div class="day-menu">${!dated.covered?'<p>No daily menu is available for this date. '+AlburyMenus.coverageNote()+'</p>':''}${mealCards(AlburyMenus.dishesFor(dated))}</div>
    ${AlburyMenus.extras(dated)}
    <p><a href="#repertoire">Browse all house dishes →</a></p>
    ${related()}
  </section>`;
}

function betweenMeals() {
  const dated = AlburyMenus.forDate();
  return `<section aria-labelledby="between-meals-title">
    <div class="table-date-heading">
      <div><h2 id="between-meals-title">Between meals</h2><p>${esc(AlburyMenus.label())}${dated.lead ? ' · ' + esc(dated.lead) + ' leads the kitchen' : ''}</p></div>
      ${dayControls()}
    </div>
    <section class="today-snacks" aria-labelledby="today-snacks-title">
      <h3 id="today-snacks-title">Snacks for the day</h3>
      ${dated.covered ? AlburyMenus.snacks(dated) : `<p>${AlburyMenus.coverageNote()}</p>`}
    </section>
    <section aria-labelledby="usual-choices-title" class="standing-food">
      <h3 id="usual-choices-title">What the kitchen can put together</h3>
      <p class="intro">Tell the team roughly when you want to eat and how many people are hungry. These are the usual choices when ingredients and the rota allow.</p>
      ${AlburyMedia.available()}
    </section>
    ${AlburyMedia.signatureBakes()}
    <p><a href="ALBURY_CULINARY_MENU.html#baking">Explore Bethan’s baking →</a> · <a href="ALBURY_YOUR_STAY.html#service">Prepare a note for the team →</a></p>
  </section>`;
}


function foodOverview(){
 const day=AlburyMenus.forDate(AlburyMenus.date,AlburyMenus.specialId);
 const special=AlburyMenus.specials.find(x=>x.id===AlburyMenus.specialId)
 const feature=day.rows.find(r=>r.meal==='Dinner'&&r.image)||day.rows.find(r=>r.image);
 const photo=feature?feature.image:'images/albury/tour-20261219/raised-ground/133.webp';
 const caption=feature?feature.meal+' · '+feature.imageAlt+' · Late-summer plating':'The breakfast table overlooking the garden';
 const lead=staff.people.find(p=>p.name===day.lead);
 return `<section class="book-hero food-lead"><div><p class="folio">${AlburyMenus.days[day.day]} &nbsp; / &nbsp; ${AlburyMenus.label()}</p><h1>Food &amp; Drink</h1>
 ${day.lead?`<p class="lead">${lead?`<a href="ALBURY_HOUSE_GUIDE.html#staff-${lead.id}">${esc(day.lead)}</a>`:esc(day.lead)} leads the kitchen today.</p>`:''}
 ${special?`<p>Occasion preview · ${esc(special.name)}. <a href="#today">Change the menu</a></p>`:''}
 ${!day.covered?`<p>No daily menu is available for this date. ${AlburyMenus.coverageNote()}</p>`:''}
 <dl class="at-table">${day.rows.map(r=>`<div><dt>${esc(r.meal)}</dt><dd>${esc(r.main)}${r.dessert?'<br>'+esc(r.dessert):''}</dd></div>`).join('')}</dl>
 <div class="inline-paths"><a href="#today">Full menu &amp; options ↗</a><a href="${weekLink()}">View the week ↗</a></div></div>
 <figure><a href="${photo}"><img src="${photo}" alt="${esc(feature?.imageAlt||caption)}" fetchpriority="high"></a><figcaption>${esc(caption)}</figcaption></figure></section>
 <section class="book-part"><div class="book-cols">
 <div><h3>Between meals</h3><p>Find today’s snacks, something after a swim or a late supper.</p><a href="#available">What can I have? ↗</a></div>
 <div><h3>Drinks &amp; bar</h3><p>Choose a house cordial, see how it’s served with or without alcohol, or browse the cellar.</p><a href="#drinks">Find a drink ↗</a></div>
 <div><h3>Friends coming over?</h3><p>Tell Crispin who’s coming and when. Discuss allergies and dietary needs with the team directly.</p><a href="ALBURY_YOUR_STAY.html?request=dinner#service">Prepare a note ↗</a></div></div></section>
 <section class="book-part"><h2>From the kitchen</h2><div class="house-links">
 <a href="#repertoire">Look up a house dish <span>↗</span></a>
 <a href="#pantry">Pantry, bread and baking <span>↗</span></a>
 <a href="ALBURY_KITCHEN_LIBRARY.html">Kitchen notes and sample menus <span>↗</span></a>
 <a href="#team">Meet the kitchen and service team <span>↗</span></a>
 <a href="ALBURY_GIFTS.html#hampers">Choose a hamper <span>↗</span></a></div></section>`;
}
function weekLink(){return 'ALBURY_WEEKLY_MENUS.html?date='+AlburyMenus.date+(AlburyMenus.specialId?'&amp;special_menu_id='+encodeURIComponent(AlburyMenus.specialId):'')}
function pantryDestinations(){
 const items=window.ALBURY_FOOD_CATALOGUE.pantry;
 const number=items.filter(p=>/^P\d+$/.test(p.id)).length,season=items.filter(p=>p.season).length;
 return `<section><p class="folio">Rafael Bellocq &amp; Bethan Pritchard</p><h2>The pantry</h2>
 <div class="book-pair"><figure><a href="ALBURY_PANTRY_ITEMS.html"><img src="images/albury-produce/opening-range/01-breakfast-preserves.webp" alt="Seville marmalade, strawberry and vanilla confiture and raspberry confiture"></a><figcaption>Three preserves for the breakfast table</figcaption></figure>
 <div><h3>The house pantry</h3><p>The register contains ${number} numbered preparations and ${season} seasonal recipes. Check with the kitchen for what’s ready today.</p>
 <div class="house-links"><a href="ALBURY_PANTRY_ITEMS.html">Search all the jars and bottles <span>↗</span></a><a href="ALBURY_HOUSE_COLLECTIONS.html#produce/group-photographs">See the collections <span>↗</span></a><a href="ALBURY_GIFTS.html#hampers">Choose four jars for a hamper <span>↗</span></a><a href="#drinks">Cordials and drinks <span>↗</span></a></div></div></div>
 <p><a href="#baking">From Bethan’s oven · bread, biscuits and cakes →</a></p></section>`
}
function baking(){
 return `<section><p class="folio">Bethan Pritchard</p><h2>Bethan’s baking</h2>
 ${AlburyMedia.baking()}${AlburyMedia.signatureBakes()}
 <p><a href="#pantry">Preserves from the pantry →</a> &nbsp; <a href="ALBURY_GIFTS.html">Send a biscuit tin →</a></p></section>`
}
function team(){
 const ids=[...new Set([...culinary.featuredTeam,...culinary.serviceRoster])];
 return `<section><h2>Kitchen and house service</h2><p class="intro">Rafael runs the kitchen and Crispin looks after the table and drinks. Bethan leads pastry and preserving. Select a name for details, or ask the household who’s on duty.</p>
 <div class="host-grid">${ids.map(id=>peopleById[id]).filter(Boolean).map(p=>`<a class="host" href="ALBURY_HOUSE_GUIDE.html#staff-${p.id}"><img src="${esc(p.image)}" alt="${esc(p.imageAlt||p.name)}" loading="lazy"><div><strong>${esc(p.name)}</strong><span>${esc(p.role)}</span></div></a>`).join('')}</div>
 <p><a href="ALBURY_HOUSE_GUIDE.html#staff">Full household directory ↗</a> &nbsp; <a href="ALBURY_HOUSE_AT_WORK.html">The house at work ↗</a></p></section>`
}
const sections={food:foodOverview,today,menus:today,repertoire:()=>AlburyMenus.repertoire(),pantry:pantryDestinations,baking,available:betweenMeals,drinks:()=>AlburyDrinks.render()+'<p class="food-reference-links"><a href="ALBURY_HOUSE_TOUR.html#/upper-basement/bar-games-room">See the Club Alex bar ↗</a></p>',team}
const oldRoutes={hospitality:'ALBURY_YOUR_STAY.html#room','guest-hospitality':'ALBURY_YOUR_STAY.html#room',service:'ALBURY_YOUR_STAY.html#service','summer-party-gift-pack':'ALBURY_KITCHEN_LIBRARY.html#summer-party-gift-pack','pantry-gallery':'ALBURY_PANTRY_ITEMS.html','culinary-programme':'ALBURY_KITCHEN_LIBRARY.html#pantry-gallery'}
function render(){
 const key=location.hash.slice(1)||'food';
 const jump=Object.hasOwn(oldRoutes,key)?oldRoutes[key]:/^(menu-|programme-|hospitality-)/.test(key)?'ALBURY_KITCHEN_LIBRARY.html#'+key:'';
 if(jump){location.replace(window.AlburyStoryDate?.link(jump)||jump);return}
 const id=Object.hasOwn(sections,key)?key:'food';
 content.dataset.section=id;
 content.innerHTML=sections[id]();
 document.querySelectorAll('.kitchen-tabs a').forEach(a=>a.setAttribute('aria-current',a.hash==='#'+(id==='menus'?'today':id)?'page':'false'));
 document.title=({food:'Food & Drink',menus:'Today’s menu',today:'Today’s menu',repertoire:'House dishes',pantry:'The pantry',baking:'Bethan’s baking',available:'Between meals',drinks:'Drinks & bar',team:'Kitchen and service team'}[id])+' — Albury';
 AlburyMenus.bind(render);
 if(id==='drinks')AlburyDrinks.bind();
}
window.addEventListener('hashchange',()=>{if(location.hash!=='#kitchen-content'){render();window.scrollTo(0,0)}});
AlburyMenus.ready.then(render).catch(()=>{content.innerHTML='<p>The daily menu is unavailable. <a href="ALBURY_KITCHEN_LIBRARY.html">See kitchen notes</a> or <a href="ALBURY_YOUR_STAY.html#help">find the team</a>.</p>'});
})();