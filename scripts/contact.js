/**
 * Async contact form submission via FormSubmit JSON AJAX endpoint.
 */
export function initContactForm() {
  const form = document.getElementById('contactForm');
  const feedback = document.getElementById('formFeedback');
  if (!form || !feedback) return;

  const showNetworkFallbackError = () => {
    feedback.textContent = 'Could not reach FormSubmit (blocked by browser extension, network, or service issue). Email directly: ';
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
      const response = await fetch('https://formsubmit.co/ajax/kuntalsarkar96744@gmail.com', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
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
      if (error instanceof TypeError) {
        showNetworkFallbackError();
      } else {
        feedback.textContent = error.message || 'Message could not be sent. Please try again.';
      }
    } finally {
      if (submitButton) submitButton.disabled = false;
    }
  });
}
