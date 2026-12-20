(()=>{
'use strict';
const form=document.getElementById('service-form');
const kind=form.elements.kind, result=document.getElementById('brief-result'), output=document.getElementById('brief-output'), status=document.getElementById('copy-status');
const hints={film:'Tell the team the film, preferred start time, format and any subtitle needs. Confirm the copy and the booth.',spa:'Ask about the practitioner, time, kit and changing arrangements.',car:'Tell Kit the departure time, passenger count and luggage. Confirm your destination directly.',dinner:'Speak to Crispin about the table and the kitchen about the menu.',late:'Give the night team your expected return time.',journey:'Tell the kitchen when you’re leaving and how long you’ll be travelling.',studio:'Agree a break time with Owen or Hannah. The kitchen serves the food in the Rec Room.',drinks:'Start with Crispin. Louise can help with larger gatherings.',room:'Ask the housekeeping team about your room.',gift:'Crispin coordinates gifts with Rafael and Bethan.'};
function clearNote(){result.hidden=true;output.textContent='';status.textContent=''}
function select(value){
 if(Object.hasOwn(hints,value))kind.value=value;
 document.getElementById('recipient').textContent=hints[kind.value];clearNote();
}
select(new URLSearchParams(location.search).get('request'));
const gifts={"F01":"The dressing gown case","F02":"A print from Alex","F03":"The Club Alex games case","F04":"The writing case","F05":"Breakfast the next morning","F06":"Two drinks on the terrace","F07":"A quiet evening","F08":"The sweet hamper","F09":"The savoury hamper","F10":"Bethan’s biscuit tin","F11":"The early train","F12":"The kitchen basket","F13":"The coaster box","F14":"The first page"};
const piece=new URLSearchParams(location.search).get('piece');
if(kind.value==='gift' && Object.hasOwn(gifts,piece))form.elements.notes.value=gifts[piece]+' ('+piece+')';
document.querySelectorAll('[data-request]').forEach(a=>a.addEventListener('click',e=>{
 if(e.button||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();select(a.dataset.request);
 const url=new URL(location.href);url.hash='service';url.searchParams.set('request',kind.value);
 history.pushState(null,'',url);document.getElementById('service').scrollIntoView();kind.focus({preventScroll:true});
}));
window.addEventListener('popstate',()=>select(new URLSearchParams(location.search).get('request')));
kind.onchange=()=>select(kind.value);
form.oninput=clearNote;
form.onreset=()=>{clearNote();setTimeout(()=>select(kind.value),0)};
form.onsubmit=e=>{
 e.preventDefault();const vals=new FormData(form);
 for(const key of ['where','when'])if(!vals.get(key).trim()){form.elements[key].focus();return}
 output.textContent=['ALBURY HOUSE',kind.selectedOptions[0].textContent,'People: '+vals.get('count'),'When: '+vals.get('when').trim(),'Where: '+vals.get('where').trim(),vals.get('notes').trim(),'Please confirm with the team.'].filter(Boolean).join('\n');
 status.textContent='';result.hidden=false;result.scrollIntoView({block:'nearest'});
};
document.getElementById('copy-brief').onclick=async()=>{
 try{await navigator.clipboard.writeText(output.textContent);status.textContent='Copied. Please pass the note to the team.'}
 catch{const range=document.createRange();range.selectNodeContents(output);const selection=getSelection();selection.removeAllRanges();selection.addRange(range);status.textContent='The text is selected. Use Copy to copy your note.'}
};
form.querySelector('fieldset').disabled=false;
})();