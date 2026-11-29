(() => {
  const story = document.querySelector('.vehicle-story');
  if (!story) return;

  const stage = story.querySelector('.vehicle-stage');
  const steps = [...story.querySelectorAll('.vehicle-steps button')];
  const panels = [...story.querySelectorAll('.vehicle-panel')];
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  story.addEventListener('vehicle-renderer', ({ detail: { render } }) => {
    let step = -1;
    let pending = false;
    let rendered = null;
    let lastFrame = 0;

    function update(time) {
      pending = false;
      const travel = Math.max(1, story.offsetHeight - stage.offsetHeight);
      const target = Math.min(1, Math.max(0, -story.getBoundingClientRect().top / travel));
      const elapsed = lastFrame && time ? Math.min(time - lastFrame, 48) : 16;
      rendered = rendered === null || reducedMotion.matches ? target : rendered + (target - rendered) * (1 - Math.exp(-elapsed / 42));
      if (Math.abs(rendered - target) < .0015) rendered = target;
      lastFrame = rendered === target ? 0 : time;
      if (rendered !== target) schedule();
      const progress = rendered;
      const next = Math.min(steps.length - 1, Math.floor(progress * steps.length));
      if (next !== step) {
        step = next;
        panels.forEach((panel, index) => { panel.hidden = index !== step; });
        steps.forEach((button, index) => {
          if (index === step) button.setAttribute('aria-current', 'step');
          else button.removeAttribute('aria-current');
        });
        stage.dataset.step = String(step);
      }
      stage.style.setProperty('--vehicle-progress', String(progress));
      render(progress, step);
    }

    function schedule() {
      if (pending) return;
      pending = true;
      window.requestAnimationFrame(update);
    }

    steps.forEach((button, index) => {
      button.addEventListener('click', () => {
        const top = window.scrollY + story.getBoundingClientRect().top;
        const distance = story.offsetHeight - stage.offsetHeight;
        const fraction = index === 0 ? 0 : (index + .65) / steps.length;
        window.scrollTo({ top: top + distance * fraction, behavior:reducedMotion.matches ? 'instant' : 'smooth' });
      });
    });

    story.classList.add('vehicle-ready', 'vehicle-pinned');
    window.addEventListener('scroll', schedule, { passive:true });
    window.addEventListener('resize', schedule);
    reducedMotion.addEventListener('change', schedule);
    update();
  }, { once:true });
})();
