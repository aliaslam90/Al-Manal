const figmaIcon = (name, size = 22) => `<img class="figma-icon" src="assets/icons/${name}.svg" width="${size}" height="${size}" alt="" aria-hidden="true">`;

// Keep the footer identical on every page. Older pages contain slightly different
// static versions, so this shared template is the single rendered source of truth.
document.querySelectorAll('body > footer:not(.resource-footer)').forEach(footer => {
  footer.id = 'footer';
  footer.className = 'site-footer';
  footer.innerHTML = `
    <div class="footer-main">
      <div class="footer-brand">
        <a class="footer-logo" href="/" aria-label="Al Manal Dental Center home">
          <img src="assets/logo-original.png" alt="Al Manal Dental Center">
        </a>
        <p>Dentistry as Art. Smiles as Identity.<br>Excellence in dental care with artistic<br class="footer-copy-break"> sensitivity and genuine empathy.</p>
      </div>
      <nav class="footer-navigation" aria-label="Footer navigation">
        <h3>Navigation</h3>
        <div class="footer-links">
          <a href="/">Home</a>
          <a href="/about">About Us</a>
          <a href="/#concept">Concept</a>
          <a href="/packages">Packages &amp; Offers</a>
          <a href="/services">Treatments</a>
          <a href="/doctors">Our Artists</a>
          <a href="/contact">Contact Us</a>
          <a href="/privacy-policy">Privacy Policy</a>
        </div>
      </nav>
      <div class="footer-subscribe">
        <h3>Subscribe</h3>
        <p>Receive smile-care tips and clinic news, thoughtfully curated.</p>
        <form class="subscribe">
          <label class="sr-only" for="footer-email">Email address</label>
          <input id="footer-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="Enter Your Email" required>
          <button type="submit" aria-label="Subscribe"></button>
        </form>
      </div>
    </div>
    <div class="footer-bottom">
      <span>MOHAP APPROVAL LICENSE: RE6YF8UV-101224</span>
      <span>©2026 Al Manal. All Rights Reserved.</span>
    </div>`;
});
const aboutValues = [
  ['personal-care', 'Personalised Care', 'Every patient is treated as a portrait, not a case, understood before they are treated.'],
  ['artistic', 'Artistic Sensitivity', 'We see each smile as a composition, where clinical precision meets an artist’s instinct for what feels real.'],
  ['calm', 'Calm Environment', 'Our clinic is a living gallery, where light, design, and quiet reassurance replace the fear people expect from a dental visit.'],
  ['technology', 'Modern Technology', 'Refined instruments and digital precision, used not to standardize smiles, but to reveal the one that is truly yours.']
];
const valuesGrid = document.querySelector('#values');
if (valuesGrid) {
  valuesGrid.innerHTML = aboutValues.map(([icon, title, description]) => `<article><i>${figmaIcon(icon)}</i><h3>${title}</h3><p>${description}</p></article>`).join('');
}

const treatments = [
  ['service-smile.png','Smile Design','A digital design process that plans your ideal smile based on your facial features.'],
  ['service-veneers.png','Veneers','Ultra-thin cosmetic veneers designed to perfect colour, shape, and symmetry.'],
  ['service-root.png','Root Canal Treatment','Advanced treatment that removes infection to preserve the natural tooth.'],
  ['service-crowns.png','Dental Crowns','Durable, aesthetic restorations that strengthen damaged or missing teeth.'],
  ['service-implants.png','Dental Implants','State-of-the-art implant solutions with exceptional stability.'],
  ['service-ortho.png','Orthodontics','Modern solutions for all ages, with comfortable and precise results.']
];
const treatmentGrid = document.querySelector('#treatment-grid');
document.querySelectorAll('[data-treatment]').forEach(link => link.addEventListener('click', () => {
  const select = document.querySelector('#appointment-service');
  if (select) {
    select.value = link.dataset.treatment;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  }
}));
if (treatmentGrid) treatmentGrid.innerHTML = treatments.map(t => `<article><img src="assets/${t[0]}" alt="${t[1]}"><div><h3>${t[1]}</h3><p>${t[2]}</p><a href="/services" aria-label="Learn more about ${t[1]}">Learn More ${figmaIcon('arrow', 17)}</a></div></article>`).join('');

const treatmentCategories = [
  ['Our Relief & Urgent Care Services', ['Urgent examination and pain management.', 'Toothache / infection treatment', 'Extractions (simple / surgical)', 'Gum pain / abscess management', 'Gentle endodontic care']],
  ['Paediatric Dentistry', ['Gentle Dental Care for Kids', 'Fluoride Treatments', 'Dental Sealants', 'Early Orthodontic Evaluation', 'Oral Hygiene Education']],
  ['Our Protect & Restore Services', ['Fillings & restorations', 'Crowns / bridges', 'Dental Implants', 'Full-Mouth Rehabilitation', 'Dentures', 'Deep cleaning / gum treatment']],
  ['Smile Aesthetics', ['Dental Crowns & Bridges', 'Veneers & Hollywood Smile', 'Teeth Whitening', 'Smile Design', 'Invisalign, Sparks & Smarter Aligners', 'Metal & Ceramic Braces', 'Orthodontic Check-ups', 'Tooth-Coloured Fillings', 'Composite Bonding', 'Retainers & Smile Maintenance']],
  ['Orthodontics', ['Paediatric Orthodontics', 'Full Spectrum of Orthodontic Treatment Modalities', 'Management of Malocclusions', 'Advanced Biomechanics & TADs']]
];
document.querySelectorAll('.treatment-categories').forEach(container => {
  container.innerHTML = treatmentCategories.map(([title, items]) => `<section class="treatment-category"><h3>${title}</h3><ul>${items.map(item => `<li>${item}</li>`).join('')}</ul></section>`).join('');
});

const doctors = [['logo-original.png','Dr. Talaat Al Qadi'],['logo-original.png','Dr. Gaith Helal'],['logo-original.png','Dr. Mai Abdelraouf'],['logo-original.png','Dr. Manal Dandan'],['logo-original.png','Dr. Amr Hassoun'],['logo-original.png','Dr. Ihssan Tayseer']];
const teamGrid = document.querySelector('#team-grid');
if (teamGrid) teamGrid.innerHTML = doctors.map(d => `<article><img src="assets/${d[0]}" alt="${d[1]}"><h3>${d[1]}</h3></article>`).join('');

const doctorProfiles = {
  ihssan:{name:'Dr. Ihssan Tayseer',role:'General Dentist',summary:'Please contact the clinic for profile details and appointment availability.',image:'assets/doctors/ihssan-portrait.webp',experience:[],education:[],expertise:[]},
  talaat:{name:'Dr. Talaat Al Qadi',role:'General Dentist',summary:'Dr. Talaat Al Qadi is a General Dentist with 31 years of experience across the UAE, Saudi Arabia, and Syria. He has extensive experience across general and restorative dental treatments.',image:'assets/doctors/talaat-portrait.webp',experience:['31 years of clinical experience','Registered in the UAE, Saudi Arabia, and Syria'],education:[['Bachelor in Dentistry','Aleppo University']],expertise:['Tooth extractions','Crowns and fillings','Root canal treatments','General dental care']},
  ghaeth:{name:'Dr. Gaith Helal',role:'General Dentist',summary:'Dr. Gaith Helal is a General Dentist with five years of experience in Syria and the UAE, with experience across cosmetic, restorative, and general dental care.',image:'assets/doctors/ghaeth-portrait.webp',experience:['5 years of clinical experience','Experience in Syria and the UAE'],education:[['Bachelor of Dental Surgery','Damascus University']],expertise:['Cosmetic dentistry','Fillings','Crowns and bridges','General dental care']},
  may:{name:'Dr. Mai Abdelraouf',role:'General Dentist',summary:'Dr. Mai Abdelraouf is a General Dentist with 20 years of experience in the UAE. She holds a Master’s degree in Dental Laser and has extensive experience across general, restorative, and cosmetic dental treatments.',image:'assets/doctors/may-portrait.webp',experience:['20 years of clinical experience in the UAE','Advanced training in dental laser treatment'],education:[['Bachelor of Dental Surgery','Misr University for Science and Technology'],['Master’s Degree in Dental Laser','RWTH Aachen University, Germany']],expertise:['Tooth extractions','Crowns and fillings','Root canal treatments','Cosmetic dental procedures']},
  manal:{name:'Dr. Manal Dandan',role:'General Dentist',summary:'Dr. Manal Dandan is a General Dentist with 29 years of experience in the UAE and extensive experience across cosmetic, restorative, and general dental care.',image:'assets/doctors/manal-portrait.webp',experience:['29 years of clinical experience in the UAE'],education:[['Bachelor of Dental Surgery','Damascus University']],expertise:['Cosmetic dentistry','Root canal treatments','Crowns and veneers','Fillings and general dental care']},
  amr:{name:'Dr. Amr Hassoun',role:'Orthodontist',summary:'Dr. Amr Hassoun is an Orthodontist with more than nine years of experience in Syria and the UAE.',image:'assets/doctors/amr-portrait.webp',experience:['9+ years of clinical experience','Experience in Syria and the UAE'],education:[['Bachelor in Dental Surgery','Damascus University'],['Master’s Degree in Orthodontics','Damascus University']],expertise:['Orthodontics']}
};
const profileName = document.querySelector('#profile-name');
if (profileName) {
  const key = new URLSearchParams(location.search).get('doctor') || 'talaat';
  const profile = doctorProfiles[key] || doctorProfiles.talaat;
  document.title = `${profile.name}, ${profile.role} in Abu Dhabi | Al Manal`;
  const profileUrl = `https://almanalclinic.ae/doctor-profile?doctor=${doctorProfiles[key] ? key : 'talaat'}`;
  const profileText = `${profile.name}, ${profile.role} at Al Manal Dental Center in Khalifa City, Abu Dhabi. View the profile and request an appointment online.`;
  document.querySelector('link[rel="canonical"]').href = profileUrl;
  [['meta[name="description"]', profileText], ['meta[property="og:description"]', profileText], ['meta[property="og:title"]', document.title], ['meta[property="og:url"]', profileUrl]].forEach(([selector, value]) => document.querySelector(selector).setAttribute('content', value));
  profileName.textContent = profile.name;
  document.querySelector('#profile-role').textContent = profile.role;
  document.querySelector('#profile-summary').textContent = profile.summary;
  const photo = document.querySelector('#profile-photo');
  const image = document.querySelector('#profile-image');
  image.src = profile.image || 'assets/logo-original.png';
  image.alt = profile.image ? profile.name : `Al Manal logo placeholder for ${profile.name}`;
  photo.classList.toggle('is-placeholder', !profile.image);
  if (profile.image) {
    const hoverImage = new Image(800, 1000);
    hoverImage.className = 'doctor-hover';
    hoverImage.alt = '';
    hoverImage.src = profile.image.replace('-portrait', '-hover');
    photo.append(hoverImage);
  }
  document.querySelector('#profile-experience').innerHTML = profile.experience.map(item => `<li>${item}</li>`).join('');
  document.querySelector('#profile-education').innerHTML = profile.education.map(([degree,school]) => `<h3>${degree}</h3><p>${school}</p>`).join('');
  document.querySelector('#profile-expertise').innerHTML = profile.expertise.map(item => `<li>${item}</li>`).join('');
  ['experience','education','expertise'].forEach(field => {
    document.querySelector(`#profile-${field}`).closest('article').hidden = !profile[field].length;
  });
  if (!profile.experience.length && !profile.education.length && !profile.expertise.length) document.querySelector('.profile-details').style.display = 'none';
}

// Appointment flow: a service must be selected before the doctor field is available.
const appointmentService = document.querySelector('#appointment-service');
const appointmentDoctor = document.querySelector('#appointment-doctor');
if (appointmentService && appointmentDoctor) {
  appointmentService.addEventListener('change', () => {
    const hasService = Boolean(appointmentService.value);
    appointmentDoctor.disabled = !hasService;
    appointmentDoctor.innerHTML = hasService
      ? `<option value="">Select a doctor</option>${doctors.map(([, name]) => `<option>${name}</option>`).join('')}`
      : '<option value="">Select a service first</option>';
  });
}

// Shared accessible "More" navigation dropdown.
document.querySelectorAll('.nav').forEach(nav => {
  const moreLink = [...nav.children].find(item => item.textContent.trim().startsWith('More'));
  if (!moreLink) return;

  const dropdown = document.createElement('div');
  dropdown.className = `more-dropdown${moreLink.classList.contains('active') ? ' current' : ''}`;
  dropdown.innerHTML = `
    <button class="more-trigger" type="button" aria-expanded="false" aria-haspopup="true">
      <span>More</span><img class="more-chevron" src="assets/icons/chevron.svg" width="14" height="14" alt="" aria-hidden="true">
    </button>
    <div class="more-menu" role="menu">
      <a href="/contact" role="menuitem">Contact Us</a>
      <a href="/patient-guide" role="menuitem">Patient Guide</a>
      <a href="/careers" role="menuitem">Careers</a>
      <a href="/faqs" role="menuitem">FAQs</a>
      <a href="/privacy-policy" role="menuitem">Privacy Policy</a>
    </div>`;
  moreLink.replaceWith(dropdown);

  const trigger = dropdown.querySelector('.more-trigger');
  const items = [...dropdown.querySelectorAll('.more-menu a')];
  const setOpen = open => {
    dropdown.classList.toggle('open', open);
    trigger.setAttribute('aria-expanded', String(open));
    if (open) items[0].focus();
  };

  trigger.addEventListener('click', event => {
    event.stopPropagation();
    setOpen(!dropdown.classList.contains('open'));
  });
  trigger.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setOpen(true); }
  });
  dropdown.addEventListener('keydown', event => {
    const index = items.indexOf(document.activeElement);
    if (event.key === 'Escape') { setOpen(false); trigger.focus(); }
    if (event.key === 'ArrowDown') { event.preventDefault(); items[(index + 1) % items.length].focus(); }
    if (event.key === 'ArrowUp') { event.preventDefault(); items[(index - 1 + items.length) % items.length].focus(); }
  });
  items.forEach(item => item.addEventListener('click', () => {
    setOpen(false);
    document.body.classList.remove('menu-open');
  }));
});

document.addEventListener('click', event => {
  document.querySelectorAll('.more-dropdown.open').forEach(dropdown => {
    if (!dropdown.contains(event.target)) {
      dropdown.classList.remove('open');
      dropdown.querySelector('.more-trigger').setAttribute('aria-expanded', 'false');
    }
  });
});

const toggle = document.querySelector('.menu-toggle');
const setMenuOpen = open => {
  document.body.classList.toggle('menu-open', open);
  toggle?.setAttribute('aria-expanded', String(open));
  if (!open) document.querySelectorAll('.more-dropdown.open').forEach(dropdown => {
    dropdown.classList.remove('open');
    dropdown.querySelector('.more-trigger').setAttribute('aria-expanded', 'false');
  });
};
if (toggle) toggle.addEventListener('click', event => {
  event.stopPropagation();
  setMenuOpen(!document.body.classList.contains('menu-open'));
});
document.querySelectorAll('.nav a').forEach(a => a.addEventListener('click', () => setMenuOpen(false)));
document.addEventListener('click', event => {
  if (document.body.classList.contains('menu-open') && !event.target.closest('.site-header')) setMenuOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') setMenuOpen(false);
});
window.addEventListener('resize', () => {
  if (window.innerWidth > 1080) setMenuOpen(false);
});

// Careers and newsletter forms show success only after the server has sent the email.
document.querySelectorAll('.site-footer .subscribe, .career-form').forEach(form => {
  const careers = form.classList.contains('career-form');
  const button = form.querySelector('button[type="submit"]');
  const label = button.innerHTML;
  const status = document.createElement('p');
  status.className = 'form-status';
  status.setAttribute('role', 'status');
  if (careers) form.append(status); else form.after(status);
  const trap = document.createElement('input');
  trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off'; trap.hidden = true;
  form.append(trap);
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled || !form.reportValidity()) return;
    const cv = careers && form.elements.namedItem('cv').files[0];
    if (cv && cv.size > 5 * 1024 * 1024) { status.textContent = 'Your CV is too large. Please use a file under 5 MB.'; return; }
    button.disabled = true;
    if (careers) button.textContent = 'Sending…';
    status.textContent = '';
    try {
      const response = await fetch(careers ? '/api/careers.php' : '/api/subscribe.php', { method: 'POST', body: new FormData(form) });
      const result = await response.json();
      if (!response.ok) throw new Error(Object.values(result.errors || {}).join(' ') || result.message);
      status.textContent = careers ? `Application ${result.reference} sent. Thank you, our team will review it.` : 'Thank you for subscribing.';
      form.reset();
    } catch (error) {
      status.textContent = error instanceof TypeError || error instanceof SyntaxError ? 'We could not send this. Please try again or call +971 2 556 9213.' : error.message;
    } finally {
      button.disabled = false;
      if (careers) button.innerHTML = label;
    }
  });
});

// Booking requests are acknowledged only after the server has sent the email.
document.querySelectorAll('.appointment-form').forEach(form => {
  const button = form.querySelector('button[type="submit"]');
  const status = document.createElement('p');
  status.className = 'booking-status';
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  form.append(status);
  const trap = document.createElement('input');
  trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off'; trap.hidden = true;
  form.append(trap);
  const date = form.querySelector('[name="date"]');
  const today = new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Dubai', year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
  date.min = today;
  const time = form.querySelector('[name="time"]');
  time.min = '10:00'; time.max = '22:00';
  let pending = false;
  form.addEventListener('input', event => { event.target.removeAttribute('aria-invalid'); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (pending || !form.reportValidity()) return;
    const data = new FormData(form);
    pending = true;
    button.disabled = true;
    button.textContent = 'Sending request…';
    status.textContent = '';
    form.querySelectorAll('[aria-invalid]').forEach(field => field.removeAttribute('aria-invalid'));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch('/api/booking.php', {
        method:'POST', body:data, signal:controller.signal
      });
      const result = await response.json();
      if (!response.ok) {
        for (const name of Object.keys(result.errors || {})) {
          const field = form.elements.namedItem(name);
          if (field) field.setAttribute('aria-invalid', 'true');
        }
        throw new Error(Object.values(result.errors || {}).join(' ') || result.message || 'Unable to send your request.');
      }
      if (!result.reference) throw new Error('Unable to verify your request. Please try again.');
      status.textContent = `Request ${result.reference} received. The clinic will contact you to confirm availability.`;
      status.className = 'booking-status success';
      form.reset();
      form.querySelector('[name="service"]').dispatchEvent(new Event('change'));
      button.textContent = 'Send another request';
    } catch (error) {
      status.className = 'booking-status error';
      status.textContent = error.name === 'AbortError' || error instanceof TypeError || error instanceof SyntaxError
        ? 'We could not verify receipt. Please try again, or call +971 2 556 9213. Your entries are still here.'
        : error.message;
      button.textContent = 'Try again';
    } finally {
      clearTimeout(timeout);
      pending = false;
      button.disabled = false;
    }
  });
});

document.querySelectorAll('.faq-question').forEach(button => button.addEventListener('click', () => {
  const item = button.closest('.faq-item');
  const open = item.classList.toggle('open');
  button.setAttribute('aria-expanded', String(open));
}));

// FAQ categories: show one group at a time.
const faqGroups = [...document.querySelectorAll('.faq-group')];
const faqButtons = [...document.querySelectorAll('.category-section button')];
const showFaqGroup = index => {
  faqGroups.forEach((group, i) => { group.hidden = i !== index; });
  faqButtons.forEach((button, i) => { button.classList.toggle('selected', i === index); button.setAttribute('aria-pressed', String(i === index)); });
};
if (faqGroups.length) {
  faqButtons.forEach((button, i) => button.addEventListener('click', () => showFaqGroup(i)));
  showFaqGroup(0);
}

// Shared visual polish and motion, with accessibility-safe fallbacks.
const header = document.querySelector('.site-header');
document.querySelectorAll('.resource-footer p').forEach(paragraph => {
  const name = {'☎':'phone','✉':'email','◷':'clock'}[paragraph.textContent.trim()[0]];
  if (!name) return;
  const label = document.createElement('span');
  label.textContent = paragraph.textContent.trim().slice(1).trim();
  paragraph.innerHTML = figmaIcon(name, 20);
  paragraph.append(label);
  paragraph.classList.add('footer-contact-row');
});
document.querySelectorAll('.faq-question span').forEach(icon => {
  icon.innerHTML = figmaIcon('chevron', 14);
});
// Exact exported Figma assets; fixed dimensions prevent intrinsic SVG scaling.
document.querySelectorAll('.contact-cards i, .info-row i').forEach(icon => {
  const name = {'⌖':'location','☎':'phone','◷':'clock','✉':'email'}[icon.textContent.trim()];
  if (name) icon.innerHTML = figmaIcon(name, 20);
});
document.querySelectorAll('.metrics-grid i').forEach((icon, i) => {
  icon.innerHTML = figmaIcon(['patients','experience','rating','availability'][i % 4]);
});
document.querySelectorAll('.why-grid i').forEach((icon, i) => {
  icon.innerHTML = figmaIcon(['personal-care','professionals','artistic'][i % 3]);
});
document.querySelectorAll('.scroll-cue').forEach(icon => { icon.innerHTML = figmaIcon('arrow', 22); });
document.querySelectorAll('.subscribe button').forEach(button => {
  button.innerHTML = figmaIcon('send', 18).replace('send.svg', 'send.svg?v=2');
  button.setAttribute('aria-label', 'Subscribe');
});
// Past 40px the slim menu's lost height is off screen, so it can shrink without a gap.
const updateHeader = () => {
  if (!header) return;
  const distance = document.documentElement.scrollHeight - window.innerHeight;
  header.classList.toggle('scrolled', window.scrollY > 40);
  header.style.setProperty('--page-progress', distance > 0 ? Math.min(1, window.scrollY / distance).toFixed(4) : 0);
};
updateHeader();
window.addEventListener('scroll', updateHeader, { passive: true });

const currentPage = location.pathname.replace(/(index)?\.html$/, '') || '/';
document.querySelectorAll('.nav a').forEach(link => {
  const href = link.getAttribute('href')?.split('#')[0];
  if (href && href === currentPage) link.classList.add('active');
});

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.insurance-track').forEach(track => {
  [...track.children].forEach(logo => {
    const duplicate = logo.cloneNode(true);
    duplicate.setAttribute('aria-hidden', 'true');
    duplicate.querySelector('img')?.setAttribute('alt', '');
    track.appendChild(duplicate);
  });
  track.classList.add('is-ready');
});
// Pause buttons for the background video and the moving insurance logos.
const motionLabel = (button, playing, what) => {
  button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${what}`);
  button.classList.toggle('is-paused', !playing);
};
document.querySelectorAll('.insurance-logos').forEach(strip => {
  strip.tabIndex = 0;
  strip.setAttribute('role', 'group');
  const track = strip.querySelector('.insurance-track');
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'motion-toggle insurance-motion';
  motionLabel(button, true, 'moving logos');
  button.addEventListener('click', () => motionLabel(button, !track.classList.toggle('is-paused'), 'moving logos'));
  strip.after(button);
});
const heroVideo = document.querySelector('.hero-video');
const heroMotion = document.querySelector('.hero-motion');
if (heroVideo && heroMotion) {
  heroMotion.hidden = false;
  const sync = () => motionLabel(heroMotion, !heroVideo.paused, 'background video');
  heroVideo.addEventListener('play', sync);
  heroVideo.addEventListener('pause', sync);
  heroMotion.addEventListener('click', () => { if (heroVideo.paused) heroVideo.play().catch(() => {}); else heroVideo.pause(); });
  sync();
}
const syncMotionPreference = event => {
  if (!heroVideo) return;
  if (event.matches) heroVideo.pause();
  else heroVideo.play().catch(() => {});
};
syncMotionPreference(reduceMotion);
reduceMotion.addEventListener?.('change', syncMotionPreference);

if (!reduceMotion.matches) {
  document.body.classList.add('motion-ready');
  const loadTargets = document.querySelectorAll('.site-header, .hero-video-bg, .hero-copy > *, .page-hero .eyebrow, .page-hero h1, .resource-hero > *');
  loadTargets.forEach((element, index) => {
    element.classList.add('load-target');
    element.style.setProperty('--load-delay', `${Math.min(index, 6) * 90}ms`);
  });
  requestAnimationFrame(() => requestAnimationFrame(() => loadTargets.forEach(element => element.classList.add('load-visible'))));

  const revealTargets = document.querySelectorAll([
    '.section > *', '.resource-section > *', '.resource-band > *',
    '.insurance-section > *', '.gallery-section > *', '.apply-section > *',
    '.policy-content > *', '.page-hero > div',
    '.values-grid article', '.home-concept-grid article', '.team-grid article',
    '.experience-list article', '.services-cards article', '.services-support > *',
    '.about-story > *', '.about-purpose article', '.metrics-grid article', '.metrics-grid a', '.about-voice-values > *', '.about-values-list > div',
    '.doctors-top > *', '.doctors-grid article', '.contact-dashboard > *',
    '.contact-primary > *', '.contact-secondary > *', '.home-appointment > *',
    '.footer-main > *', '.footer-bottom > *'
  ].join(','));
  revealTargets.forEach((element, index) => {
    element.classList.add('reveal-target');
    element.style.setProperty('--reveal-delay', `${Math.min(index % 4, 3) * 70}ms`);
  });
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -35px' });
    revealTargets.forEach(element => revealObserver.observe(element));
  } else {
    revealTargets.forEach(element => element.classList.add('is-visible'));
  }
}

const enquiryParams = new URLSearchParams(window.location.search);
const enquiryType = enquiryParams.get('enquiry');
if (enquiryType === 'packages') {
  const contactService = document.querySelector('#contact-form select[name="service"]');
  if (contactService) {
    contactService.add(new Option('Packages & Offers', 'Packages & Offers'));
    contactService.value = 'Packages & Offers';
    contactService.dispatchEvent(new Event('change'));
  }
  const packageName = enquiryParams.get('package');
  const contactMessage = document.querySelector('#contact-form textarea[name="notes"]');
  if (packageName && contactMessage) contactMessage.value = `I am interested in the ${packageName} package.`;
}
