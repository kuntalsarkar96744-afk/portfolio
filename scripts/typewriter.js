/**
 * Hero typewriter role animation reflecting Full-Stack Web Development focus.
 */
export function initTypewriter() {
  const element = document.getElementById('typewriter');
  if (!element) return;

  const words = [
    'scalable full-stack web apps.',
    'modern React & Next.js platforms.',
    'secure REST APIs & databases.',
    'AI-powered digital products.'
  ];

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    element.textContent = words[0];
    return;
  }

  let wordIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  const typingSpeed = 80;
  const deletingSpeed = 40;
  const holdDelay = 1800;

  function type() {
    const currentWord = words[wordIndex];

    if (!isDeleting) {
      element.textContent = currentWord.substring(0, charIndex + 1);
      charIndex++;

      if (charIndex === currentWord.length) {
        isDeleting = true;
        setTimeout(type, holdDelay);
        return;
      }
      setTimeout(type, typingSpeed);
    } else {
      element.textContent = currentWord.substring(0, charIndex - 1);
      charIndex--;

      if (charIndex === 0) {
        isDeleting = false;
        wordIndex = (wordIndex + 1) % words.length;
        setTimeout(type, 300);
        return;
      }
      setTimeout(type, deletingSpeed);
    }
  }

  type();
}
