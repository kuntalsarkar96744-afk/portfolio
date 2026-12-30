import { initTheme } from './theme.js';
import { initParticleNetwork } from './particles.js';
import { initTypewriter } from './typewriter.js';
import { initScrollAnimations, initTiltEffect, initGlowingCursor } from './animations.js';
import { initMobileNav, initActiveNavHighlight } from './navigation.js';
import { initContactForm } from './contact.js';

document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  initParticleNetwork();
  initTypewriter();
  initScrollAnimations();
  initTiltEffect();
  initGlowingCursor();
  initMobileNav();
  initActiveNavHighlight();
  initContactForm();
});
