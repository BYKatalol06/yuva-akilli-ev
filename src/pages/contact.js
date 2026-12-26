const { icon, picture, faq } = require('../components.js'), { questions } = require('../questions.js');
const field = (id, label, input, error, hint = '') => `<div class="field"><label for="${id}">${label}</label>${input}${error && `<p class="error" id="${id}-error" hidden>${icon("alert")}<span>${error}</span></p>`}</div>`;

module.exports = {
  id: 'contact', scripts: ['contact.js'],
  title: ['İletişim: size nasıl yardımcı olalım? | Yuva', 'Contact: how can we help? | Yuva'],
  description: ['Kurulum, sipariş veya bir cihaz sorunu için Yuva’ya yazın. E-posta, telefon, çalışma saatleri ve sık sorulanlar bu sayfada.', 'Write to Yuva about setup, an order or a device problem. Email, phone, opening hours and common questions are on this page.'],
  body: c => {
    const { t } = c;
    const ways = [['mail', t('E-posta', 'Email'), '<a href="mailto:destek@yuva.example">destek@yuva.example</a>'], ['phone', t('Telefon', 'Phone'), '<a href="tel:+908500000000">0850 000 00 00</a>'], ['clock', t('Çalışma saatleri', 'Opening hours'), t('Hafta içi 09.00 ile 18.00', 'Weekdays, 09:00 to 18:00')]];
    const topics = [t('Kurulum', 'Setup'), t('Sipariş', 'Order'), t('Cihaz sorunu', 'Device problem'), t('Diğer', 'Other')];
    return `<section class="contact wrap grid"><div class="contact-info"><h1>${t('Size nasıl yardımcı olalım?', 'How can we help you?')}</h1><p class="lead">${t('Kurulum, sipariş veya bir cihaz sorunu. Yazın, en geç bir iş günü içinde dönelim.', 'Setup, an order or a device problem. Write to us and we will reply within one working day.')}</p>
<ul class="ways">${ways.map(([i, a, b]) => `<li><span class="tile tone-blue">${icon(i)}</span><div><span class="small">${a}</span><b>${b}</b></div></li>`).join('')}</ul>
${picture(c, 'contact-house', t('Akşam ışıkları yanan modern bir ev', 'A modern house lit up in the evening'), '(min-width:1024px) 486px, calc(100vw - 48px)')}</div>
<div class="card contact-card"><form class="contact-form" novalidate><h2>${t('Bize yazın', 'Write to us')}</h2>
${field('name', t('Ad soyad', 'Full name'), `<input id="name" name="name" type="text" autocomplete="name" required aria-describedby="name-error" placeholder="${t('Adınız ve soyadınız', 'Your full name')}">`, t('Adınızı yazın.', 'Enter your name.'))}
${field('email', t('E-posta', 'Email'), `<input id="email" name="email" type="email" autocomplete="email" required aria-describedby="email-error" placeholder="${t('ornek@eposta.com', 'name@example.com')}">`, t('Geçerli bir e-posta yazın, örneğin ad@eposta.com.', 'Enter a valid email, such as name@example.com.'))}
${field('topic', t('Konu', 'Topic'), `<div class="select"><select id="topic" name="topic">${topics.map(x => `<option>${x}</option>`).join('')}</select>${icon('down')}</div>`, '')}
${field('message', t('Mesajınız', 'Your message'), `<textarea id="message" name="message" required minlength="10" aria-describedby="message-error" placeholder="${t('Kısaca anlatın, cihazın adını da yazarsanız hızlanırız.', 'Tell us briefly. Adding the device name helps us answer faster.')}"></textarea>`, t('En az 10 harflik bir mesaj yazın.', 'Write a message of at least 10 characters.'))}
<div class="field"><label class="check"><input id="consent" name="consent" type="checkbox" required aria-describedby="consent-error"><span class="box" aria-hidden="true">${icon('check')}</span><span>${t('Kişisel verilerimin yanıt için işlenmesini kabul ediyorum.', 'I agree to my personal data being used to reply to me.')}</span></label><p class="error" id="consent-error" hidden>${icon('alert')}<span>${t('Devam etmek için onay kutusunu işaretleyin.', 'Tick the box to continue.')}</span></p></div>
<button class="btn" type="submit">${t('Mesajı Gönder', 'Send Message')}</button></form>
<div class="sent" role="status" tabindex="-1" hidden><span class="tile tone-green">${icon('check')}</span><h2>${t('Teşekkürler', 'Thank you')}<span data-name></span></h2><p class="lead">${t('Form doğru dolduruldu. Yuva bir öğrenci projesi olduğu için mesajınız hiçbir yere gönderilmedi ve kaydedilmedi.', 'Your form was filled in correctly. Yuva is a student project, so your message was not sent or stored anywhere.')}</p><button class="btn secondary" type="button" data-again>${t('Yeni Mesaj Yaz', 'Write Another')}</button></div></div></section>
<section class="section white faq-section"><div class="wrap grid"><h2>${t('Sık sorulanlar', 'Common questions')}</h2>${faq(questions.slice(0, 3).map(q => [t(...q.ask), t(...q.answer)]))}</div></section>`;
  }
};
