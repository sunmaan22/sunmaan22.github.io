(() => {
  const tabs = document.querySelector('.chapter-tabs');
  if (!tabs) return;

  const buttons = [...tabs.querySelectorAll('button')];
  const panels = buttons.map(button => document.getElementById(button.getAttribute('aria-controls')));
  tabs.setAttribute('role', 'tablist');

  function select(index, focus = false) {
    buttons.forEach((button, buttonIndex) => {
      const active = index === buttonIndex;
      button.setAttribute('aria-selected', String(active));
      button.tabIndex = active ? 0 : -1;
      panels[buttonIndex].hidden = !active;
    });
    if (focus) buttons[index].focus();
  }

  buttons.forEach((button, index) => {
    button.setAttribute('role', 'tab');
    panels[index].setAttribute('role', 'tabpanel');
    panels[index].setAttribute('aria-labelledby', button.id);
    button.addEventListener('click', () => select(index));
    button.addEventListener('keydown', event => {
      const targets = {
        ArrowLeft: (index + buttons.length - 1) % buttons.length,
        ArrowRight: (index + 1) % buttons.length,
        Home: 0,
        End: buttons.length - 1,
      };
      if (!(event.key in targets)) return;
      event.preventDefault();
      select(targets[event.key], true);
    });
  });
  select(0);
  tabs.hidden = false;
})();
