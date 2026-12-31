/**
 * Async contact form submission via same-origin Vercel Function (/api/contact).
 */
export function initContactForm() {
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  if (!form || !feedback) return;

  const contactSection = document.getElementById('contact');
  const nameInput = document.getElementById('name');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  document.querySelectorAll('a[data-focus-contact]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      if (!contactSection || !nameInput) return;
      e.preventDefault();
      contactSection.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      history.replaceState(null, '', '#contact');
      setTimeout(() => {
        nameInput.focus({ preventScroll: true });
      }, prefersReducedMotion ? 0 : 450);
    });
  });

  const showDirectEmailFallback = (prefixText) => {
    feedback.textContent = `${prefixText} Email directly: `;
    const mailLink = document.createElement('a');
    mailLink.href = 'mailto:kuntalsarkar96744@gmail.com';
    mailLink.textContent = 'kuntalsarkar96744@gmail.com';
    feedback.appendChild(mailLink);
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitButton = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    if (submitButton) submitButton.disabled = true;
    feedback.className = 'form-feedback';
    feedback.style.display = 'block';
    feedback.textContent = 'Sending your message...';

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.ok) {
        if (response.status >= 500) {
          feedback.style.display = '';
          feedback.className = 'form-feedback error';
          showDirectEmailFallback(result.error || 'Unable to send message right now.');
          return;
        }
        throw new Error(result.error || 'Message could not be sent. Please check your input.');
      }

      feedback.style.display = '';
      feedback.className = 'form-feedback success';
      feedback.textContent = result.message || 'Message sent successfully. Thank you!';
      form.reset();
    } catch (error) {
      feedback.style.display = '';
      feedback.className = 'form-feedback error';
      if (error instanceof TypeError) {
        showDirectEmailFallback('Network error sending message.');
      } else {
        feedback.textContent = error.message || 'Message could not be sent. Please try again.';
      }
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
