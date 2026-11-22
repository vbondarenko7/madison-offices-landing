const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const body = document.body, plan = $('#building'), planStage = $('#plan-stage'), rig = $('#rig'), glow = $('#glow'), sheet = $('#sheet'), root = document.documentElement;
const still = matchMedia('(prefers-reduced-motion:reduce)').matches;

// --- Цели счётчиков, одинаковые во всех трёх: звонок, WhatsApp, заявка. Сами счётчики подключает сборка (site/counters.html).
// Личных данных не передаём: только название цели и вариант первого экрана (hero_variant, A/B-тест). Поля заявки закрыты от записи Вебвизора
const GOALS = { call: ['Contact', 'call'], whatsapp: ['Contact', 'whatsapp'], lead: ['Lead', 'generate_lead'] };   // Метрика: Meta, GA4
const goal = (name, method = name) => {   // method — чем связались: whatsapp, sms, call
  const [meta, ga] = GOALS[name];
  if (window.ym) ym(+'114074741', 'reachGoal', name, { hero_variant: hero });
  if (window.fbq) fbq('track', meta, { content_name: name, hero_variant: hero });
  if (window.gtag) gtag('event', ga, { method, hero_variant: hero });
};
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="tel:"], a[href*="wa.me/"]');
  if (a && !a.closest('#lead')) goal(a.href.startsWith('tel:') ? 'call' : 'whatsapp');
});
$$('#lead input').forEach((i) => i.classList.add('ym-disable-keys'));
// --- Язык: русский текст в разметке, английский в data-en, испанский в data-es -------------------
const TEXT = {
  ru: { position: (n, total) => `Комната ${n} из ${total}`,
    office: { caption: 'Один из офисов в этом здании. Снимка именно этой комнаты пока нет.', title: 'Цену, размер и что свободно, можно узнать по телефону или в WhatsApp.' },
    meeting: { caption: 'Переговорная в этом здании. Где она на макете, подскажем по телефону.', title: 'Ею могут пользоваться все арендаторы', note: 'Цену офиса, размер и что свободно, можно узнать по телефону или в WhatsApp.' },
    any: 'Офис в этом здании', known: 'Что свободно, можно узнать по телефону или в WhatsApp.',
    alt: { 'office-window': 'Пустой офис с большим окном', 'office-corner': 'Пустой угловой офис: окна на две стены, низ матовый, верх прозрачный, тёмный ковёр', 'office-blinds': 'Пустой угловой офис с жалюзи на окнах', 'office-narrow': 'Пустой офис с жёлтой и коричневой стенами и жалюзи', 'office-glass': 'Пустой офис за стеклянной стеной, за окном деревья', 'meeting-room': 'Переговорная с длинным столом и креслами' },
    message: 'Здравствуйте! Интересует офис на 5345 Madison Ave. Подскажите цену, размер и что сейчас свободно?',
    title: 'Офисы в аренду в Сакраменто от $500 в месяц | Madison Business Center', description: 'Сдаём офисы на 5345 Madison Ave в Сакраменто. Самый маленький стоит $500 в месяц, договор от года. Здание за забором с воротами, доступ круглосуточный. Звоните: 916-914-4407.' },
  en: { position: (n, total) => `Room ${n} of ${total}`,
    office: { caption: "One of the offices in the building. We don't have a photo of this particular room yet.", title: 'Call or message us for pricing, size, and availability.' },
    meeting: { caption: "The building's conference room. Call us and we'll point it out on the floor plan.", title: 'Available to all tenants', note: 'Call or message us for office pricing, sizes, and availability.' },
    any: 'An office in the building', known: "Call or message us to find out what's available.",
    alt: { 'office-window': 'Empty office with a large window', 'office-corner': 'Empty corner office with windows on two walls, frosted on the bottom and clear on top, and dark carpet', 'office-blinds': 'Empty corner office with blinds on the windows', 'office-narrow': 'Empty office with one yellow wall, one brown wall, and window blinds', 'office-glass': 'Empty office behind a glass wall, with trees outside the window', 'meeting-room': 'Conference room with a long table and chairs' },
    message: "Hi! I'm interested in an office at 5345 Madison Ave. Could you tell me the price, the square footage, and what's available right now?",
    title: 'Office Space for Rent in Sacramento from $500/mo | Madison Business Center', description: 'Private offices for rent at 5345 Madison Ave, Sacramento, near I-80. From $500/mo, one-year lease. Gated lot, cameras, 24/7 access. Call or text 916-914-4407.' },
  es: { position: (n, total) => `Oficina ${n} de ${total}`,
    office: { caption: 'Una de las oficinas del edificio. Todavía no tenemos foto de esta en particular.', title: 'Llame o escríbanos para saber el precio, el tamaño y si está disponible.' },
    meeting: { caption: 'La sala de juntas del edificio. Llámenos y le decimos dónde está en el plano.', title: 'Para uso de todos los inquilinos', note: 'Llame o escríbanos para saber precios, tamaños y qué oficinas hay disponibles.' },
    any: 'Una oficina del edificio', known: 'Llame o escríbanos para saber qué hay disponible.',
    alt: { 'office-window': 'Oficina vacía con una ventana grande', 'office-corner': 'Oficina vacía en esquina, con ventanas en dos paredes, opacas abajo y transparentes arriba, y alfombra oscura', 'office-blinds': 'Oficina vacía en esquina con persianas en las ventanas', 'office-narrow': 'Oficina vacía con una pared amarilla, otra café y persianas', 'office-glass': 'Oficina vacía detrás de una pared de vidrio, con árboles afuera', 'meeting-room': 'Sala de juntas con una mesa larga y sillas' },
    message: 'Hola, me interesa una oficina en 5345 Madison Ave. ¿Me puede decir el precio, cuántos pies cuadrados tiene y qué hay disponible ahora?',
    title: 'Oficinas en renta en Sacramento desde $500 al mes | Madison Business Center', description: 'Oficinas privadas en renta en 5345 Madison Ave, Sacramento, cerca de la I-80. Desde $500 al mes con contrato mínimo de un año. Propiedad cercada con portón, cámaras de seguridad y acceso las 24 horas. Llame o mande un mensaje al 916-914-4407.' },
};
const LANGS = Object.keys(TEXT);
const waLink = (text) => `https://wa.me/19169144407?text=${encodeURIComponent(text)}`;
const t = () => TEXT[root.lang];
$$('[data-en]').forEach((e) => { e.dataset.ru ??= e.innerHTML; });   // первый экран уже переведён в site/page.html и русский сохранил сам
$$('[data-en-label]').forEach((e) => { e.dataset.ruLabel = e.getAttribute('aria-label'); });
$$('[data-en-alt]').forEach((e) => { e.dataset.ruAlt = e.alt; });

function setLang(l) {
  root.lang = l;
  $$('[data-en]').forEach((e) => { e.innerHTML = e.dataset[l]; });
  $$('[data-en-label]').forEach((e) => e.setAttribute('aria-label', e.dataset[`${l}Label`]));
  $$('[data-en-alt]').forEach((e) => { e.alt = e.dataset[`${l}Alt`]; });
  $('#lang').textContent = l.toUpperCase();
  $$('[data-lang]').forEach((a) => a.setAttribute('aria-current', a.dataset.lang === l));
  document.title = heroByLink ? `${$('#top h1').textContent.replace(/\s+/g, ' ').trim()} | Madison Business Center` : t().title;
  $('meta[name=description]').content = t().description;
  $$('a[href^="privacy.html"]').forEach((a) => { a.href = l === 'ru' ? 'privacy.html' : `privacy.html#${l}`; });
  $$('.wa').forEach((a) => { a.href = waLink(a.getAttribute(`data-wa-${l}`) || t().message); });
  try { localStorage.setItem('lang', l); } catch (e) {}
  if (shown) fillSheet(shown);
  place();
}
$$('[data-lang]').forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); setLang(a.dataset.lang); }));
// --- Макет на экране: по центру под заголовком, на PLACE.wide ширины экрана, но не шире max точек (дальше кадр мылится); телефон на всю ширину.
// Блок выше экрана: комнаты крупные, их видно (V 05.11: «очень маленький… не разглядеть») ---
const PLACE = { wide: .88, max: 1400 };
const view = { k: 1, x: 0, y: 0 };
const apply = () => { rig.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.k})`; };
// Телефон стоймя: лист комнаты закрывает низ экрана, макет под ним приподнимается (sheet.js)
const tall = () => matchMedia('(max-width:899px) and (orientation:portrait)').matches;
Object.assign(rig.style, { width: FRAME[0] + 'px', height: FRAME[1] + 'px' });

function place() {
  const [x0, y0, x1, y1] = MODEL, w = planStage.clientWidth;
  const k = (innerWidth < 900 ? w : Math.min(w, innerWidth * PLACE.wide, PLACE.max)) / (x1 - x0);
  planStage.style.height = (y1 - y0) * k + 'px';
  Object.assign(view, { k, x: (w - (x0 + x1) * k) / 2, y: -y0 * k });
  lifted = 0;
  rig.style.transition = 'none'; // на свои места сразу, плавно едет только подъём под лист
  if (shown) lift(shown); else apply();
  rig.offsetWidth;
  rig.style.transition = '';
  fitLive();
}
// Страницу двинули дальше: лист уходит сразу, чтобы прокрутка не казалась зависшей
addEventListener('scroll', () => { if (Math.abs(scrollY - sheetAt) > 40) closeSheet(true); }, { passive: true });
addEventListener('resize', place);
// --- Комнаты: контуры лежат в странице, отклик есть с первого касания ---------------------------
const SCALE = 1.5;
const [CX, CY, CW, CH] = CROP;
glow.width = CW * SCALE; glow.height = CH * SCALE;
Object.assign(glow.style, { left: CX + 'px', top: CY + 'px', width: CW + 'px', height: CH + 'px' });
const ctx = glow.getContext('2d');
ctx.setTransform(SCALE, 0, 0, SCALE, -CX * SCALE, -CY * SCALE);
const lit = new Image();
const litReady = () => lit.complete && lit.naturalWidth > 0;

function poly(flat) {
  const p = new Path2D();
  flat.forEach((v, i) => { if (i % 2) (i === 1 ? p.moveTo(flat[0], v) : p.lineTo(flat[i - 1], v)); });
  p.closePath();
  return p;
}
const rooms = ROOMS.map(([id, top, floor]) => {
  const all = poly(top);
  all.addPath(poly(floor));
  return { id, top, floor, line: poly(top), all, a: 0, on: false };
});
const byId = new Map(rooms.map((r) => [r.id, r]));

function inside(flat, x, y) {
  let hit = false;
  for (let i = 0, j = flat.length - 2; i < flat.length; j = i, i += 2) {
    if ((flat[i + 1] > y) !== (flat[j + 1] > y) && x < flat[i] + (flat[j] - flat[i]) * (y - flat[i + 1]) / (flat[j + 1] - flat[i + 1])) hit = !hit;
  }
  return hit;
}
function dist(flat, x, y) {
  let best = Infinity;
  for (let i = 0, j = flat.length - 2; i < flat.length; j = i, i += 2) {
    const ax = flat[j], ay = flat[j + 1], dx = flat[i] - ax, dy = flat[i + 1] - ay;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    best = Math.min(best, Math.hypot(x - ax - u * dx, y - ay - u * dy));
  }
  return best;
}
// Промах прощается: в коридоре и рядом со зданием загорается ближайшая комната
function roomAt(x, y, k) {
  const hit = rooms.find((r) => inside(r.floor, x, y)) || rooms.find((r) => inside(r.top, x, y));
  if (hit) return hit;
  let best = null, d = inside(OUTER, x, y) ? Infinity : 26 / k;
  for (const r of rooms) {
    const v = Math.min(dist(r.floor, x, y), dist(r.top, x, y));
    if (v < d) { d = v; best = r; }
  }
  return best;
}

// Загорается за 0,1 секунды, гаснет за 0,6 с замедлением
let running = false, last = 0;
function frame(now) {
  const dt = Math.max(0, Math.min(now - last, 50));
  last = now;
  ctx.clearRect(CX, CY, CW, CH);
  let busy = false;
  for (const r of rooms) {
    if (r.on) r.a = still ? 1 : Math.min(1, r.a + dt / 100);
    else if (r.a) { r.a = still ? 0 : r.a * Math.exp(-dt / 150); if (r.a < .012) r.a = 0; }
    if (r.on ? r.a < 1 : r.a > 0) busy = true;
    if (r.a > 0) {
      ctx.save();
      ctx.globalAlpha = r.a;
      ctx.clip(r.all);
      if (litReady()) ctx.drawImage(lit, CX, CY, CW, CH);
      else { ctx.fillStyle = 'rgba(255,176,96,.38)'; ctx.fill(r.all); }
      ctx.restore();
    }
  }
  // Тонкая светлая линия вдоль верха стен, толщина на экране постоянная
  for (const r of rooms) {
    if (r.a > .02) {
      ctx.globalAlpha = r.a;
      ctx.strokeStyle = '#ffe2bd';
      ctx.lineWidth = 1.6 / view.k;
      ctx.lineJoin = 'round';
      ctx.stroke(r.line);
    }
  }
  ctx.globalAlpha = 1;
  if (drawNudge(now)) busy = true;
  if (busy) requestAnimationFrame(frame); else running = false;
}
function wake() {
  if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
}

let hot = null, shown = null, lifted = 0, sheetAt = Infinity;
function setHot(r) {
  if (r === hot) return;
  if (hot && hot !== shown) hot.on = false;
  hot = r;
  if (r) r.on = true;
  wake();
}

// --- Палец и мышь. Страницу прокручивает сам браузер, нажатие открывает комнату ------------
function point(e) {
  const b = rig.getBoundingClientRect(), k = b.width / FRAME[0];
  return roomAt((e.clientX - b.left) / k, (e.clientY - b.top) / k, k);
}
rig.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'mouse') return;
  setHot(point(e));
  if (hot) hot.a = 1; // палец: комната горит сразу, без нарастания
});
rig.addEventListener('pointermove', (e) => {
  setHot(point(e));
  if (e.pointerType === 'mouse') rig.classList.toggle('over', !!hot); // рука только над комнатой
});
['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => rig.addEventListener(n, () => setHot(null)));
rig.addEventListener('click', (e) => {
  const r = point(e);
  if (r) openSheet(r);
});

// Клавиатура: стрелки идут по комнатам, Enter открывает лист
let kbd = -1;
rig.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    e.preventDefault();
    kbd = (kbd + (e.key === 'ArrowRight' ? 1 : rooms.length - 1) + (kbd < 0 && e.key === 'ArrowLeft' ? 1 : 0)) % rooms.length;
    setHot(rooms[kbd]);
    $('#said').textContent = t().position(kbd + 1, rooms.length);
  } else if (e.key === 'Enter' && hot) openSheet(hot);
});
rig.addEventListener('focus', () => { if (rig.matches(':focus-visible')) setHot(rooms[Math.max(kbd, 0)]); });
rig.addEventListener('blur', () => setHot(null));

// --- Лист комнаты --------------------------------------------------------------------------
// Настоящие снимки офисов этого здания. Пока своего снимка у комнаты нет, номер комнаты выбирает один из них
const OFFICES = ['office-window', 'office-corner', 'office-blinds', 'office-narrow', 'office-glass'];
// Что известно про отдельную комнату. Цена и размер появятся в листе сами, как записать, в README.
// Свой снимок: photo с именем файла из site/img и words со своей подписью, слова для неё добавить в TEXT, как у переговорной
const KNOWN = { 31: { photo: 'meeting-room', words: 'meeting' } };

function fillSheet(r) {
  const info = KNOWN[r.id] || {}, words = t()[info.words || 'office'], photo = info.photo || OFFICES[r.id % OFFICES.length];
  const img = $('#room-img'), facts = $('#room-facts'), note = $('#room-note');
  img.src = `img/${photo}-800.webp`; // снимок грузится только здесь, при открытии листа
  img.alt = t().alt[photo] || t().any;
  $('#room-caption').textContent = words.caption;
  $('#room-title').textContent = info.price && !info.words ? t().known : words.title;
  facts.textContent = [info.price, info.size].filter(Boolean).join(', ');
  facts.hidden = !facts.textContent;
  note.textContent = words.note || '';
  note.hidden = !words.note;
}
// Комната не должна оказаться под листом
function lift(r) {
  const low = Math.max(...r.floor.filter((_, i) => i % 2)) * view.k + view.y + lifted + planStage.getBoundingClientRect().top;
  const room = innerHeight - sheet.offsetHeight - 12;
  const by = tall() && low > room ? low - room : 0;
  view.y += lifted - by;
  lifted = by;
  apply();
}
function openSheet(r) {
  if (shown && shown !== r) shown.on = false;
  shown = r;
  r.on = true;
  fillSheet(r);
  if (!sheet.open) {
    sheet.show();
    sheetAt = scrollY;
    history.pushState({ sheet: 1 }, ''); // кнопка «Назад» на телефоне закрывает лист, а не уводит с сайта
  }
  lift(r);
  wake();
}
// keep: лист закрыла прокрутка или сам «Назад», возвращаться по истории не надо, страница прыгнула бы
function closeSheet(keep) {
  if (!shown) return;
  shown.on = shown === hot;
  shown = null;
  sheetAt = Infinity;
  if (sheet.open) sheet.close();
  view.y += lifted;
  lifted = 0;
  apply();
  if (kbd >= 0) rig.focus({ preventScroll: true }); else rig.blur();
  if (!keep && history.state?.sheet) history.back();
  wake();
}
$('#close').addEventListener('click', () => closeSheet());
addEventListener('popstate', () => closeSheet(true));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { closeSheet(); $('#menu').open = false; }
});

// --- Заявка на первом экране ------------------------------------------------------------------------------------
// Вариант now (V и Рома 09.11, как на Exit 168): имя и телефон не спрашиваем — в США звонок с незнакомого номера считают
// спамом, поэтому человек пишет или звонит сам. Три кнопки: WhatsApp и SMS с готовым текстом на языке сайта, звонок.
// Вариант checklist (<form data-send="brevo">): почта за чек-лист уходит в Brevo
const lead = $('#lead');
// Ловушка для ботов: человек это поле не видит и не заполняет, Brevo и сервис броней молча выбрасывают заявку с ним
lead.insertAdjacentHTML('beforeend', '<input name="website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">');

if (lead.dataset.send === 'brevo') {
  const email = lead.email, bad = $('#lead-bad-email'), leadOff = $('#lead-off'), leadSent = $('#lead-sent'), book = $('#book');
  const ok = () => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
  const sayBad = (b) => {
    email.parentElement.classList.toggle('bad', b);
    bad.hidden = !b;
    if (b) email.setAttribute('aria-invalid', 'true'); else email.removeAttribute('aria-invalid');
  };
  email.addEventListener('input', () => { email.parentElement.classList.toggle('good', ok()); if (ok()) sayBad(false); });
  // Brevo шлёт письмо подтверждения, после него кладёт почту в список «Madison — чек-лист» и шлёт письмо с чек-листом.
  // Форма своего языка — content/texts.toml, [form] brevo
  lead.addEventListener('submit', (e) => {
    e.preventDefault();
    leadOff.hidden = true;
    sayBad(!ok());
    if (!ok()) { email.focus(); return; }
    const f = new FormData();
    f.append('EMAIL', email.value.trim());
    if (lead.consent.checked) f.append('OPT_IN', '1');   // галочка «присылайте письма»; без неё придут только подтверждение и чек-лист
    f.append('LANG', root.lang);
    f.append('HERO_VARIANT', hero);
    f.append('email_address_check', lead.website.value);
    f.append('locale', root.lang);
    book.disabled = true;
    fetch(({ ru: 'https://9c25def2.sibforms.com/serve/MUIFAEbyTVt7ywNddCrs_UCoRupHbwjE6yWvZfHa7S8n8auxfFWsfacfJ20WXTSTvMqsPxrKY2Rbq7CJu6cdiD2zppluwlhlio56rT6ZcoMOq7cwE5E-d9t-KfcfVURsPKnjth5h8Ku0IuVqKqy4yF5_e7FgFp5nIDhqlpEc8FCu35TZRaDWts1jU0xcOYvFOyfj67P7SKhyWhyjDw==', en: '', es: '' })[root.lang] + '?isAjax=1', { method: 'POST', body: f })
      .then((r) => r.json()).then((r) => {
        if (!r.success) throw r;
        goal('lead');
        lead.classList.add('done');   // форма прячется, на её месте #lead-sent
        leadSent.hidden = false;
        leadSent.focus({ preventScroll: true });
        leadSent.scrollIntoView({ block: 'nearest' });
      }).catch(() => { leadOff.hidden = false; book.disabled = false; leadOff.scrollIntoView({ block: 'nearest' }); });
  });
} else {
  const SAY = {
    ru: { hi: 'Здравствуйте! Интересует офис на 5345 Madison Ave, хочу посмотреть.', when: 'Удобно посмотреть: ', copied: 'Скопировано', failed: 'Не получилось скопировать', qr: 'QR-код: WhatsApp с вашим сообщением' },
    en: { hi: "Hi! I'm interested in renting an office at 5345 Madison Ave and would like to schedule a tour.", when: 'Best time for me: ', copied: 'Copied', failed: "Couldn't copy", qr: 'QR code that opens WhatsApp with your message' },
    es: { hi: 'Hola, me interesa rentar una oficina en 5345 Madison Ave y me gustaría ir a verla.', when: 'Me queda bien: ', copied: 'Copiado', failed: 'No se pudo copiar', qr: 'Código QR que abre WhatsApp con su mensaje' },
  };
  // Экраны по видам дела (?hero=church и др.) и страница /dealer: своё готовое сообщение, хозяин сразу видит, кто пишет
  const OWN = {
    ru: { church: 'Здравствуйте! Интересует зал для церкви на 5345 Madison Ave, хочу посмотреть.', lawyer: 'Здравствуйте! Ищу офис для юридической практики на 5345 Madison Ave, хочу посмотреть.', realtor: 'Здравствуйте! Ищу офис для брокерской или страхового агентства на 5345 Madison Ave, хочу посмотреть.', salon: 'Здравствуйте! Ищу кабинет под салон красоты на 5345 Madison Ave, хочу посмотреть.', therapy: 'Здравствуйте! Ищу кабинет для приёма клиентов на 5345 Madison Ave, хочу посмотреть.', studio: 'Здравствуйте! Ищу комнату под студию на 5345 Madison Ave, хочу посмотреть.', trucking: 'Здравствуйте! Ищу офис под диспетчерскую на 5345 Madison Ave, хочу посмотреть.', dealer: 'Здравствуйте! Интересует офис под лицензию дилера на 8500 Fruitridge Rd, хочу посмотреть.' },
    en: { church: "Hi, I'm interested in the church space at 5345 Madison Ave. When could I come take a look?", lawyer: "Hi, I'm an attorney looking for office space at 5345 Madison Ave. When could I come see it?", realtor: "Hi, I'm looking for office space for my agency at 5345 Madison Ave. When could I come see it?", salon: "Hi, I'm looking for a beauty suite at 5345 Madison Ave. When could I come see it?", therapy: "Hi, I'm looking for an office for my practice at 5345 Madison Ave. When could I come see it?", studio: "Hi, I'm looking for studio space at 5345 Madison Ave. When could I come see it?", trucking: "Hi, I'm looking for a dispatch office at 5345 Madison Ave. When could I come see it?", dealer: "Hi, I'm interested in the dealer license office at 8500 Fruitridge Rd. When could I come take a look?" },
    es: { church: 'Hola, me interesa el local para iglesia en 5345 Madison Ave. ¿Cuándo podría ir a verlo?', lawyer: 'Hola, busco una oficina para mi práctica legal en 5345 Madison Ave. ¿Cuándo podría ir a verla?', realtor: 'Hola, busco una oficina para mi agencia en 5345 Madison Ave. ¿Cuándo podría ir a verla?', salon: 'Hola, busco una suite para mi negocio de belleza en 5345 Madison Ave. ¿Cuándo podría ir a verla?', therapy: 'Hola, busco un consultorio para mi práctica en 5345 Madison Ave. ¿Cuándo podría ir a verlo?', studio: 'Hola, busco un espacio para estudio en 5345 Madison Ave. ¿Cuándo podría ir a verlo?', trucking: 'Hola, busco una oficina de despacho en 5345 Madison Ave. ¿Cuándo podría ir a verla?', dealer: 'Hola, me interesa la oficina para licencia de concesionario en 8500 Fruitridge Rd. ¿Cuándo podría ir a verla?' },
  };
  // Готовое сообщение; «когда удобно» необязательно, пустое просто не попадает в текст
  const message = () => {
    const s = SAY[root.lang], when = lead.when.value.trim(), hi = OWN[root.lang][hero] || s.hi;
    return when ? `${hi}\n${s.when}${when}` : hi;
  };
  const wa = () => waLink(message());
  const sms = () => `sms:+19169144407?&body=${encodeURIComponent(message())}`;
  // На компьютере wa.me лишь предлагает поставить приложение, а SMS с компьютера почти не уходит (Exit 168, 09.11).
  // Поэтому там вместо перехода панель: QR-код для камеры телефона, «Скопировать заявку», WhatsApp на компьютере и номер
  const desktop = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const panel = $('#lead-desk');
  // Уведомление в Telegram через сервис броней ([form] send_to): какой кнопкой и когда удобно, без телефона клиента.
  // keepalive и text/plain (без предварительного запроса CORS): на телефоне страница уходит в фон, пока открывается WhatsApp
  // Локальная копия (http) ничего не шлёт: проба черновика не попадает в группу
  // Откуда пришёл человек (V, 22.11): метки ссылки (gclid — реклама Google, fbclid — Facebook/Instagram, utm) и сайт,
  // с которого перешли. Берём при первом заходе во вкладке: дальше адрес может смениться. Разбирает сервис броней
  const from = (() => {
    try { const k = sessionStorage.getItem('from'); if (k) return JSON.parse(k); } catch (e) {}
    const q = new URLSearchParams(location.search);
    let ref = ''; try { ref = new URL(document.referrer).hostname; } catch (e) {}
    const f = { source: q.get('utm_source') || '', medium: q.get('utm_medium') || '', gclid: q.has('gclid') || q.has('gbraid') || q.has('wbraid'),
      fbclid: q.has('fbclid'), ref: ref === location.hostname ? '' : ref };
    try { sessionStorage.setItem('from', JSON.stringify(f)); } catch (e) {}
    return f;
  })();
  const notify = (via) => location.protocol === 'https:' && fetch('https://exit168-booking.exit168.workers.dev/madison-lead', {
    method: 'POST', keepalive: true, headers: { 'Content-Type': 'text/plain' },
    body: JSON.stringify({ via, when: lead.when.value.trim(), website: lead.website.value, hero, lang: root.lang, from }),
  }).catch(() => {});
  // Адрес ссылки ставится прямо в нажатии: браузер переходит по нему после обработчика, так WhatsApp открывается
  // синхронно, без блокировки всплывающих окон (грабли Exit 168, 09.11)
  $$('#lead [data-via]').forEach((a) => a.addEventListener('click', (e) => {
    const via = a.dataset.via;
    if (via === 'whatsapp') a.href = wa();
    if (via === 'sms') a.href = sms();
    goal('lead', via);
    notify(via);
    if (desktop && via !== 'call') { e.preventDefault(); showDesk(); }
  }));

  // QR-код: библиотека qrcode-generator 2.0.4 (MIT, site/qrcode.js) грузится только при первом открытии панели
  let qrLoad = null;
  const loadQr = () => qrLoad ||= new Promise((ok, fail) => {
    const s = document.createElement('script');
    s.src = 'qrcode.js';
    s.onload = ok;
    s.onerror = () => { qrLoad = null; fail(); };
    document.head.append(s);
  });
  function showDesk() {
    $('#lead-here').href = wa();
    loadQr().then(() => {
      const qr = qrcode(0, 'L');
      qr.addData(wa());
      qr.make();
      $('#lead-qr').innerHTML = qr.createSvgTag({ cellSize: 4, margin: 0, scalable: true, alt: SAY[root.lang].qr });
    }, () => {}).finally(() => {
      panel.hidden = false;
      panel.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
    });
  }
  // Текст в панели меняется вместе с полем «когда удобно»
  lead.when.addEventListener('input', () => { if (!panel.hidden) showDesk(); });
  // На кнопке «Скопировать заявку» на 2,5 с вместо подписи — «Скопировано» (подпись сама меняется с языком)
  const copy = $('#lead-copy'), [copyLabel, copied] = copy.children;
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(message());
      copied.textContent = SAY[root.lang].copied;
    } catch {
      copied.textContent = SAY[root.lang].failed;
    }
    copyLabel.hidden = true;
    setTimeout(() => { copyLabel.hidden = false; copied.textContent = ''; }, 2500);
  });
  lead.addEventListener('submit', (e) => e.preventDefault());   // Enter в поле «когда удобно» страницу не перезагружает
}
// --- Цвет страницы перетекает вместе с прокруткой, как у Žít Braník: пока следующая секция поднимается от низа экрана до TONE.end его высоты,
// поле постепенно переходит в её цвет. Текст берёт её цвет на середине пути (CSS доводит его за .5 с), иначе на миг поле и текст совпали бы.
// Пары цветов у секций в site/design/settings.css (data-tone), здесь только смешивание ---
const TONE = { end: .3 };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.trim().slice(i, i + 2), 16));
const toned = $$('section[data-tone], header[data-tone]').map((s) => {
  const cs = getComputedStyle(s);
  return { s, name: s.dataset.tone, bg: hex(cs.getPropertyValue('--bg')), ink: cs.getPropertyValue('--ink').trim() };
});
function toneFrame() {
  let bg = toned[0].bg, ink = toned[0].ink, name = toned[0].name;
  for (const t of toned.slice(1)) {
    const v = Math.min(1, Math.max(0, (innerHeight - t.s.getBoundingClientRect().top) / (innerHeight * (1 - TONE.end))));
    if (!v) break;
    const k = v * v * (3 - 2 * v);
    bg = bg.map((c, i) => c + (t.bg[i] - c) * k);
    if (v >= .5) { ink = t.ink; name = t.name; }
  }
  body.style.setProperty('--bg', `rgb(${bg.map(Math.round).join(',')})`);
  body.style.setProperty('--ink', ink);
  body.dataset.tone = name;
}
let toneQueued = false;
addEventListener('scroll', () => {
  if (toneQueued) return;
  toneQueued = true;
  requestAnimationFrame(() => { toneQueued = false; toneFrame(); });
}, { passive: true });
addEventListener('resize', toneFrame);
toneFrame();
// --- Страница ниже плана: снимок растёт и отстаёт от страницы, строки выезжают. Числа сняты с оригинала, research/дизайн/ОРИГИНАЛ-как-устроен.md -----
const growing = $$('.grow');
const toEase = (v) => 1 - (1 - v) ** 3;

// Большой снимок растёт с 66% (на телефоне с 88%), пока его середина идёт от края экрана до 45% высоты, и движется чуть медленнее страницы
function flowFrame() {
  growing.forEach((f) => {
    const height = f.offsetHeight, centre = f.parentElement.getBoundingClientRect().top + height / 2;
    if (centre < -height || centre > innerHeight + height * 1.5) return;
    const from = innerHeight + height * .33, to = innerHeight * .45, small = innerWidth < 900 ? .88 : .66;
    const grown = Math.min(1, Math.max(0, (from - centre) / (from - to)));
    f.style.transform = `translate3d(0,${((centre - innerHeight / 2) * .045).toFixed(1)}px,0) scale(${(small + (1 - small) * grown).toFixed(4)})`;
  });
}
// Снимок полосами (.sliced): полосы стоят со сдвигом вверх и вниз и сходятся в целый снимок, пока его середина идёт от низа экрана к середине
const slicedPhotos = $$('.sliced').map((f) => {
  const pic = f.querySelector('picture'), img = pic.querySelector('img'), n = innerWidth < 900 ? 5 : 7, bands = document.createElement('div');
  bands.className = 'bands';
  const strips = [...Array(n)].map((_, i) => {
    const s = document.createElement('i'), copy = document.createElement('img');
    copy.alt = '';
    copy.loading = 'lazy';
    copy.src = img.getAttribute('src');
    s.style.clipPath = `inset(0 ${(100 - (i + 1) * 100 / n - .05).toFixed(3)}% 0 ${(i * 100 / n).toFixed(3)}%)`;
    s.far = (i % 2 ? 1 : -1) * (.08 + .14 * ((i * .618) % 1));
    s.append(copy);
    bands.append(s);
    return s;
  });
  pic.append(bands);
  f.classList.add('cut');
  return { f, strips };
});
function sliceFrame() {
  slicedPhotos.forEach(({ f, strips }) => {
    const r = f.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) return;
    // Полосы сходятся к середине экрана, а снимок в самом низу страницы, который до середины не доедет, — к своему крайнему месту
    const centre = r.top + r.height / 2, last = centre - (document.documentElement.scrollHeight - innerHeight - scrollY);
    const v = Math.min(1, Math.max(0, (innerHeight - centre) / Math.max(1, innerHeight - Math.max(innerHeight * .5, last)))), left = 1 - toEase(v);
    strips.forEach((s) => { s.style.transform = `translate3d(0,${(s.far * r.height * left).toFixed(1)}px,0)`; });
  });
}
// Ворота: настоящий снимок в краске страницы (tools/duotone.py), разрезан на полосы, как вырезанные люди у Žít Braník. Полосы разъехались вверх и вниз
// и съезжаются в двор, пока сцена въезжает на экран, потом сцена ненадолго встаёт и ворота откатываются. Назад всё обратно
const room = $('.scene-room'), stage = $('.scene'), set = $('.set'), gateLayer = $('.gt');
let strips = null;
function cutScene() {
  const n = innerWidth < 900 ? 9 : 16;
  strips = [...Array(n)].map((_, i) => {
    const b = document.createElement('b');
    b.style.cssText = `left:${i * 100 / n}%;width:calc(${100 / n}% + 1px);background-size:${n * 100}% 100%;background-position:${i * 100 / (n - 1)}% 0`;
    const k = (i * .618) % 1;
    b.far = (i % 2 ? 1 : -1) * (.3 + .4 * k);
    b.from = ((i * .382) % 1) * .22;
    set.insertBefore(b, gateLayer);
    return b;
  });
  stage.classList.add('cut');
}
function sceneFrame() {
  const box = room.getBoundingClientRect();
  if (box.bottom < -innerHeight || box.top > innerHeight * 2) return;
  if (!strips) cutScene();
  // Ход 0..1: от края экрана снизу, где сцена появляется, до конца её остановки
  const tall = stage.offsetHeight, stop = parseFloat(getComputedStyle(stage).top) || 0;
  const p = Math.min(1, Math.max(0, (innerHeight - box.top) / Math.max(1, innerHeight - stop + box.height - tall)));
  strips.forEach((b) => {
    const left = 1 - toEase(Math.min(1, Math.max(0, (p - b.from) / .3)));
    b.style.transform = `translate3d(0,${(b.far * tall * left).toFixed(1)}px,0)`;
  });
  const open = Math.min(1, Math.max(0, (p - .6) / .35));
  gateLayer.style.transform = `translate3d(${(open * open * (3 - 2 * open) * 43).toFixed(2)}%,0,0)`;
  set.style.transform = `scale(${(1 + .05 * p).toFixed(4)})`;
}
if (!still) {
  let flowQueued = false;
  addEventListener('scroll', () => {
    if (flowQueued) return;
    flowQueued = true;
    requestAnimationFrame(() => { flowQueued = false; flowFrame(); sceneFrame(); sliceFrame(); });
  }, { passive: true });
  addEventListener('resize', () => { flowFrame(); sceneFrame(); sliceFrame(); });
  flowFrame();
  sceneFrame();
  sliceFrame();
}

// Строки выезжают снизу на свою высоту по очереди. Разбивка только на время движения, потом текст снова целый и переносится сам
function splitLines(e) {
  const whole = e.innerHTML, words = e.textContent.trim().split(' ');
  e.innerHTML = words.map((w) => `<span>${w}</span>`).join(' ');
  const rows = [];
  [...e.children].forEach((w, i) => {
    if (!rows.length || w.offsetTop > rows.at(-1).top + 4) rows.push({ top: w.offsetTop, words: [] });
    rows.at(-1).words.push(words[i]);
  });
  e.innerHTML = rows.map((r) => `<span class="ln">${r.words.join(' ')}</span>`).join(' ');
  return { whole, lines: [...e.children] };
}
const EASE = 'cubic-bezier(.165,.84,.44,1)';
function riseUp(block) {
  block.classList.remove('wait');
  if (block.matches('.acts')) {
    block.animate([{ transform: 'translateY(30px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1200, easing: EASE });
    return;
  }
  let n = 0;
  (block.matches('.rent') ? [...block.children] : [block]).forEach((e) => {
    const { whole, lines } = splitLines(e);
    const moves = lines.map((l) => l.animate(
      [{ transform: 'translateY(100%)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 800, delay: 100 * n++, easing: EASE, fill: 'backwards' },
    ));
    moves.at(-1).finished.then(() => { if (e.querySelector('.ln')) e.innerHTML = whole; }).catch(() => {});
  });
}
if (!still && 'IntersectionObserver' in window) {
  const rising = new IntersectionObserver((seen) => seen.forEach((s) => {
    if (!s.isIntersecting && s.boundingClientRect.top > 0) return;
    rising.unobserve(s.target);
    riseUp(s.target);
  }), { rootMargin: '0px 0px -10% 0px' });
  $$('.rise').forEach((e) => { e.classList.add('wait'); rising.observe(e); });
}
// --- Макет подъезжает: чуть вырастает, и в комнатах постепенно загорается свет. Всё считается только от прокрутки, сама она ничем не задерживается ---
// from размер макета в начале
const ARRIVE = { from: .9 };
const nearBox = $('#near');
let lightsOn = still ? 1 : 0;

function arrive() {
  const away = Math.max(0, plan.getBoundingClientRect().top);
  if (still) return;
  const near = Math.max(0, 1 - away / (innerHeight * .95));
  nearBox.style.transform = `scale(${(ARRIVE.from + (1 - ARRIVE.from) * toEase(near)).toFixed(4)})`;
  lightsOn = near;
}
let arriveQueued = false;
addEventListener('scroll', () => {
  if (arriveQueued) return;
  arriveQueued = true;
  requestAnimationFrame(() => { arriveQueued = false; arrive(); });
}, { passive: true });
addEventListener('resize', arrive);
arrive();
// --- Живой макет: свет идёт волной от комнаты к комнате, кроны сдвигаются от прокрутки, как объём при смене взгляда. Видеокарта считает один проход по видимой части кадра; нет видеокарты или «меньше движения», остаётся обычный снимок -----
// Настройка одной строкой. warm и cool множители к кадру со светом, coolShare доля комнат с прохладным светом, rest свет между волнами, strength сила, seconds за сколько волна возвращается в ту же комнату
const BREATH = { warm: [1.06, 1, .92], cool: [.66, .86, 1.3], coolShare: .12, rest: .12, strength: .9, seconds: 11 };
// Сдвиг самых высоких крон в точках кадра, когда макет на экран от своего места; sideways доля вбок. Низкие кроны сдвигаются меньше, пока страница стоит, стоят и деревья
const TREES = { px: 20, sideways: -.33 };

const LIVE_VERTEX = 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}';
const LIVE_FRAGMENT = `#ifdef GL_FRAGMENT_PRECISION_HIGH
  precision highp float;
  #else
  precision mediump float;
  #endif
  uniform sampler2D img, map, svet, mask;
  uniform vec4 box, crop;
  uniform vec3 warm, cool;
  uniform vec2 shift;
  uniform float beat, rest, strength, on;
  varying vec2 v;
  // Высота над землёй берётся только у деревьев: красный канал высота, зелёный где дерево
  float crown(vec2 p) {
    vec4 d = texture2D(map, p);
    return smoothstep(.5, .9, d.g) * max(0., d.r - .62) / .38; // стены рядом с кроной не гнутся
  }
  void main() {
    vec2 f = box.xy + vec2(v.x, 1. - v.y) * box.zw;
    vec2 q = f / vec2(${FRAME[0]}., ${FRAME[1]}.);
    // Луч идёт сверху вниз, пока не встретит крону: высокие части сдвигаются больше низких, край кроны не рвётся. Вся работа только рядом с деревьями
    if (texture2D(map, q).g + texture2D(map, q - shift).g > .02) {
      float h = 1., gap = 1. - crown(q - shift), low = 0., under = 0.;
      for (int i = 0; i < 6; i++) {
        low = h - 1. / 6.;
        under = low - crown(q - shift * low);
        if (under <= 0.) break;
        h = low;
        gap = under;
      }
      q -= shift * (h - (h - low) * gap / max(gap - under, .0001));
    }
    vec4 c = texture2D(img, q);
    vec2 r = (f - crop.xy) / crop.zw;
    if (r.x > 0. && r.y > 0. && r.x < 1. && r.y < 1.) {
      vec4 m = texture2D(mask, r);
      if (m.a > 0.) {
        float wave = .5 + .5 * sin(6.2832 * (beat - 2. * m.r));
        float amount = m.a * strength * (rest + (1. - rest) * wave * wave * wave) * smoothstep(m.r - .15, m.r + .15, on * 1.3 - .15);
        c.rgb = mix(c.rgb, texture2D(svet, r).rgb * mix(warm, cool, m.g), amount);
      }
    }
    gl_FragColor = c;
  }`;
let live; // пока не готов; null, когда без него

// У каждой комнаты своё место в волне: сверху вниз по зданию и чуть вразнобой. Красный канал это место в волне, зелёный прохладный свет
function roomMask() {
  const c = document.createElement('canvas');
  c.width = CW; c.height = CH;
  const g = c.getContext('2d');
  g.translate(-CX, -CY);
  rooms.forEach((r) => {
    const ys = r.floor.filter((_, i) => i % 2), down = (ys.reduce((a, b) => a + b) / ys.length - CY) / CH;
    const place = .8 * down + .2 * ((r.id * .618) % 1), cold = (r.id * .382) % 1 < BREATH.coolShare ? 255 : 0;
    g.fillStyle = `rgb(${Math.round(place * 255)},${cold},0)`;
    g.fill(r.all);
  });
  return c;
}

function makeLive(depth) {
  const canvas = document.createElement('canvas');
  canvas.className = 'alive';
  const gl = canvas.getContext('webgl', { antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
  if (!gl) return null;
  const program = gl.createProgram();
  [[gl.VERTEX_SHADER, LIVE_VERTEX], [gl.FRAGMENT_SHADER, LIVE_FRAGMENT]].forEach(([type, src]) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    gl.attachShader(program, s);
  });
  gl.bindAttribLocation(program, 0, 'a');
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = (name) => gl.getUniformLocation(program, name);
  [['img', rig.querySelector('img'), true], ['map', depth, false], ['svet', lit, false], ['mask', roomMask(), false]].forEach(([name, pic, clear], unit) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, clear);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pic);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(u(name), unit);
  });
  gl.uniform4f(u('crop'), CX, CY, CW, CH);
  gl.uniform3fv(u('warm'), BREATH.warm);
  gl.uniform3fv(u('cool'), BREATH.cool);
  gl.uniform1f(u('rest'), BREATH.rest);
  gl.uniform1f(u('strength'), BREATH.strength);
  // Телефон может отобрать видеопамять: тогда под холстом обычный снимок
  canvas.addEventListener('webglcontextlost', () => { canvas.remove(); live = null; });
  rig.insertBefore(canvas, glow);
  return { canvas, gl, uBox: u('box'), uShift: u('shift'), uBeat: u('beat'), uOn: u('on') };
}
// Холст только на сам макет с запасом, без пустых краёв кадра. Точек столько, сколько даёт сам кадр, остальное дорисует браузер
function fitLive() {
  if (!live) return;
  const m = 60, x0 = Math.max(0, MODEL[0] - m), y0 = Math.max(0, MODEL[1] - m);
  const w = Math.min(FRAME[0], MODEL[2] + m) - x0, h = Math.min(FRAME[1], MODEL[3] + m) - y0, sharp = Math.min(1, view.k * devicePixelRatio);
  Object.assign(live.canvas.style, { left: x0 + 'px', top: y0 + 'px', width: w + 'px', height: h + 'px' });
  live.canvas.width = Math.round(w * sharp);
  live.canvas.height = Math.round(h * sharp);
  live.gl.viewport(0, 0, live.canvas.width, live.canvas.height);
  live.gl.uniform4f(live.uBox, x0, y0, w, h);
}
let liveSeen = false, liveBefore = 0, treesNow = null;
function liveFrame(now) {
  if (!liveSeen || !live) return;
  requestAnimationFrame(liveFrame);
  if (now - liveBefore < 30) return; // тридцати кадров хватает, телефон не греется
  // Цель зависит только от положения прокрутки, сдвиг плавно её догоняет
  const treesAim = Math.max(-1, Math.min(1, plan.getBoundingClientRect().top / innerHeight)) * TREES.px;
  treesNow = treesNow === null ? treesAim : treesNow + (treesAim - treesNow) * (1 - .925 ** (Math.min(now - liveBefore, 50) / 16.7));
  liveBefore = now;
  live.gl.uniform2f(live.uShift, TREES.sideways * treesNow / FRAME[0], treesNow / FRAME[1]);
  live.gl.uniform1f(live.uBeat, (now / 1000 / BREATH.seconds) % 1);
  live.gl.uniform1f(live.uOn, lightsOn);
  live.gl.drawArrays(live.gl.TRIANGLES, 0, 3);
}
if (!still) {
  const depth = new Image();
  depth.src = 'img/maket-depth.webp';
  Promise.all([depth.decode(), new Promise((done) => lit.addEventListener('load', done, { once: true }))]).then(() => {
    live = makeLive(depth);
    if (!live) return;
    fitLive();
    new IntersectionObserver(([e]) => {
      const was = liveSeen;
      liveSeen = e.isIntersecting;
      if (liveSeen && !was) requestAnimationFrame(liveFrame);
    }).observe(plan);
  }).catch(() => { live = null; });
} else live = null;
// --- Подсказка без слов: сам макет показывает, что на комнату можно нажать. Комната загорается, чуть приподнимается, на ней расходится круг. Первое действие человека её выключает, остаётся дыхание ---
// ms одна комната, gap пауза между комнатами, total сколько комнат показать и замолчать, lift подъём и ring радиус круга в точках экрана
const NUDGE = { ms: 2100, gap: 1500, total: 8, lift: 7, ring: 46 };
let nudge = null, nudgesLeft = NUDGE.total, nudgeTimer = 0, nudgeBag = [];

const nudgeSeen = () => plan.getBoundingClientRect().top < innerHeight * .35 && plan.getBoundingClientRect().bottom > innerHeight * .65;
// Комнаты вперемешку: каждая покажется только после всех остальных, с листа и в углах не показываем
function nextNudge() {
  const b = rig.getBoundingClientRect(), k = b.width / FRAME[0], head = $('.plan-head').getBoundingClientRect();
  if (!nudgeBag.length) {
    nudgeBag = [...rooms];
    for (let i = nudgeBag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [nudgeBag[i], nudgeBag[j]] = [nudgeBag[j], nudgeBag[i]];
    }
  }
  for (let i = nudgeBag.length - 1; i >= 0; i--) {
    const r = nudgeBag[i], xs = r.floor.filter((_, n) => !(n % 2)), ys = r.floor.filter((_, n) => n % 2);
    const x = xs.reduce((a, c) => a + c) / xs.length, y = ys.reduce((a, c) => a + c) / ys.length;
    const sx = b.left + x * k, sy = b.top + y * k, reach = NUDGE.ring + 16;
    if (sx < reach || sx > innerWidth - reach || sy < Math.max(reach, tall() ? head.bottom + reach : 96) || sy > innerHeight - reach) continue;
    if (x - CX < reach / k || x > CX + CW - reach / k || y - CY < reach / k || y > CY + CH - reach / k) continue;
    nudgeBag.splice(i, 1);
    return { room: r, x, y };
  }
  nudgeBag = [];
  return null;
}
function playNudge() {
  clearTimeout(nudgeTimer);
  if (nudgesLeft <= 0 || live === null) return;
  const next = live && nudgeSeen() && !hot && !shown ? nextNudge() : null;
  if (!next) { nudgeTimer = setTimeout(playNudge, 700); return; }
  nudgesLeft--;
  nudge = { ...next, at: performance.now() };
  wake();
}
function hushNudge() {
  nudgesLeft = 0;
  clearTimeout(nudgeTimer);
}
// Рисует rooms.js в своём кадре, отвечает, идёт ли ещё движение
function drawNudge(now) {
  if (!nudge) return false;
  const age = (now - nudge.at) / NUDGE.ms;
  if (age >= 1) {
    nudge = null;
    if (nudgesLeft > 0) nudgeTimer = setTimeout(playNudge, NUDGE.gap);
    return false;
  }
  if (age < 0) return true;
  const { room, x, y } = nudge;
  // Быстро загорается, долго гаснет
  const glowAt = age < .2 ? toEase(age / .2) : 1 - (Math.max(0, age - .4) / .6) ** 2;
  const up = NUDGE.lift * glowAt / view.k;
  ctx.save();
  ctx.globalAlpha = glowAt * .4;
  ctx.fillStyle = '#1c0d04';
  ctx.fill(room.all);
  ctx.restore();
  ctx.save();
  ctx.translate(0, -up);
  ctx.globalAlpha = glowAt;
  ctx.save();
  ctx.clip(room.all);
  if (litReady()) ctx.drawImage(lit, CX, CY, CW, CH);
  ctx.globalCompositeOperation = 'screen'; // заметнее дышащих соседей
  ctx.fillStyle = 'rgba(255,190,120,.26)';
  ctx.fill(room.all);
  ctx.restore();
  ctx.strokeStyle = '#ffe2bd';
  ctx.lineWidth = 1.6 / view.k;
  ctx.lineJoin = 'round';
  ctx.stroke(room.line);
  ctx.restore();
  // Круг расходится как от касания, начинается, когда комната уже загорелась
  const spread = Math.max(0, (age - .14) / .62);
  if (spread > 0 && spread < 1) {
    ctx.save();
    ctx.globalAlpha = (1 - spread) ** 1.5 * .9;
    ctx.strokeStyle = '#fff4e4';
    ctx.lineWidth = 2 / view.k;
    ctx.beginPath();
    ctx.arc(x, y - up, (10 + (NUDGE.ring - 10) * toEase(spread)) / view.k, 0, 6.2832);
    ctx.stroke();
    ctx.restore();
  }
  return true;
}
// Человек сам взялся за макет: мышь над ним, нажатие или стрелки. Прокрутка не считается
rig.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') hushNudge(); });
rig.addEventListener('click', hushNudge);
rig.addEventListener('keydown', hushNudge);
if (!still) {
  let started = false;
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !started) { started = true; nudgeTimer = setTimeout(playNudge, 500); }
  }, { threshold: .4 }).observe(planStage);
}
// --- Мелочи: меню закрывается, рамка остаётся только для клавиатуры ------------------------------
$$('.drop a').forEach((a) => a.addEventListener('click', () => { a.closest('details').open = false; }));
document.addEventListener('click', (e) => {
  $$('details.menu').forEach((d) => { if (!d.contains(e.target)) d.open = false; });
  // После tel: окно получает фокус обратно, и браузер рисует рамку; при нажатии мышью или пальцем фокус снимаем
  if (e.detail > 0) { const f = e.target.closest('a,button,summary'); if (f) f.blur(); }
});

// --- Старт ---------------------------------------------------------------------------------
setLang(startLang);   // язык выбран в site/page.html, до первого экрана
if (document.fonts) document.fonts.ready.then(place);
// Тяжёлый свет грузится после первого экрана
addEventListener('load', () => setTimeout(() => { lit.src = 'img/maket-svet.webp'; }, 300));
