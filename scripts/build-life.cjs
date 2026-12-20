const fs=require('fs'),read=p=>fs.readFileSync(p,'utf8'),json=p=>JSON.parse(read(p)),put=(p,t)=>fs.writeFileSync(p,t),pub='site/data/public/',life=json(pub+'life.json'),pics=json(pub+'tour-photographs.json'),pages=json(pub+'pages.json').pages
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const head=title=>`<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · Albury House</title><link rel="icon" href="data:,"><link rel="stylesheet" href="site/shared.css?v=life-1"><link rel="stylesheet" href="site/life.css"><script defer src="site/content-data.js?v=life-1"></script><script defer src="site/shared.js?v=life-1"></script><script defer src="site/life.js"></script></head><body class="life"><a class="albury-skip" href="#main">Skip to content</a><main id="main">`
const foot=`</main><footer class="albury-footer"><a href="ALBURY_WELCOME.html">Today at Albury</a> &nbsp; / &nbsp; <a href="ALBURY_SEARCH.html">Search the house</a> &nbsp; / &nbsp; <a href="ALBURY_HOUSE_GUIDE.html#staff">Household directory</a></footer></body></html>`
const link=(href,l)=>`<a href="${esc(href)}">${esc(l)} ↗</a>`,fig=x=>`<button type="button" class="enlarge" aria-label="Enlarge ${esc(x.title||x.view)}"><img loading="lazy" alt="${esc(x.visible_details)}" src="${x.path}" width="500" height="328"></button>`
const index=[],add=(title,detail,href,group)=>index.push([title,detail,href,group])
const related={music:['studio','club','library'],club:['cellar','cinema','music'],cellar:['club','entertaining'],garden:['entertaining','neighbourhood'],spa:['runs','garden'],cinema:['club','library'],household:['studio','entertaining'],library:['music','cinema'],studio:['music','entertaining'],entertaining:['cellar','garden','club'],neighbourhood:['runs','garden'],runs:['spa','neighbourhood']}
for(let g of life){
let isCellar=g.id==='cellar',extra=({cellar:'The August 2025 ledger holds roughly 1,900 bottles. About 1,250 are for service and 500 are laid down. The 78 individually scheduled bottles and 72 family bourbons make up the balance. Each reserve lot shares an illustrated portrait. Use the ledger for vintages and formats. The tasting notes suggest pairings. Check availability with Crispin.',music:'The locations beside the LPs are listening suggestions. Ask before handling a first pressing or a private instrument.',cinema:'These are suggestions for the screen. Digital availability and film loans need confirming with the booth.',household:'The pattern below is a guide to the handover. Louise keeps the confirmed rota separately.',spa:'Find the pool robe and towel in the guest register. Ask the team about size and availability.'})[g.id];
let body=head(g.name)+`<div class="crumb"><a href="ALBURY_WELCOME.html">Today at Albury</a><span>/</span>${esc(g.name)}</div><header class="lead"><div><span class="kicker">${esc(g.short)}</span><h1>${esc(g.name)}</h1><p>${esc(g.description)}</p>${link(g.href,g.action)}</div><a href="${g.hero.tour}"><img src="${g.hero.path}" alt="${esc(g.hero.visible_details)}"><span>In the room tour ↗</span></a></header>`
if(['household','garden','cellar','music','cinema','studio','entertaining','spa','club'].includes(g.id))body+='<aside class="date-note" aria-live="polite" data-day="'+g.id+'"></aside>'
if(extra)body+='<p class="extra">'+extra+(g.id==='spa'?' '+link('ALBURY_GUEST_COLLECTION.html#G08','Pool kit'):'')+'</p>'
let groups=[...new Set(g.rooms.map(r=>r.section))]
body+=`<section class="finder"><label>Search this guide<input type="search" id="find" placeholder="${esc('Try '+(g.id==='music'?'Bechstein, jazz or M05':isCellar?'Burgundy, 1982 or C01':g.rooms[0].code+' or a keyword'))}"></label><label>Browse by section<select id="filter"><option value="">All sections</option>${groups.map(x=>'<option>'+esc(x)+'</option>').join('')}</select></label><button id="clear" type="button">Clear</button><span role="status" id="count">${g.rooms.length} entries</span></section>`
for(let section of groups){
let items=g.rooms.filter(x=>x.section===section)
body+='<section class="shelf" data-shelf="'+esc(section)+'"><h2>'+esc(section)+'</h2><div class="shelf-grid">'
for(let item of items){
 let {code,title,description,setting,genre,minutes,tour,map,source_url}=item
 add(title,[code,setting,section,genre,description].filter(Boolean).join(' · '),item.page,g.name)
 body+=`<article tabindex="-1" id="${code}" class="${item.illustration?'plate bottle':item.path?'plate':'row'}">${item.path?fig(item):''}<div class="caption"><div class="kicker"><a href="#${code}" aria-label="Link to ${code}">${code}</a> · ${esc(setting)}${genre?' · '+esc(genre):''}${minutes?' · '+minutes+' min on foot':''}</div><h3>${esc(title)}</h3><p>${esc(description)}</p><div class="paths">${tour?link(tour,'See the room'):''}${source_url?link(source_url,'Visit website'):''}${map?link(map,minutes?'Walking map':'Park map'):''}</div></div></article>`
}
body+='</div></section>'
}
body+='<dialog id="viewer"><form method="dialog"><button>Close ×</button></form><img alt=""><p></p></dialog><nav aria-label="More at Albury" class="more">'+related[g.id].map(id=>{let k=life.find(x=>x.id===id);return link(k.file,k.name)}).join('')+'</nav>'
put(g.file,body+foot)
}
for(let p of pages)add(p.label,'Albury House',p.href,'Pages')
for(let p of pics)add(p.room_name+' · '+p.view,p.floor_name+' · '+p.room_note+' '+p.visible_details,p.tour_url.split('.app/')[1],'Room tour')
for(let p of json(pub+'guest-register.json').rooms)add(p.title,p.code+' · '+p.description+(p.biscuitVarieties?' '+p.biscuitVarieties.join(', '):''),p.page,'Guest register')
for(let p of json(pub+'staff.json').people)add(p.name,p.role+' · '+p.department,'ALBURY_HOUSE_GUIDE.html#staff-'+p.id,'People')
for(let p of json('mcp-data/pantry-items.json').openingItems)add(p.name,p.id+' · '+p.uses,'ALBURY_PANTRY_ITEMS.html#'+p.id,'Pantry')
for(let p of json(pub+'collections.json').collections.find(x=>x.id==='art').rooms)add(p.title,p.artist+' · '+p.description,'ALBURY_ART.html#art/'+(p.viewSlug||p.path?.split('/').pop().split('.')[0]||p.id),'Art')
for(let p of json(pub+'rooms.json').tour.find(g=>g.id==='cedars').rooms)add(p.roomName,p.description,'ALBURY_CEDARS_TOUR.html#/cedars/'+p.roomId,'The Cedars')
for(let p of Object.values(json(pub+'dining-calendar.json').dishes))add(p.name,Object.values(p.versions).join(' · '),'ALBURY_CULINARY_MENU.html#repertoire','Dishes')
for(let p of json('mcp-data/london-events.json'))add(p.title,p.location+' · '+p.start_date+' – '+p.end_date,'ALBURY_LONDON_CALENDAR.html?month='+p.start_date.slice(0,7),'London events')
put(pub+'find.json',JSON.stringify(index))
put('ALBURY_SEARCH.html',head('Find at Albury')+`<div class="crumb"><a href="ALBURY_WELCOME.html">Today at Albury</a></div><h1>Find at Albury</h1><section class="finder"><label>Search the house<input type="search" autocomplete="off" autofocus id="find" placeholder="Try Welmar, Wilde or P01"></label><label>Look in<select id="filter"><option value="">Everywhere</option>${[...new Set(index.map(x=>x[3]))].sort().map(s=>'<option>'+esc(s)+'</option>').join('')}</select></label><button id="clear" type="button">Clear</button><span role="status" id="count"></span></section><section id="results"></section><button id="more" hidden>Show more</button>`+foot)
