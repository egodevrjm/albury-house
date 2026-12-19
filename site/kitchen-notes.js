(()=>{
 const destinations={'culinary-programme':'#pantry-gallery','guest-hospitality-title':'#guest-hospitality','pantry-gallery-title':'#pantry-gallery','menu-what-is-not-fixed':'#menu-examples','programme-people-and-service':'ALBURY_CULINARY_MENU.html#team','programme-house-cordial-programme':'ALBURY_CULINARY_MENU.html#drinks','hospitality-take-home-food-hamper':'ALBURY_YOUR_STAY.html#leaving','hospitality-gifts-available-by-selection':'ALBURY_GIFTS.html'};
 function openSection(){
  const key=location.hash.slice(1);
  const to=destinations[key]||(key.startsWith('hospitality-')?'ALBURY_YOUR_STAY.html#room':key.startsWith('programme-')?'#pantry-gallery':'');
  if(to){location.replace(AlburyStoryDate.link(to));return}
  const el=document.getElementById(key);if(el?.tagName==='DETAILS'){el.open=true;el.scrollIntoView()}
 }
 window.addEventListener('hashchange',openSection);openSection()
})();