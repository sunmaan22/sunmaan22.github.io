(() => {
  const toolbar = document.querySelector('.work-toolbar');
  if (!toolbar) return;

  const filters = [...toolbar.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('#work-grid [data-topics]')];
  const count = toolbar.querySelector('.work-count');

  filters.forEach(button => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filters.forEach(option => option.setAttribute('aria-pressed', String(option === button)));

      let visible = 0;
      cards.forEach(card => {
        const matches = filter === 'all' || card.dataset.topics.split(' ').includes(filter);
        card.hidden = !matches;
        if (matches) visible += 1;
      });
      count.textContent = visible + '개';
    });
  });
  toolbar.hidden = false;
})();
