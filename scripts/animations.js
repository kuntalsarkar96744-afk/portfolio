/**
 * Scroll-triggered reveals, number counters, 3D card tilt, and GPU-composited cursor glow.
 */
export function initScrollAnimations() {
  const revealElements = document.querySelectorAll('.reveal-fade, .reveal-scale, .reveal-left, .reveal-right');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('revealed'));
  } else {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    revealElements.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        el.classList.add('revealed');
        return;
      }
      observer.observe(el);
    });
  }

  const statNumbers = document.querySelectorAll('.stat-number');
  if (!statNumbers.length) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    statNumbers.forEach((stat) => {
      stat.textContent = stat.getAttribute('data-target') || stat.textContent;
    });
    return;
  }

  let statsTriggered = false;
  const statsObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting && !statsTriggered) {
          statsTriggered = true;
          statNumbers.forEach((stat) => {
            const target = parseInt(stat.getAttribute('data-target'), 10);
            if (Number.isNaN(target) || target <= 0) return;

            let current = 0;
            const duration = 1500;
            const stepTime = Math.max(Math.abs(Math.floor(duration / target)), 25);

            const timer = setInterval(() => {
              current += 1;
              stat.textContent = String(current);
              if (current >= target) {
                stat.textContent = String(target);
                clearInterval(timer);
              }
            }, stepTime);
          });
        }
      });
    },
    { threshold: 0.5 }
  );

  const statsContainer = document.querySelector('.stats-grid');
  if (statsContainer) statsObserver.observe(statsContainer);
}

export function initTiltEffect() {
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!isFinePointer || prefersReducedMotion) return;

  const cards = document.querySelectorAll('.tilt-card');
  cards.forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -7;
      const rotateY = ((x - centerX) / centerX) * 7;

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)';
    });
  });
}

export function initGlowingCursor() {
  const cursor = document.getElementById('cursorGlow');
  const isFinePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!cursor || !isFinePointer || prefersReducedMotion) return;

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let cursorX = mouseX;
  let cursorY = mouseY;
  let frameId = null;

  window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function renderCursor() {
    if (document.hidden) {
      frameId = null;
      return;
    }

    cursorX += (mouseX - cursorX) * 0.12;
    cursorY += (mouseY - cursorY) * 0.12;

    cursor.style.transform = `translate3d(${cursorX}px, ${cursorY}px, 0) translate(-50%, -50%)`;
    frameId = requestAnimationFrame(renderCursor);
  }

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && frameId === null) {
      renderCursor();
    }
  });

  renderCursor();
}
