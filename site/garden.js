(() => {
  const search=document.getElementById('find'), filter=document.getElementById('filter');
  function showDestination(hash) {
    const destination=document.getElementById(hash.slice(1));
    if (!destination || !destination.closest('.shelf') || !(search.value || filter.value)) return;
    search.value=filter.value='';
    search.dispatchEvent(new Event('input'));
    destination.scrollIntoView({block:'start'});
  }
  document.addEventListener('click',event=>{
    const a=event.target.closest('a[href^="#"]');
    if(a && !a.closest('article')) showDestination(a.hash);
  });
  window.addEventListener('hashchange',()=>showDestination(location.hash));
  function highlight(){
    const id='GN'+window.AlburyStoryDate.date.slice(5,7);
    for(const row of document.querySelectorAll('#year article')) row.classList.toggle('current',row.id===id);
  }
  window.AlburyStoryDate.subscribe(highlight);
  highlight();
})();
