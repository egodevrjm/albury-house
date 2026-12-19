(() => {
  const links = [...document.querySelectorAll('.guest-grid article a')];
  const viewer = document.getElementById('guest-view');
  if (!viewer.showModal) return;
  const [previous, next, close] = viewer.querySelectorAll('button');
  const image = viewer.querySelector('img');
  let index = 0;
  function show(position) {
    index = (position + links.length) % links.length;
    const link = links[index];
    const title = link.closest('article').querySelector('h3').textContent;
    viewer.querySelector('strong').textContent = (index + 1) + ' / ' + links.length + ' · ' + title;
    image.src = link.href;
    image.alt = title;
    viewer.querySelector('p').textContent = link.querySelector('img').alt;
    if (!viewer.open) viewer.showModal();
    viewer.scrollTop = 0;
  }
  links.forEach((link, position) => link.addEventListener('click', event => {
    if (event.button || event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    show(position);
  }));
  previous.onclick = () => show(index - 1);
  next.onclick = () => show(index + 1);
  close.onclick = () => viewer.close();
  viewer.onkeydown = event => {
    if (event.key === 'ArrowLeft') show(index - 1);
    if (event.key === 'ArrowRight') show(index + 1);
  };
})();
