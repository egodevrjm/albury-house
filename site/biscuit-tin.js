(() => {
  'use strict';
  const tin=window.ALBURY_CONTENT.hospitality.collections.find(x=>x.id==='gift-biscuit-tin');
  const root=document.getElementById('tin-builder');
  const byId=id=>document.getElementById('tin-'+id);
  const slots=tin.varietyCount;
  const url=new URL(location.href);
  const paired=url.searchParams.get('piece')==='F07';
  const choices=new Map(tin.biscuitChoices.map(b=>[b.id,b]));
  const selected=new Set();
  const mode=()=>root.querySelector('input[name="chooser"]:checked').value;
  const delivery=()=>root.querySelector('input[name="route"]:checked').value;
  const house=root.querySelector('.tin-house');
  const note=byId('note');
  const buttons=new Map();
  const nameList=()=>[...selected].map(id=>choices.get(id).name);
  if(paired){
    const p=document.createElement('p');
    p.className='tin-paired';
    p.textContent='For A quiet evening · F07 · Candle and biscuit tin';
    root.prepend(p);
  }
  for(const b of choices.values()){
    const el=document.createElement('button');
    el.type='button';
    const img=document.createElement('img');
    img.src=b.image;
    img.alt='';
    img.loading='lazy';
    img.width=img.height=440;
    const name=document.createElement('strong');
    name.textContent=b.name;
    const copy=document.createElement('span');
    copy.textContent=b.description;
    const mark=document.createElement('b');
    mark.setAttribute('aria-hidden','true');
    el.append(img,name,copy,mark);
    el.onclick=()=>{
      if(selected.has(b.id))selected.delete(b.id);
      else if(selected.size<slots)selected.add(b.id);
      else return;
      paint();
    };
    buttons.set(b.id,el);
    byId('options').append(el);
  }
  function paint(){
    const delegated=mode()==='bethan', sending=delivery()==='send';
    const full=selected.size===slots;
    for(const [id,el] of buttons){
      const checked=selected.has(id);
      el.setAttribute('aria-pressed',String(checked));
      el.disabled=full&&!checked;
      el.querySelector('b').textContent=checked?'✓':'+';
    }
    byId('pick').hidden=delegated;
    house.hidden=!delegated;
    byId('clear').disabled=!selected.size;
    byId('count').textContent=delegated?'Bethan’s choice · 16 biscuits':full?'4 of 4 chosen · 16 biscuits':selected.size+' of 4 chosen · '+(selected.size*tin.perVariety)+' of 16 biscuits';
    byId('list').textContent=delegated?(sending?'Bethan will choose four to suit the recipient and the journey.':'Four varieties from the day’s baking.'):
      selected.size?nameList().join(' · ')+(full?' — Select one again to swap it.':''):'Pick any four different varieties.';
    byId('check').textContent='Please confirm availability, allergies and dietary needs with the kitchen.'+
      (sending?' The team will check the journey and agree the address with you.':'')+
      (delegated||selected.has('black-cherry-thumbprints')?' The black-cherry filling contains bourbon.':'');
    note.disabled=!delegated&&!full;
  }
  byId('classic').onclick=()=>{selected.clear();tin.houseFour.forEach(id=>selected.add(id));paint()};
  byId('clear').onclick=()=>{selected.clear();paint()};
  root.onchange=paint;
  note.onclick=()=>{
    if(mode()!=='bethan'&&selected.size!==slots)return;
    const dest=new URL('ALBURY_YOUR_STAY.html',location.href);
    dest.searchParams.set('request','gift');
    dest.searchParams.set('piece',paired?'F07':'F10');
    dest.searchParams.set('delivery',delivery());
    dest.searchParams.set('tin',mode()==='bethan'?'bethan':[...selected].join(','));
    dest.hash='service';
    location.assign(window.AlburyStoryDate.link(dest.href));
  };
  root.hidden=false;
  paint();
  window.addEventListener('pageshow',paint);
})();