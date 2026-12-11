/** Project inquiry form: validation + submission with clear feedback. */
import { FORM_CONFIG } from '../../content/site.js';

const RULES = {
  name: (v) => (v.trim().length >= 2 ? '' : 'Please enter your full name.'),
  phone: (v) => (/^[+()\d\s-]{7,20}$/.test(v.trim()) && (v.match(/\d/g) || []).length >= 7 ? '' : 'Please enter a valid phone / WhatsApp number.'),
  type: (v) => (v ? '' : 'Please choose a project type.'),
  location: (v) => (v.trim().length >= 2 ? '' : 'Please tell us where the project is.'),
  size: (v) => { const n = Number(v); return v !== '' && n >= 5 && n <= 100000 ? '' : 'Please enter an approximate size in m² (min 5).'; },
  description: (v) => (v.trim().length >= 10 ? '' : 'A short description helps us prepare (10+ characters).'),
};

export function initContact() {
  const form = document.getElementById('inquiry-form');
  if (!form) return;
  const status = document.getElementById('form-status');
  const submit = form.querySelector('.form__submit');
  const label = form.querySelector('.form__label');

  const check = (el) => {
    const rule = RULES[el.name];
    if (!rule) return true;
    const msg = rule(el.value);
    const field = el.closest('.field');
    field.classList.toggle('has-error', !!msg);
    field.querySelector('.field__err').textContent = msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    return !msg;
  };
  form.querySelectorAll('input, select, textarea').forEach((el) => {
    el.addEventListener('blur', () => check(el));
    el.addEventListener('input', () => { if (el.closest('.field').classList.contains('has-error')) check(el); });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const fields = [...form.querySelectorAll('input, select, textarea')];
    const ok = fields.map(check).every(Boolean);
    status.className = 'form__status';
    if (!ok) {
      status.textContent = 'Please check the highlighted fields.';
      status.classList.add('is-err');
      fields.find((f) => f.getAttribute('aria-invalid') === 'true')?.focus();
      return;
    }
    submit.disabled = true;
    label.textContent = 'Sending…';
    const data = Object.fromEntries(new FormData(form));
    try {
      if (FORM_CONFIG.endpoint) {
        const res = await fetch(FORM_CONFIG.endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        status.textContent = 'Thank you — your inquiry has been sent. We’ll be in touch shortly.';
      } else {
        await new Promise((r) => setTimeout(r, 700));
        console.info('[Beyond Walls] Inquiry (demo mode — set FORM_CONFIG.endpoint to receive it):', data);
        status.textContent = 'Thank you — your details are complete. (Demo mode: connect a form endpoint to receive inquiries.)';
      }
      status.classList.add('is-ok');
      form.reset();
    } catch (err) {
      status.textContent = 'Something went wrong sending your inquiry. Please try again in a moment.';
      status.classList.add('is-err');
    } finally {
      submit.disabled = false;
      label.textContent = 'Send Inquiry';
    }
  });
}
