const form = document.getElementById('registrationForm');
const fields = {
  name: document.getElementById('name'),
  email: document.getElementById('email'),
  password: document.getElementById('password'),
  confirmPassword: document.getElementById('confirmPassword'),
  terms: document.getElementById('terms')
};

function showError(fieldName, message) {
  const field = fields[fieldName];
  const error = document.getElementById(`${fieldName}Error`);

  if (fieldName !== 'terms') {
    field.classList.toggle('invalid', Boolean(message));
  }
  error.textContent = message;
}

function validateForm() {
  let isValid = true;
  const name = fields.name.value.trim();
  const email = fields.email.value.trim();
  const password = fields.password.value;
  const confirmPassword = fields.confirmPassword.value;

  showError('name', '');
  showError('email', '');
  showError('password', '');
  showError('confirmPassword', '');
  showError('terms', '');

  if (!name) {
    showError('name', 'Please enter your full name.');
    isValid = false;
  }

  if (!email) {
    showError('email', 'Please enter your email address.');
    isValid = false;
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    showError('email', 'Please enter a valid email address.');
    isValid = false;
  }

  if (password.length < 8) {
    showError('password', 'Password must be at least 8 characters.');
    isValid = false;
  }

  if (password !== confirmPassword) {
    showError('confirmPassword', 'Passwords do not match.');
    isValid = false;
  }

  if (!fields.terms.checked) {
    showError('terms', 'Please accept the terms and conditions.');
    isValid = false;
  }

  return isValid;
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = document.getElementById('formMessage');
  message.textContent = '';

  if (!validateForm()) {
    return;
  }

  const submitButton = form.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  submitButton.textContent = 'Creating account...';

  try {
    const response = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fields.name.value.trim(),
        email: fields.email.value.trim(),
        password: fields.password.value
      })
    });
    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || 'Registration failed.');
    }

    window.location.href = '/success.html';
  } catch (error) {
    message.textContent = error.message;
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = 'Create account';
  }
});
