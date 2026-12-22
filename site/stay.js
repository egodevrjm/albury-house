(()=>{
'use strict';
const form=document.getElementById('service-form');
const kind=form.elements.kind, result=document.getElementById('brief-result'), output=document.getElementById('brief-output'), status=document.getElementById('copy-status');
const panel=document.getElementById('suite-panel'), suite=document.getElementById('suite-name');
const controls=Array.from(panel.querySelectorAll('input,select')).filter(el=>el!==suite);
const defaults=Object.fromEntries(controls.map(el=>[el.id,el.value]));
const rooms=new Map();
function readSetting(key){
 try{return sessionStorage.getItem('albury.tablet.'+key)}catch{return null}
}
function saveSetting(key,value){
 try{sessionStorage.setItem('albury.tablet.'+key,value)}catch{/* The current page still works without storage. */}
}
function applySettings(values){
 for(const el of controls){
  el.value=values?.[el.id]??defaults[el.id];
  if(!el.value)el.value=defaults[el.id];
 }
}
function saveRoom(){
 const state=Object.fromEntries(controls.map(el=>[el.id,el.value]));
 rooms.set(suite.value,state);
 saveSetting(suite.value,JSON.stringify(state));
 saveSetting('suite',suite.value);
 for(const out of panel.querySelectorAll('output')){
  const key=out.getAttribute('for');
  out.value=state[key]+(key==='heat'?' °C':'%');
 }
 document.getElementById('volume').disabled=state.music==='Off';
 document.getElementById('suite-status').textContent=suite.value+' · '+state.heat+' °C · '+(state.lights==='0'?'Lights off':'Lights '+state.lights+'%')+' · '+(state.music==='Off'?'Music off':state.music+' at '+state.volume+'%');
}
function loadRoom(){
 let values=rooms.get(suite.value);
 if(!values){try{values=JSON.parse(readSetting(suite.value))}catch{/* Use defaults. */}}
 applySettings(values);
 saveRoom();
}
const wanted=new URLSearchParams(location.search).get('suite')||readSetting('suite');
if(Array.from(suite.options).some(o=>o.value===wanted))suite.value=wanted;
loadRoom();
suite.onchange=()=>{
 loadRoom();
 if(Array.from(suite.options).some(o=>form.elements.where.value===o.value+' · '+o.parentElement.label))useSuite();
 const url=new URL(location.href);
 url.searchParams.set('suite',suite.value);
 history.replaceState(null,'',url);
};
for(const el of controls)el.addEventListener(el.tagName==='INPUT'?'input':'change',saveRoom);
document.getElementById('sleep').onclick=()=>{
 applySettings({...rooms.get(suite.value),lights:'0',music:'Off',curtains:'Closed',blinds:'Lowered'});
 saveRoom();
};
document.getElementById('restore').onclick=()=>{applySettings(defaults);saveRoom()};
panel.disabled=false;
const send=document.getElementById('send-brief'),reply=document.getElementById('request-status');
const teams={order:'Kitchen & front of house',breakfast:'Kitchen',laundry:'Laundry',film:'Cinema team',spa:'Albury Spa',car:'Transport',dinner:'Front of house',late:'Night team',journey:'Kitchen',studio:'Studio team',drinks:'Front of house',room:'Housekeeping',gift:'Front of house'};
function useSuite(){
 form.elements.where.value=suite.value+' · '+suite.selectedOptions[0].parentElement.label;
 clearNote();
}
document.getElementById('use-suite').onclick=useSuite;
const hints={order:'Tell the kitchen what you would like to eat or drink.',breakfast:'Let the kitchen know what you would like and when to bring it.',laundry:'Tell the laundry team what to collect or press and when you need it back.',film:'Tell the team the film, preferred start time, format and any subtitle needs. Confirm the copy and the booth.',spa:'Ask about the practitioner, time, kit and changing arrangements.',car:'Tell Kit the departure time, passenger count and luggage. Confirm your destination directly.',dinner:'Speak to Crispin about the table and the kitchen about the menu.',late:'Give the night team your expected return time.',journey:'Tell the kitchen when you’re leaving and how long you’ll be travelling.',studio:'Agree a break time with Owen or Hannah. The kitchen serves the food in the Rec Room.',drinks:'Start with Crispin. Louise can help with larger gatherings.',room:'Ask the housekeeping team about your room.',gift:'Crispin coordinates gifts with Rafael and Bethan.'};
function clearNote(){send.hidden=false;reply.textContent='';result.hidden=true;output.textContent='';status.textContent=''}
function select(value){
 if(Object.hasOwn(hints,value))kind.value=value;
 const needsDetails=['order','laundry','room'].includes(kind.value);
 form.elements.notes.required=needsDetails;
 document.getElementById('details-label').textContent=needsDetails?'What would you like? (required)':'Anything else? (optional)';
 document.getElementById('recipient').textContent=hints[kind.value];clearNote();
}
select(new URLSearchParams(location.search).get('request'));
const screening=new URLSearchParams(location.search).get('film');
if(kind.value==='film' && screening && !form.elements.notes.value){
 form.elements.notes.value=screening.slice(0,160)+'\nOriginal soundtrack. Please confirm format and available subtitles.';
}
const gifts={"F01":"The dressing gown case","F02":"A print from Alex","F03":"The Club Alex games case","F04":"The writing case","F05":"Breakfast the next morning","F06":"Two drinks on the terrace","F07":"A quiet evening","F08":"The sweet hamper","F09":"The savoury hamper","F10":"Bethan’s biscuit tin","F11":"The early train","F12":"The kitchen basket","F13":"The coaster box","F14":"The first page"};
const piece=new URLSearchParams(location.search).get('piece');
if(kind.value==='gift' && Object.hasOwn(gifts,piece)){
 const params=new URLSearchParams(location.search);
 let note=gifts[piece]+' ('+piece+')';
 if((piece==='F10'||piece==='F07')&&params.has('tin')){
   const tin=window.ALBURY_CONTENT.hospitality.collections.find(x=>x.id==='gift-biscuit-tin');
   const choice=params.get('tin'), ids=choice.split(','), picks=ids.map(id=>tin.biscuitChoices.find(b=>b.id===id));
   const sent=params.get('delivery')==='send';
   const valid=ids.length===tin.varietyCount && new Set(ids).size===tin.varietyCount && picks.every(Boolean);
   if(valid||choice==='bethan'){
     form.elements.count.value=1;
     form.elements.notes.rows=7;
     note+='\n'+(sent?'Please arrange to send this gift. Confirm the destination and journey with me.':'I’ll collect the gift at Albury.');
     note+='\nOne tin of 16 biscuits, four each of four varieties.';
     note+=valid?'\n'+picks.map(b=>'4 × '+b.name).join('\n'):'\nPlease ask Bethan to choose the four varieties'+(sent?' to suit the recipient and the journey.':'.');
     if(valid&&ids.includes('black-cherry-thumbprints'))note+='\nThe black-cherry filling contains bourbon.';
     note+='\nPlease confirm the baking and any dietary requirements before packing.';
     form.elements.where.placeholder=sent?'Agree the destination with Crispin':'Collection point';
     form.elements.when.placeholder=sent?'When should it arrive?':'Collection date and time';
     if(sent)form.elements.where.value='Please confirm the address with me directly';
   }
 }
 form.elements.notes.value=note;
}
document.querySelectorAll('[data-request]').forEach(a=>a.addEventListener('click',e=>{
 if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();select(a.dataset.request);if(a.closest('#tablet'))useSuite();
 const url=new URL(location.href);url.hash='service';url.searchParams.set('request',kind.value);
 history.pushState(null,'',url);document.getElementById('service').scrollIntoView();kind.focus({preventScroll:true});
}));
window.addEventListener('popstate',()=>select(new URLSearchParams(location.search).get('request')));
kind.onchange=()=>select(kind.value);
form.oninput=clearNote;
form.onreset=()=>{clearNote();setTimeout(()=>select(kind.value),0)};
form.onsubmit=e=>{
 e.preventDefault();const vals=new FormData(form);
 for(const key of (form.elements.notes.required?['where','when','notes']:['where','when']))if(!vals.get(key).trim()){form.elements[key].focus();return}
 clearNote();output.textContent=['ALBURY HOUSE',teams[kind.value],kind.selectedOptions[0].textContent,'People: '+vals.get('count'),'When: '+vals.get('when').trim(),'Where: '+vals.get('where').trim(),vals.get('notes').trim(),'Please confirm with the team.'].filter(Boolean).join('\n');
 status.textContent='';result.hidden=false;result.scrollIntoView({block:'nearest'});
};
send.onclick=()=>{
 if(result.hidden||send.hidden)return;
 send.hidden=true;
 reply.textContent=teams[kind.value]+' · Request received. We’ll confirm the details with you shortly.';
};
document.getElementById('copy-brief').onclick=async()=>{
 try{await navigator.clipboard.writeText(output.textContent);status.textContent='Note copied.'}
 catch{const range=document.createRange();range.selectNodeContents(output);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='The text is selected. Use Copy to copy your note.'}
};
form.querySelector('fieldset').disabled=false;
})();