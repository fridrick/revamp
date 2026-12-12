document.querySelectorAll('[data-topic-library]').forEach(library => {
  const controls = library.querySelectorAll('[data-filter]');
  const items = library.querySelectorAll('[data-group]');
  function select(group) {
    let count = 0;
    for (const item of items) {
      item.hidden = group !== 'All' && item.dataset.group !== group;
      if (!item.hidden) count++;
    }
    for (const button of controls) button.setAttribute('aria-pressed', String(button.dataset.filter === group));
    library.querySelector('[data-count-label]').textContent = count + (count === 1 ? ' resource' : ' resources');
  }
  for (const button of controls) button.addEventListener('click', () => select(button.dataset.filter));
  select('All');
});
