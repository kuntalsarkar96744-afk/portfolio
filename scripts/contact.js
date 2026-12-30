/**
 * Async contact form submission via FormSubmit AJAX endpoint.
 */
export function initContactForm() {
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  if (!form || !feedback) return;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const submitButton = form.querySelector('button[type="submit"]');
    const formData = new FormData(form);

    if (submitButton) submitButton.disabled = true;
    feedback.className = 'form-feedback';
    feedback.style.display = 'block';
    feedback.textContent = 'Sending your message...';

    try {
      const response = await fetch('https://formsubmit.co/ajax/kuntalsarkar96744@gmail.com', {
        method: 'POST',
        headers: {
          Accept: 'application/json'
        },
        body: formData
      });
      const result = await response.json();
      const isSuccess = response.ok && (result.success === true || result.success === 'true');

      if (!isSuccess) {
        throw new Error(result.message || 'Message could not be sent. Please try again.');
      }

      feedback.style.display = '';
      feedback.className = 'form-feedback success';
      feedback.textContent = 'Message sent successfully. Thank you!';
      form.reset();
    } catch (error) {
      feedback.style.display = '';
      feedback.className = 'form-feedback error';
      feedback.textContent = error.message || 'Message could not be sent. Please try again.';
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
