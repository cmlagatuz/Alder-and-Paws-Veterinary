'use strict';

const get = (id) => document.getElementById(id);
const { clinic, articles, services, team } = ALC;
const menu = get('menu-toggle');
const nav = get('navigation');
const form = get('booking-form');
const booking = get('booking-modal');
const info = get('info');
const gallery = get('gallery-modal');
const send = get('send-booking');
const edit = get('edit-booking');
const feedback = get('booking-feedback');
const status = get('booking-status');
const dateField = form.elements.date;
const timeField = form.elements.time;
const navMode = matchMedia('(max-width: 1040px)');
const openers = new WeakMap();
let galleryIndex = 0;
let busy = false;
let receipt = null;
let request = null;
let toastTimer;
let pendingAttempt;
const svg = (name) =>
  '<svg class="icon" aria-hidden="true"><use href="#i-' +
  name +
  '"></use></svg>';

function setMenu(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute(
    'aria-label',
    open ? 'Close navigation' : 'Open navigation'
  );
  menu.innerHTML = svg(open ? 'close' : 'menu');
}

menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
nav.addEventListener('click', (event) => {
  if (event.target.closest('a')) setMenu(false);
});
navMode.addEventListener('change', () => setMenu(false));
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.querySelectorAll('nav a:not(.button)').forEach((link) => {
  link.addEventListener('click', () => {
    nav.querySelector('[aria-current]')?.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'location');
  });
});

function openDialog(dialog, trigger) {
  if (dialog.open) return;
  if (trigger && typeof trigger.focus === 'function')
    openers.set(dialog, trigger);
  dialog.showModal();
  dialog.scrollTop = 0;
}

for (const dialog of document.querySelectorAll('dialog')) {
  dialog.addEventListener('click', (event) => {
    if (event.target.closest('[data-dismiss]') && !(dialog === booking && busy))
      dialog.close();
  });
  dialog.addEventListener('close', () => {
    const opener = openers.get(dialog);
    openers.delete(dialog);
    if (opener?.getClientRects().length) opener.focus({ preventScroll: true });
    else if (navMode.matches) menu.focus({ preventScroll: true });
  });
}
booking.addEventListener('cancel', (event) => {
  if (busy) event.preventDefault();
});

function notify(message) {
  const toast = get('toast');
  clearTimeout(toastTimer);
  toast.hidden = false;
  toast.textContent = message;
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 4300);
}

function populateClinic() {
  for (const item of document.querySelectorAll('[data-clinic]')) {
    const value = clinic[item.dataset.clinic];
    item.textContent = value;
    if (item.dataset.clinic === 'addressLabel') item.hidden = !value;
  }
  document.querySelectorAll('[data-sample]').forEach((item) => {
    item.hidden = !clinic.isSample;
  });
  get('year').textContent = new Date().getFullYear();
  get('email-link').href = 'mailto:' + clinic.email;
  get('load-map').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.title = 'Google Map for ' + clinic.mapQuery;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    frame.src =
      'https://www.google.com/maps?output=embed&q=' +
      encodeURIComponent(clinic.mapQuery);
    get('load-map').closest('.map-placeholder').replaceWith(frame);
    frame.focus();
  });
  document.querySelector('[data-directions]').href =
    'https://www.google.com/maps/search/?api=1&query=' +
    encodeURIComponent(clinic.mapQuery);
  for (const link of document.querySelectorAll('[data-contact]')) {
    const kind = link.dataset.contact;
    const value = clinic[kind];
    if (!value) {
      link.addEventListener('click', (event) => {
        event.preventDefault();
        notify(
          kind === 'phone'
            ? 'The clinic phone number is pending.'
            : link.textContent.trim() +
                ' will be available when the clinic adds its link.'
        );
      });
      continue;
    }
    if (kind === 'phone') {
      link.href = 'tel:' + value.replace(/[^+\d]/g, '');
    } else {
      link.href =
        kind === 'whatsapp'
          ? 'https://wa.me/' + value.replace(/\D/g, '')
          : value;
      link.target = '_blank';
      link.rel = 'noopener';
    }
  }
  if (clinic.phone)
    document.querySelector('.utility a').href = get('phone-link').href;
}

function showInfo(title, category, paragraphs, trigger, selectedService) {
  get('info-title').textContent = title;
  get('info-category').textContent = category;
  get('info-body').replaceChildren(
    ...paragraphs.map((text) => {
      const paragraph = document.createElement('p');
      paragraph.textContent = text;
      return paragraph;
    })
  );
  const actions = get('info-actions');
  actions.replaceChildren();
  if (selectedService) {
    const button = document.createElement('button');
    button.className = 'button primary';
    button.type = 'button';
    button.innerHTML =
      selectedService === 'emergency'
        ? svg('phone') + ' Clinic contact'
        : svg('calendar') + ' Book this service';
    button.addEventListener('click', () => {
      info.close();
      if (selectedService === 'emergency') {
        get('contact').scrollIntoView();
        get('phone-link').focus({ preventScroll: true });
        return;
      }
      launchBooking(trigger, selectedService);
    });
    actions.append(button);
  }
  openDialog(info, trigger);
}

document.querySelectorAll('[data-service]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const service = services.find((item) => item.id === link.dataset.service);
    showInfo(
      service.title,
      'Veterinary services',
      [service.summary, service.detail],
      link,
      service.id
    );
  });
});
document.querySelectorAll('[data-article]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    const article = articles.find((item) => item.id === link.dataset.article);
    showInfo(
      article.title,
      article.category,
      [article.summary, article.body],
      link
    );
  });
});
get('privacy-open').addEventListener('click', (event) => {
  event.preventDefault();
  showInfo(
    'Booking privacy',
    'Appointment requests',
    [
      'The contact and appointment details you submit are stored so authorized clinic staff can respond and arrange your visit.',
      'Contact the clinic for questions about your information. Share only the details needed to arrange this visit.'
    ],
    event.currentTarget
  );
});

const galleryLinks = [...document.querySelectorAll('[data-gallery]')];
function showPhoto(index) {
  galleryIndex = (index + galleryLinks.length) % galleryLinks.length;
  const link = galleryLinks[galleryIndex];
  get('gallery-modal-title').textContent = link.nextElementSibling.textContent;
  get('gallery-image').src = link.href;
  get('gallery-image').alt = link.querySelector('img').alt;
  get('gallery-count').textContent =
    galleryIndex + 1 + ' / ' + galleryLinks.length;
}
galleryLinks.forEach((link, index) =>
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showPhoto(index);
    openDialog(gallery, link);
  })
);
get('gallery-prev').addEventListener('click', () =>
  showPhoto(galleryIndex - 1)
);
get('gallery-next').addEventListener('click', () =>
  showPhoto(galleryIndex + 1)
);
gallery.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowLeft') showPhoto(galleryIndex - 1);
  if (event.key === 'ArrowRight') showPhoto(galleryIndex + 1);
});

function showStep(step) {
  const panels = [form, get('review-panel'), get('success-panel')];
  panels.forEach((panel, index) => {
    panel.hidden = index !== step;
  });
  booking.querySelectorAll('.steps li').forEach((item, index) => {
    if (index === step) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  booking.scrollTop = 0;
  if (step) panels[step].querySelector('h3').focus({ preventScroll: true });
}

function displayTime(value) {
  const [hour, minute] = value.split(':').map(Number);
  return (
    (hour % 12 || 12) +
    ':' +
    String(minute).padStart(2, '0') +
    (hour < 12 ? ' AM' : ' PM')
  );
}

function displayDate(value) {
  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'long',
    timeZone: 'UTC'
  }).format(new Date(value + 'T12:00:00Z'));
}

function refreshTimes() {
  const clock = clinicClock();
  dateField.min = clock.date;
  dateField.max = bookingLimit(clock.date);
  const available = bookingTimes(dateField.value, clock);
  const selected = timeField.value;
  dateField.setCustomValidity(
    dateField.value && !available.length
      ? 'Choose an open clinic day with a future time within the next 90 days.'
      : ''
  );
  timeField.replaceChildren(
    new Option(
      available.length ? 'Select a time' : 'Choose an available date first',
      ''
    )
  );
  available.forEach((time) =>
    timeField.add(new Option(displayTime(time), time))
  );
  if (available.includes(selected)) timeField.value = selected;
}

dateField.addEventListener('change', refreshTimes);
function launchBooking(trigger, selectedService) {
  if (receipt) {
    form.reset();
    showStep(0);
    request = null;
    receipt = null;
  }
  if (selectedService && !busy) {
    form.elements.service.value = selectedService;
    showStep(0);
  }
  refreshTimes();
  openDialog(booking, trigger);
}

document.querySelectorAll('[data-book]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    launchBooking(link);
  });
});

const reviewFields = [
  ['Name', 'name'],
  ['Email', 'email'],
  ['Phone', 'phone'],
  ['Pet name', 'petName'],
  ['Animal type', 'animal'],
  ['Breed', 'breed'],
  ['Age', 'age'],
  ['Gender', 'gender'],
  ['Service', 'service'],
  ['Veterinarian', 'vet'],
  ['Preferred date', 'date'],
  ['Preferred time (' + clinic.timeAbbreviation + ')', 'time'],
  ['Reason for visit', 'reason'],
  ['Additional notes', 'notes']
];
function reviewValue(key, data) {
  if (key === 'date') return displayDate(data.date);
  if (key === 'time') return displayTime(data.time);
  if (key === 'service')
    return services.find((item) => item.id === data.service).title;
  if (key === 'vet')
    return team.find((item) => item.id === data.vet)?.name || 'No preference';
  return data[key] || '—';
}

form.addEventListener('input', (event) => event.target.setCustomValidity?.(''));
form.addEventListener('submit', (event) => {
  event.preventDefault();
  refreshTimes();
  for (const input of form.querySelectorAll(
    'input[required], textarea[required]'
  )) {
    if (input.type !== 'date' && !input.value.trim())
      input.setCustomValidity('Enter a value for this field.');
  }
  const digits = form.elements.phone.value.replace(/\D/g, '');
  form.elements.phone.setCustomValidity(
    digits.length < 7 || digits.length > 16
      ? 'Enter a valid contact number.'
      : ''
  );
  if (form.elements.service.value === 'emergency') {
    form.elements.service.setCustomValidity(
      'For urgent concerns, contact an open veterinary hospital directly.'
    );
  }
  if (!form.reportValidity()) return;
  request = Object.fromEntries(
    [...new FormData(form)].map(([key, value]) => [key, value.trim()])
  );
  const details = get('review-data');
  details.replaceChildren(
    ...reviewFields.map(([label, key]) => {
      const row = document.createElement('div');
      const term = document.createElement('dt');
      const value = document.createElement('dd');
      term.textContent = label;
      value.textContent = reviewValue(key, request);
      row.append(term, value);
      return row;
    })
  );
  feedback.hidden = true;
  status.textContent = '';
  showStep(1);
});

edit.addEventListener('click', () => {
  showStep(0);
  refreshTimes();
  form.elements.name.focus({ preventScroll: true });
});

async function attemptId() {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(JSON.stringify(request))
  );
  const fingerprint = [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
  if (pendingAttempt?.fingerprint === fingerprint) return pendingAttempt.id;
  try {
    const saved = JSON.parse(sessionStorage.getItem('ap-booking-attempt'));
    if (saved?.fingerprint === fingerprint) return saved.id;
  } catch {}
  pendingAttempt = { fingerprint, id: crypto.randomUUID() };
  try {
    sessionStorage.setItem(
      'ap-booking-attempt',
      JSON.stringify(pendingAttempt)
    );
  } catch {}
  return pendingAttempt.id;
}

function setBusy(working) {
  busy = working;
  send.disabled = working;
  edit.disabled = working;
  booking.querySelector('.dialog-close').disabled = working;
  send.querySelector('span').textContent = working
    ? 'Submitting…'
    : 'Submit request';
  const icon = send.querySelector('.icon');
  icon.toggleAttribute('hidden', working);
  if (working) {
    const spinner = document.createElement('i');
    spinner.className = 'spinner';
    spinner.setAttribute('aria-hidden', 'true');
    send.prepend(spinner);
  } else {
    send.querySelector('.spinner')?.remove();
  }
}

send.addEventListener('click', async () => {
  if (busy || !request || receipt) return;
  feedback.hidden = true;
  status.textContent = 'Sending your appointment request.';
  setBusy(true);
  try {
    const key = await attemptId();
    const response = await fetch('/api/bookings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...request, key }),
      signal: AbortSignal.timeout(25000)
    });
    const result = await response.json().catch(() => ({}));
    if (response.status === 429) {
      feedback.textContent =
        'Too many requests were received. Wait a moment, then retry your request.';
      feedback.hidden = false;
      return;
    }
    if (!response.ok || result.reference !== 'AP-' + key.toUpperCase()) {
      feedback.textContent =
        result.message ||
        'Online booking is temporarily unavailable. Try submitting this same request again or contact the clinic.';
      feedback.hidden = false;
      return;
    }
    receipt = result.reference;
    pendingAttempt = null;
    try {
      sessionStorage.removeItem('ap-booking-attempt');
    } catch {}
    get('booking-reference').textContent = receipt;
    get('copy-reference').textContent = 'Copy reference';
    get('receipt-details').textContent =
      reviewValue('service', request) +
      ' · ' +
      reviewValue('date', request) +
      ' at ' +
      reviewValue('time', request) +
      ' ' +
      clinic.timeAbbreviation;
    form.reset();
    request = null;
    showStep(2);
  } catch {
    feedback.textContent =
      'We couldn’t verify submission. Reconnect and retry this same request to check its status without sending a duplicate.';
    feedback.hidden = false;
  } finally {
    setBusy(false);
    status.textContent = '';
  }
});

get('copy-reference').addEventListener('click', async (event) => {
  try {
    await navigator.clipboard.writeText(receipt);
    get('copy-reference').textContent = 'Reference copied';
  } catch {
    const selection = getSelection();
    const range = document.createRange();
    range.selectNodeContents(get('booking-reference'));
    selection.removeAllRanges();
    selection.addRange(range);
    get('copy-reference').textContent = 'Reference selected';
  }
});

function populateProfiles() {
  for (const heading of document.querySelectorAll('[data-profile]')) {
    const profile = team.find((item) => item.id === heading.dataset.profile);
    if (!profile) continue;
    const card = heading.closest('.team-card');
    heading.textContent = profile.name;
    card.querySelector('.profile-role').textContent = profile.title;
    card.querySelector('.qualification').textContent = profile.qualifications;
    card.querySelector('.expertise').textContent = profile.expertise;
    card.querySelector('.team-copy > p:last-child').textContent = profile.bio;
    card.querySelector('img').alt =
      (clinic.isSample ? 'Illustrative portrait for ' : 'Portrait of ') +
      profile.name;
  }

  const vetOptions = form.elements.vet;
  const serviceOptions = form.elements.service;
  vetOptions.replaceChildren(
    new Option('No preference', ''),
    ...team.map((vet) => new Option(vet.name, vet.id))
  );
  serviceOptions.replaceChildren(
    new Option('Select an option', ''),
    ...services
      .filter((service) => service.id !== 'emergency')
      .map((service) => new Option(service.title, service.id))
  );
}

populateClinic();
populateProfiles();
