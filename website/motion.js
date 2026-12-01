const demo = document.querySelector('.flow-demo');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const activeAnimations = new Set();

function animateElement(element, keyframes, options) {
  if (reducedMotion.matches || typeof element.animate !== 'function') return;
  const animation = element.animate(keyframes, options);
  activeAnimations.add(animation);
  animation.finished.catch(() => {}).finally(() => activeAnimations.delete(animation));
}

function animateIllustration(container) {
  const parts = container.querySelectorAll('.selected, .owner, .message, .next-task, .record div, .task-example, .mini-pipeline > div');
  parts.forEach((part, index) => {
    animateElement(part, [
      { opacity: 0, transform: 'translateY(12px)' },
      { opacity: 1, transform: 'translateY(0)' }
    ], {
      duration: 480,
      delay: index * 360,
      easing: 'cubic-bezier(.2,.75,.25,1)',
      fill: 'backwards'
    });
  });
}

reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches) {
    activeAnimations.forEach((animation) => animation.cancel());
    activeAnimations.clear();
  }
});
function track(event, detail = {}) {
  window.dispatchEvent(new CustomEvent('dropflow:interaction', { detail: { event, ...detail } }));
  if (Array.isArray(window.dataLayer)) window.dataLayer.push({ event, ...detail });
}
if (demo) {
  const stages = [...demo.querySelectorAll('.flow-stage')];
  const buttons = [...demo.querySelectorAll('[data-step]')];
  let current = 0;
  let timer;
  let visible = false;
  let playing = !reducedMotion.matches;
  function schedule() {
    clearTimeout(timer);
    demo.querySelector('.demo-status').setAttribute('aria-live', playing ? 'off' : 'polite');
    if (playing && visible && !document.hidden && !reducedMotion.matches) {
      timer = setTimeout(() => {
        show((current + 1) % stages.length, true, false);
        schedule();
      }, 4000);
    }
  }
  function show(index, announce = true, manual = true) {
    if (announce && manual) {
      playing = false;
      schedule();
    }
    stages.forEach((stage) => stage.getAnimations({ subtree: true }).forEach((animation) => animation.cancel()));
    current = Math.max(0, Math.min(stages.length - 1, index));
    demo.style.setProperty('--flow-progress', current / (stages.length - 1));
    stages.forEach((stage, i) => { stage.hidden = i !== current; });
    buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === current)));
    demo.querySelector('.demo-status').textContent = 'Etapa ' + (current + 1) + ' de ' + stages.length;
    if (announce) {
      if (manual) track('demo_interaction', { step: current + 1 });
      animateElement(stages[current],
        [{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'translateY(0)' }],
        { duration: 250, easing: 'ease-out' }
      );
      animateIllustration(stages[current]);
    }
  }
  buttons.forEach((button, index) => {
    button.addEventListener('click', () => show(index));
    button.addEventListener('keydown', (event) => {
      if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
      event.preventDefault();
      const target = event.key === 'Home' ? 0 : event.key === 'End' ? stages.length - 1 :
        Math.max(0, Math.min(stages.length - 1, index + (event.key === 'ArrowRight' ? 1 : -1)));
      show(target);
      buttons[target].focus();
    });
  });
  document.querySelector('[data-demo-start]').addEventListener('click', () => {
    show(0);
    demo.focus({ preventScroll: true });
  });
  show(0, false);
  demo.addEventListener('focusin', () => {
    playing = false;
    schedule();
  });
  demo.addEventListener('focusout', (event) => {
    if (!demo.contains(event.relatedTarget)) {
      playing = !reducedMotion.matches;
      schedule();
    }
  });
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', () => {
    playing = !reducedMotion.matches && !demo.contains(document.activeElement);
    schedule();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    }, { threshold: .35 }).observe(demo);
  }
  schedule();
}

const product = document.querySelector('.product-example');
if (product) {
  const replay = document.createElement('button');
  replay.type = 'button';
  replay.className = 'replay-illustration';
  replay.textContent = 'Rever animação';
  replay.setAttribute('aria-label', 'Rever a animação do atendimento no CRMWhats');
  product.querySelector('figcaption').append(replay);
  replay.addEventListener('click', () => {
    product.getAnimations({ subtree: true }).forEach((animation) => animation.cancel());
    animateIllustration(product);
  });
}

if ('IntersectionObserver' in window) {
  const entrance = new IntersectionObserver((entries, observer) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      observer.unobserve(entry.target);
      if (entry.target.matches('.product-example, .flow-demo')) {
        animateIllustration(entry.target);
      } else {
        const color = entry.target.classList.contains('whatsapp-float') ? '20, 108, 66' : '255, 203, 50';
        animateElement(entry.target, [
          { boxShadow: '0 0 0 0 rgba(' + color + ', .4)' },
          { boxShadow: '0 0 0 12px rgba(' + color + ', 0)', offset: .7 },
          { boxShadow: '0 0 0 0 rgba(' + color + ', 0)' }
        ], { duration: 1500, iterations: 3, easing: 'ease-out' });
      }
    }
  }, { threshold: .25 });
  document.querySelectorAll('.product-example, .flow-demo, a.button[href*="wa.me/"], .whatsapp-float').forEach((element) => entrance.observe(element));
}
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href]');
  if (link && new URL(link.href).hostname === 'wa.me') track('whatsapp_click', { location: link.closest('section')?.id || 'navigation' });
});
