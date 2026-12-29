// İletişim formu: alanları gönderirken denetler, hatalı alan düzelince uyarıyı kaldırır. Hiçbir yere veri göndermez.
import { $, $$ } from './site.js';
const form = $('.contact-form'), sent = $('.sent');
const fields = $$('[required]', form);
const valid = el => el.type === 'checkbox' ? el.checked : el.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(el.value.trim()) : el.value.trim().length >= (el.minLength > 0 ? el.minLength : 2);
function mark(el) {
  const good = valid(el);
  el.toggleAttribute('aria-invalid', !good); if (!good) el.setAttribute('aria-invalid', 'true');
  document.getElementById(el.id + '-error').hidden = good;
  return good;
}
fields.forEach(el => {
  el.addEventListener('input', () => { if (el.hasAttribute('aria-invalid')) mark(el); });
  el.addEventListener('blur', () => { if (el.type !== 'checkbox' && el.value) mark(el); });
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const wrong = fields.filter(el => !mark(el));
  if (wrong.length) { wrong[0].focus(); return; }
  $('[data-name]', sent).textContent = ', ' + form.elements.name.value.trim().split(/\s+/)[0];
  form.hidden = true; sent.hidden = false; sent.focus();
});
$('[data-again]').addEventListener('click', () => { form.reset(); form.hidden = false; sent.hidden = true; form.elements.name.focus(); });
