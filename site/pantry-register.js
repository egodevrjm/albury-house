// Food & Drink and the old pantry bookmarks share a single catalogue.
window.AlburyShelves = (() => {
  'use strict';
  const esc = AlburyCSV.esc;
  const menu = 'ALBURY_CULINARY_MENU.html';
  const register = 'ALBURY_PANTRY_ITEMS.html';
  const fold = value => String(value).normalize('NFKD').replace(/[\u0300-\u036f’']/g,'').replace(/[-–]/g,' ').toLowerCase();
  let catalogue = window.ALBURY_FOOD_CATALOGUE;
  let refresh;
  const groups = food => food.collections.find(c => c.id === 'produce').rooms;
  const photos = food => groups(food).filter(c => c.foodSection === 'Group photographs');
  const bakes = food => food.collections.find(c => c.id === 'baking').rooms;
  const labels = {
    'bethan-bread': ['Bread for the house', 'Sourdough and seeded loaves for the breakfast table, and focaccia to tear and share at lunch.'],
    'bethan-morning-pastries': ['Morning pastries', 'Croissants, pains au chocolat and brioche. Try a slice of brioche with Bethan’s lemon and verbena curd.'],
    'bethan-afternoon-baking': ['Lemon cake & small bakes', 'A glazed lemon loaf to cut at the table, with madeleines and financiers for tea.'],
    'butter-shortbread': ['Butter shortbread', 'A regular in the guest lounge, alongside the dark chocolate sablés.'],
    'chocolate-sables': ['Dark chocolate and sea-salt sablés', 'The other staple of the tin. Try one with a short black coffee.'],
    'brown-butter-oat': ['Brown-butter oat biscuits', 'Crisp at the edges, with a nutty note from the browned butter.'],
    'black-cherry-thumbprints': ['Black-cherry thumbprints', 'Bethan fills the centres with the house bourbon and black cherry confiture.'],
    p19: ['Seeded rye crackers', 'For cheese, pâté and a spoonful of confit d’oignons.'],
    p20: ['Parmesan and black-pepper sablés', 'A savoury biscuit to have with a drink at the bar.']
  };
  function bakingSections(food){
    const lines = [
      ['Morning', 'Bread & pastries', ['Bread','Morning pastries']],
      ['Biscuits', 'In the guest lounge', ['Biscuits']],
      ['Tea', 'Afternoon tea', ['Cakes & small bakes']],
      ['Savoury', 'With drinks', ['Savoury baking']]
    ];
    return lines.map(([key,title,types]) => ({key,title,items:bakes(food).filter(x=>types.includes(x.foodSection)).map(x=>{
      const [name,copy]=labels[x.viewSlug] || [x.title,x.description];
      const pair={'bethan-bread':'P01','bethan-morning-pastries':'P07','black-cherry-thumbprints':'P05',p19:'P13'}[x.viewSlug];
      const product=food.pantry.find(p=>p.id===pair);
      return {name,copy,path:x.path,slug:x.viewSlug,note:x.foodLabel,links:product?[product]:x.productLinks};
    })})).filter(g=>g.items.length);
  }
  function pantrySections(food){
    const shelves=new Map();
    const productMap=new Map(food.pantry.map(p=>[p.id,p]));
    for(const card of groups(food)){
      if(card.foodSection==='Group photographs')continue;
      const item=productMap.get(card.productLinks?.[0]?.id);
      if(!item)continue;
      const key=card.foodSection;
      if(!shelves.has(key))shelves.set(key,{key,title:key,items:[]});
      shelves.get(key).items.push({id:item.id,name:item.name,note:card.foodLabel,
        path:item.image||card.path||(item.id==='P47'?'images/albury-produce/individual/p47.webp':''),
        copy:item.description||item.uses||item.openingAvailability,words:[item.category,item.uses,item.season],slug:card.viewSlug});
    }
    return [...shelves.values()];
  }
  function mount(root,kind){
    const baking=kind==='baking';
    const standalone=root.id==='pantry-register';
    const route=standalone?menu:'';
    const title=baking?'Bethan’s <em>baking</em>':'The <em>pantry</em>';
    const intro=baking?'Bethan Pritchard bakes for the whole house, from the first loaves at breakfast to the last biscuit in the guest lounge.':'The kitchen puts up summer fruit for the breakfast table, pickles shallots in thyme and tarragon, and makes cordials for the bar.';
    const hint=baking?'Ask what’s just come out of the oven.':'Ask the kitchen which batches are ready.';
    const hero=baking?{path:'images/albury-culinary/sweet-baking.webp',title:'Shortbread, chocolate sablés and brownies with raspberries and ice cream'}:photos(catalogue)[0];
    const wrap=document.createElement('div');
    wrap.className='larder '+kind;
    root.replaceChildren(wrap);
    wrap.innerHTML=`
      <nav aria-label="Albury kitchen" class="larder-nav">
        <a href="${route}#food"><span aria-hidden="true">← </span>Food &amp; Drink</a>
        <a href="${route}#pantry" ${!baking?'aria-current="page"':''}>The pantry</a>
        <a href="${route}#baking" ${baking?'aria-current="page"':''}>Bethan’s baking</a>
      </nav>
      <header class="larder-lead">
        <div><p class="larder-kicker">Albury House &nbsp; / &nbsp; The kitchen</p>
          <h1>${title}</h1><p>${intro}</p><p class="larder-hint">${hint}</p></div>
        <img fetchpriority="high" src="${esc(hero.path)}" alt="${esc(hero.title)}">
      </header>
      <div class="larder-tools">
        ${baking?'<div class="larder-options" role="group" aria-label="Choose bakes"></div>':
          `<label class="larder-search"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <input aria-label="Find a preparation" type="search" placeholder="Search by name, use or number"></label>
          <select aria-label="Pantry shelf"></select>
          <div class="larder-options" role="group" aria-label="Photographs"><button data-mode="single" aria-pressed="true">Individual</button><button data-mode="group" aria-pressed="false">Groups</button></div>`}
        <span role="status"></span>
      </div>
      <div class="larder-body"></div>
      <aside class="larder-gift">
        <img loading="lazy" alt="" src="images/albury-gifts/${baking?'albury-bethan-biscuit-tin':'albury-four-jar-sweet-hamper'}.webp">
        <div><p class="larder-kicker">Gifts from Albury</p>
        <h2>${baking?'Bethan’s biscuit tin':'A four-jar hamper'}</h2>
        <a href="ALBURY_GIFTS.html#${baking?'biscuits':'hampers'}">${baking?'Choose four from Bethan’s baking':'Choose a hamper'} →</a></div>
      </aside>
      <dialog aria-labelledby="larder-name" class="larder-dialog">
        <form method="dialog"><button aria-label="Close" class="larder-close">×</button></form>
        <div class="larder-detail"></div>
        <div class="larder-pager"><button aria-label="Previous photograph">←</button><span aria-live="polite"></span><button aria-label="Next photograph">→</button></div>
      </dialog>`;
    const $=s=>wrap.querySelector(s);
    const input=$('input'), select=$('select'), status=$('[role=status]'), list=$('.larder-body');
    const options=$('.larder-options'), dialog=$('dialog');
    let sections=[],visible=[],index=0,mode='single',choice='';
    function detail(n){
      if(!visible.length)return;
      index=(n+visible.length)%visible.length;
      const x=visible[index];
      const links=(x.links||[]).map(p=>`<a href="${register}#${encodeURIComponent(p.id)}">${esc(p.name)} ↗</a>`).join('');
      $('.larder-detail').innerHTML=`
        ${x.path?`<a href="${esc(x.path)}" aria-label="Open full photograph in a new tab" target="_blank" rel="noopener"><img src="${esc(x.path)}" alt="${esc(x.name)}"></a>`:''}
        <div><p class="larder-kicker">${esc(x.note||x.shelf)}</p><h2 id="larder-name">${esc(x.name)}</h2>
        ${x.copy?`<p>${esc(x.copy)}</p>`:''}
        ${links?`<div class="larder-pairs">${links}</div>`:''}
        ${x.shelf==='Cordials'?`<a href="${route}#drinks">At the bar →</a>`:''}</div>`;
      $('.larder-pager span').textContent=(index+1)+' / '+visible.length;
      wrap.querySelectorAll('.larder-pager button').forEach(b=>b.disabled=visible.length<2);
      if(!dialog.open)dialog.showModal();
      dialog.scrollTop=0;
    }
    $('.larder-pager button').onclick=()=>detail(index-1);
    $('.larder-pager button:last-child').onclick=()=>detail(index+1);
    dialog.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();detail(index+(e.key==='ArrowLeft'?-1:1))}};
    dialog.onclick=e=>{if(e.target===dialog||e.target.closest('.larder-pairs a'))dialog.close()};
    list.onclick=e=>{
      const button=e.target.closest('[data-card]');
      if(button)detail(Number(button.dataset.card));
      else if(e.target.closest('[data-clear]')){input.value='';select.value='';draw();input.focus()}
    };
    function draw(){
      const terms=fold(input?.value||'').trim().split(/\s+/);
      visible=[];
      const grouped=mode==='group';
      const active=select?.value||choice;
      const data=grouped?[{title:'From the shelves',items:photos(catalogue).map(x=>({
        name:x.title,path:x.path,links:x.productLinks,words:x.productLinks.flatMap(p=>[p.name,p.id]),slug:x.viewSlug
      }))}]:sections;
      list.innerHTML=data.map((section,i)=>{
        if(active&&!grouped&&section.key!==active)return '';
        const matches=section.items.filter(x=>{
          if(grouped&&active&&!x.links.some(p=>sections.find(s=>s.key===active)?.items.some(item=>item.id===p.id)))return false;
          const text=fold([x.id,x.name,x.note,x.copy,section.title,...(x.words||[])].join(' '));
          return terms.every(t=>text.includes(t));
        });
        if(!matches.length)return '';
        const size=grouped?'sets':baking&&['Morning','Savoury'].includes(section.key)?'pair':'four';
        const cards=matches.map(x=>{
          const n=visible.push({...x,shelf:section.title})-1;
          return `<article ${x.id?'id="'+esc(x.id)+'"':''}>
            <button type="button" data-card="${n}" aria-haspopup="dialog">
              <span class="larder-print">${x.path?`<img src="${esc(x.path)}" alt="" loading="lazy" decoding="async">`:''}<span aria-hidden="true">+</span></span>
              ${x.note&&!baking?`<small>${esc(x.note)}</small>`:''}
              <span class="larder-name">${esc(x.name)}</span>
            </button>${baking?`<p>${esc(x.copy)}</p>`:''}</article>`;
        }).join('');
        const sub=section.key==='Biscuits'?'Shortbread and chocolate sablés are the regulars. Bethan also bakes oat biscuits and black-cherry thumbprints. For a gift, choose four varieties from her wider selection.':'';
        return `<section id="${baking?'bake':'pantry'}-category-${i+1}">
          <h2>${esc(section.title)}</h2>${sub?`<p>${sub} <a href="ALBURY_GIFTS.html#biscuits">Fill a tin →</a></p>`:''}
          <div class="larder-grid ${size}">${cards}</div></section>`;
      }).join('');
      status.textContent=baking?'':visible.length+' '+(grouped?(visible.length===1?'group':'groups'):(visible.length===1?'item':'items'));
      if(!visible.length)list.innerHTML='<div class="larder-empty"><h2>No matches on this shelf</h2><button data-clear>Show everything</button></div>';
    }
    function choose(value){
      if(baking)choice=value;else mode=value;
      options.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===value)));
      draw();
    }
    function fill(){
      sections=baking?bakingSections(catalogue):pantrySections(catalogue);
      if(baking){
        options.innerHTML=[{key:'',title:'All bakes'},...sections].map(g=>`<button data-mode="${esc(g.key)}" aria-pressed="${choice===g.key}">${esc(g.key||g.title)}</button>`).join('');
      }else{
        const old=select.value;
        select.innerHTML='<option value="">All shelves</option>'+sections.map(g=>`<option>${esc(g.key)}</option>`).join('');
        if(sections.some(g=>g.key===old))select.value=old;
      }
      draw();
    }
    options.onclick=e=>{const button=e.target.closest('button');if(button)choose(button.dataset.mode)};
    if(input){input.oninput=draw;select.onchange=draw}
    fill();
    function anchor(){
      if(!standalone)return;
      let id=location.hash.slice(1);
      if(id==='group-photographs'){input.value='';select.value='';choose('group');return}
      if(!id){choose('single');return}
      if(dialog.open)dialog.close();
      input.value='';select.value='';choose('single');
      if(id==='opening-items')id='P01';
      if(id==='seasonal-recipes')id=catalogue.pantry.find(p=>p.season)?.id;
      const node=document.getElementById(id);
      node?.scrollIntoView({block:'center',behavior:'instant'});
      const button=node?.querySelector('article[id] > button');
      if(button&&node.tagName==='ARTICLE')button.focus({preventScroll:true});
    }
    if(standalone){anchor();window.addEventListener('hashchange',anchor)}
    // Start with the bundled photographs so the kitchen is usable offline.
    refresh??=fetch('/api/room-catalogue?food=1',{signal:AbortSignal.timeout(4500)})
      .then(r=>r.ok?r.json():null).then(r=>r?.food).catch(()=>null);
    refresh.then(food=>{
      if(!food||!wrap.isConnected||food===catalogue)return;
      const changed=JSON.stringify(food.collections)!==JSON.stringify(catalogue.collections)||JSON.stringify(food.pantry)!==JSON.stringify(catalogue.pantry);
      catalogue=food;
      if(!changed)return;
      const update=()=>{
        const current=list.querySelector('button:focus')?.dataset.card;
        fill();
        if(current!==undefined)list.querySelector('[data-card="'+current+'"]')?.focus({preventScroll:true});
      };
      if(dialog.open)dialog.addEventListener('close',update,{once:true});else update();
    });
  }
  return {mount};
})();
const pantryRoot=document.getElementById('pantry-register');
if(pantryRoot)window.AlburyShelves.mount(pantryRoot,'pantry');
