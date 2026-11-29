(() => {
  const story = document.querySelector('.vehicle-story');
  if (!story) return;

  const stage = story.querySelector('.vehicle-stage');
  const steps = [...story.querySelectorAll('.vehicle-steps button')];
  const panels = [...story.querySelectorAll('.vehicle-panel')];
  const motion = window.matchMedia('(prefers-reduced-motion: no-preference)');
  const viewport = window.matchMedia('(min-height: 430px)');
  const toggle = story.querySelector('.vehicle-motion-toggle');
  let motionEnabled = new URLSearchParams(window.location.search).get('motion') === '1';
  const canAnimate = () => viewport.matches && (motion.matches || motionEnabled);

  story.addEventListener('vehicle-renderer', ({ detail: { render } }) => {
    let step = -1;
    let pending = false;
    let rendered = null;
    let lastFrame = 0;

    function update(time) {
      pending = false;
      if (!canAnimate()) {
        render(1, 0);
        return;
      }
      const travel = Math.max(1, story.offsetHeight - stage.offsetHeight);
      const target = Math.min(1, Math.max(0, -story.getBoundingClientRect().top / travel));
      const elapsed = lastFrame && time ? Math.min(time - lastFrame, 48) : 16;
      rendered = rendered === null ? target : rendered + (target - rendered) * (1 - Math.exp(-elapsed / 42));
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

    function layout() {
      story.classList.toggle('vehicle-pinned', canAnimate());
      toggle.hidden = motion.matches || !viewport.matches;
      toggle.setAttribute('aria-pressed', String(motionEnabled));
      toggle.textContent = motionEnabled ? '분해 모션 끄기' : '스크롤 분해 시작 ↓';
      stage.dataset.step = '0';
      if (!canAnimate()) panels.forEach(panel => { panel.hidden = false; });
      step = -1;
      rendered = null;
      lastFrame = 0;
      update();
    }

    steps.forEach((button, index) => {
      button.addEventListener('click', () => {
        const top = window.scrollY + story.getBoundingClientRect().top;
        const distance = story.offsetHeight - stage.offsetHeight;
        const fraction = index === 0 ? 0 : (index + .65) / steps.length;
        window.scrollTo({ top: top + distance * fraction, behavior:'smooth' });
      });
    });

    story.classList.add('vehicle-ready');
    window.addEventListener('scroll', () => { if (canAnimate()) schedule(); }, { passive:true });
    window.addEventListener('resize', schedule);
    toggle.addEventListener('click', () => {
      motionEnabled = !motionEnabled;
      window.scrollTo({ top: window.scrollY + story.getBoundingClientRect().top, behavior:'instant' });
      layout();
    });
    motion.addEventListener('change', () => {
      motionEnabled = false;
      layout();
    });
    viewport.addEventListener('change', layout);
    layout();
  }, { once:true });
})();
